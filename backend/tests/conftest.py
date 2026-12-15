import hashlib
import json
import time
import uuid
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from dataclasses import dataclass
from typing import Any

import jwt
import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse
from httpx import ASGITransport, AsyncClient

from app.auth.context import InternalActorContext
from app.auth.internal import (
    ASSERTION_TYP,
    get_mutation_idempotency_store,
    require_event_access,
    require_internal_actor,
    require_mutation_idempotency,
    require_organizer_permission,
    require_participant,
)
from app.auth.replay import MutationIdempotencyStore
from app.core.config import Settings
from app.core.errors import DatabaseUnavailableError, api_ok
from app.db.session import DatabaseHealthStatus, DatabaseManager
from app.main import create_app


@dataclass
class FakeRow:
    isActive: bool = True
    role: str = "ADMIN"
    canEditDetails: bool = True
    canViewRegistrations: bool = True


class FakeExecuteResult:
    def __init__(self, row: FakeRow | None) -> None:
        self._row = row

    def first(self) -> FakeRow | None:
        return self._row


class FakeAsyncSession:
    def __init__(self, manager: FakeDatabaseManager) -> None:
        self._manager = manager

    async def execute(self, stmt: Any) -> FakeExecuteResult:
        if self._manager.raise_on_execute:
            raise RuntimeError("Simulated database query failure")

        sql_text = str(stmt)
        if '"OrganizerAccount"' in sql_text:
            return FakeExecuteResult(self._manager.organizer_row)
        if '"ParticipantAccount"' in sql_text:
            return FakeExecuteResult(self._manager.participant_row)
        if '"EventOrganizerAssignment"' in sql_text:
            return FakeExecuteResult(self._manager.assignment_row)
        return FakeExecuteResult(None)

    def in_transaction(self) -> bool:
        return False

    async def commit(self) -> None:
        return None

    async def rollback(self) -> None:
        return None

    def expunge_all(self) -> None:
        return None


class FakeDatabaseManager(DatabaseManager):
    def __init__(self, settings: Settings) -> None:
        super().__init__(settings)
        self.health_status = DatabaseHealthStatus(
            configured=True,
            connected=True,
            status="connected",
            latency_ms=4,
        )
        self.organizer_row: FakeRow | None = FakeRow(isActive=True, role="ADMIN")
        self.participant_row: FakeRow | None = FakeRow(isActive=True)
        self.assignment_row: FakeRow | None = FakeRow(
            canEditDetails=True,
            canViewRegistrations=True,
        )
        self.raise_on_execute = False
        self.raise_unavailable = False

    def init_engine(self) -> None:
        return None

    async def dispose(self) -> None:
        return None

    @asynccontextmanager
    async def session(self) -> AsyncIterator[FakeAsyncSession]:  # type: ignore[override]
        if self.raise_unavailable:
            raise DatabaseUnavailableError("Simulated unavailable DB")
        yield FakeAsyncSession(self)

    async def check_health(self, timeout_ms: int | None = None) -> DatabaseHealthStatus:
        return self.health_status


@pytest.fixture
def ed25519_keypair() -> tuple[Ed25519PrivateKey, str]:
    private_key = Ed25519PrivateKey.generate()
    public_pem = (
        private_key.public_key()
        .public_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PublicFormat.SubjectPublicKeyInfo,
        )
        .decode("utf-8")
    )
    return private_key, public_pem


@pytest.fixture
def test_settings(ed25519_keypair: tuple[Ed25519PrivateKey, str]) -> Settings:
    _, public_pem = ed25519_keypair
    return Settings(
        app_env="test",
        database_url=None,
        direct_url=None,
        internal_auth_public_key=public_pem,
        internal_auth_key_id="test-kid-1",
    )


