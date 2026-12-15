import asyncio
import time
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from dataclasses import dataclass

from sqlalchemy import text
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import Settings
from app.core.errors import DatabaseUnavailableError


@dataclass(frozen=True, slots=True)
class DatabaseHealthStatus:
    configured: bool
    connected: bool
    status: str
    latency_ms: int | None


class DatabaseManager:
    """Manages bounded Neon pooled async SQLAlchemy engine and session lifecycle."""

    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._engine: AsyncEngine | None = None
        self._session_factory: async_sessionmaker[AsyncSession] | None = None

    @property
    def is_configured(self) -> bool:
        return self._settings.get_async_database_config() is not None

    def init_engine(self) -> None:
        config = self._settings.get_async_database_config()
        if config is None or self._engine is not None:
            return
        dsn, is_pgbouncer = config
        connect_args: dict[str, object] = {}
        if is_pgbouncer:
            connect_args["prepare_threshold"] = None

        self._engine = create_async_engine(
            dsn,
            pool_size=self._settings.database_pool_size,
            max_overflow=self._settings.database_max_overflow,
            pool_timeout=10,
            pool_recycle=300,
            pool_pre_ping=True,
            connect_args=connect_args,
        )
        self._session_factory = async_sessionmaker(
            bind=self._engine,
            class_=AsyncSession,
            expire_on_commit=False,
            autoflush=False,
        )

    async def dispose(self) -> None:
        if self._engine is not None:
            await self._engine.dispose()
            self._engine = None
            self._session_factory = None

    @asynccontextmanager
    async def session(self) -> AsyncIterator[AsyncSession]:
        if self._session_factory is None:
            self.init_engine()
        if self._session_factory is None:
            raise DatabaseUnavailableError(
                "PostgreSQL database connection is not configured.",
                code="DATABASE_NOT_CONFIGURED",
            )
        async with self._session_factory() as db_session:
            try:
                yield db_session
                if db_session.in_transaction():
                    await db_session.commit()
            except Exception:
                await db_session.rollback()
                raise

    @asynccontextmanager
    async def read_only_session(self) -> AsyncIterator[AsyncSession]:
        """Opens an async SQLAlchemy session locked to PostgreSQL `READ ONLY` mode."""
        async with self.session() as db_session:
            await db_session.execute(text("SET TRANSACTION READ ONLY"))
            yield db_session
            # Detach loaded read-only ORM graphs before rollback() expires their attributes.
            db_session.expunge_all()
            await db_session.rollback()

    async def check_health(self, timeout_ms: int | None = None) -> DatabaseHealthStatus:
        if self._engine is None:
            self.init_engine()
        if self._engine is None:
            return DatabaseHealthStatus(
                configured=False,
                connected=False,
                status="unconfigured",
                latency_ms=None,
            )

        effective_timeout_ms = timeout_ms or self._settings.database_connect_timeout_ms
        started = time.monotonic()
        try:
            async def _probe() -> None:
                assert self._engine is not None
                async with self._engine.connect() as conn:
                    await conn.execute(text("SELECT 1"))

            await asyncio.wait_for(_probe(), timeout=effective_timeout_ms / 1000.0)
            elapsed_ms = max(0, int((time.monotonic() - started) * 1000))
            return DatabaseHealthStatus(
                configured=True,
                connected=True,
                status="connected",
                latency_ms=elapsed_ms,
            )
        except Exception:
            return DatabaseHealthStatus(
                configured=True,
                connected=False,
                status="unreachable",
                latency_ms=None,
            )