def build_test_app(settings: Settings) -> tuple[Any, FakeDatabaseManager]:
    app = create_app(settings)
    fake_db = FakeDatabaseManager(settings)
    app.state.db = fake_db

    test_router = APIRouter()

    @test_router.get("/internal/test/actor")
    async def actor_route(
        request: Request,
        actor: InternalActorContext = Depends(require_internal_actor),
    ) -> JSONResponse:
        return api_ok(
            {
                "actorType": actor.actor_type,
                "domain": actor.domain,
                "sub": actor.sub,
                "role": actor.role,
                "perms": sorted(actor.perms),
                "requestId": actor.request_id,
            },
            request=request,
        )

    @test_router.get("/internal/test/participant")
    async def participant_route(
        request: Request,
        actor: InternalActorContext = Depends(require_participant),
    ) -> JSONResponse:
        return api_ok({"participantId": actor.sub}, request=request)

    @test_router.get("/internal/test/organizer/events-all")
    async def organizer_perm_route(
        request: Request,
        actor: InternalActorContext = Depends(
            require_organizer_permission("events:manage:all")
        ),
    ) -> JSONResponse:
        return api_ok({"organizerId": actor.sub, "role": actor.role}, request=request)

    @test_router.get("/internal/test/events/{event_id}/details")
    async def event_edit_route(
        event_id: str,
        request: Request,
        actor: InternalActorContext = Depends(
            require_event_access("event_id", "edit_details")
        ),
    ) -> JSONResponse:
        return api_ok({"eventId": event_id, "organizerId": actor.sub}, request=request)

    @test_router.get("/internal/test/events/{event_id}/registrations")
    async def event_reg_route(
        event_id: str,
        request: Request,
        actor: InternalActorContext = Depends(
            require_event_access("event_id", "view_registrations")
        ),
    ) -> JSONResponse:
        return api_ok({"eventId": event_id, "organizerId": actor.sub}, request=request)

    @test_router.post("/internal/test/mutate")
    async def mutate_route(
        request: Request,
        idemp: tuple[InternalActorContext, str, Any] = Depends(
            require_mutation_idempotency
        ),
        store: MutationIdempotencyStore = Depends(get_mutation_idempotency_store),
    ) -> JSONResponse:
        actor, composite_key, cached = idemp
        if cached is not None:
            return JSONResponse(
                status_code=cached.status_code,
                content=json.loads(cached.body),
                headers={"X-Idempotent-Replay": "true"},
            )
        count = getattr(app.state, "mutation_exec_count", 0) + 1
        app.state.mutation_exec_count = count
        response = api_ok(
            {"executed": count, "sub": actor.sub},
            request=request,
        )
        await store.store(
            composite_key,
            body_sha256=actor.body_sha256,
            status_code=response.status_code,
            body=response.body,
        )
        return response

    app.include_router(test_router)
    return app, fake_db


def mint_assertion(
    private_key: Ed25519PrivateKey | str,
    *,
    algorithm: str = "EdDSA",
    typ: str = ASSERTION_TYP,
    iss: str = "akriti-nextjs-bff",
    aud: str = "akriti-fastapi-internal",
    actor_type: str = "organizer",
    domain: str = "ORGANIZER",
    sub: str | None = "org_1",
    session_id: str | None = "sess_1",
    role: str | None = "ADMIN",
    perms: list[str] | None = None,
    method: str = "GET",
    path: str = "/internal/test/actor",
    body: bytes = b"",
    request_id: str = "req-test-1234",
    jti: str | None = None,
    ttl_seconds: int = 30,
    iat_offset: int = 0,
    omit_claims: set[str] | None = None,
) -> str:
    now = int(time.time()) + iat_offset
    resolved_perms = (
        ["events:manage:all", "events:edit:assigned"]
        if perms is None and actor_type == "organizer"
        else ([] if perms is None else perms)
    )
    payload: dict[str, Any] = {
        "iss": iss,
        "aud": aud,
        "iat": now,
        "exp": now + ttl_seconds,
        "jti": jti or str(uuid.uuid4()),
        "req_id": request_id,
        "actor_type": actor_type,
        "domain": domain,
        "session_id": session_id,
        "role": role,
        "perms": resolved_perms,
        "htm": method,
        "htp": path,
        "bsha": hashlib.sha256(body).hexdigest(),
    }
    if sub is not None:
        payload["sub"] = sub
    for key in omit_claims or set():
        payload.pop(key, None)

    headers: dict[str, Any] = {"alg": algorithm, "typ": typ, "kid": "test-kid-1"}
    return jwt.encode(payload, private_key, algorithm=algorithm, headers=headers)


@pytest.fixture
async def client_bundle(
    test_settings: Settings,
) -> AsyncIterator[tuple[AsyncClient, FakeDatabaseManager, Any]]:
    app, fake_db = build_test_app(test_settings)
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        yield client, fake_db, app
