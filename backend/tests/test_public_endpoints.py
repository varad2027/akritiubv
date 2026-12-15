import asyncio
import sys
from dataclasses import dataclass, field
from datetime import UTC, datetime
from typing import Any

import pytest
from httpx import ASGITransport, AsyncClient
from tests.conftest import FakeDatabaseManager, mint_assertion

from app.core.config import get_settings
from app.core.errors import DatabaseUnavailableError
from app.main import create_app
from app.repositories.public_content import PublicContentRepository
from app.routers.public import get_public_service
from app.schemas.public import (
    PaginatedEventsOut,
    PaginatedGalleryOut,
    PaginatedSponsorsOut,
    PaginatedTeamOut,
    PaginatedWorkshopsOut,
    PublicContactOut,
    PublicFestivalOut,
    PublicScheduleOut,
)
from app.services.public_content import (
    PublicContentService,
    resolve_schedule_projection,
    to_publication_state,
    to_schedule_slot_status,
)


@dataclass
class SampleMilestone:
    id: str
    slug: str
    label: str
    category: str
    dateLabel: str | None
    timeLabel: str | None
    status: str
    description: str | None
    publicationState: str


@dataclass
class SampleChapter:
    indexCode: str
    label: str
    navTitle: str
    title: str
    copy: str
    statusTag: str | None
    accentColor: str
    secondaryColor: str
    orbScale: float
    objectPosition: str
    glowGradient: str


@dataclass
class SampleFestival:
    id: str = "fest_1"
    slug: str = "akriti-4-0"
    isActive: bool = True
    name: str = "AKRITI 4.0"
    editionLabel: str = "Edition IV"
    theme: str = "NEBULA GENESIS"
    creativeDirection: str = "STELLAR BIRTH"
    institution: str = "ICT MARJ"
    institutionFullName: str | None = None
    tagline: str = "THE BIRTH OF INNOVATION"
    subtitle: str = "Tech fest"
    siteUrl: str = "https://akriti.example.org"
    datesState: str = "UNPUBLISHED"
    datesLabel: str = "Oct 10-12"
    startDate: datetime | None = datetime(2026, 10, 10, tzinfo=UTC)
    endDate: datetime | None = datetime(2026, 10, 12, tzinfo=UTC)
    datesPendingLabel: str = "DATES: TBA"
    venueState: str = "UNPUBLISHED"
    venueLabel: str = "Main Auditorium"
    venueCampus: str | None = "MARJ Campus"
    venueAddress: str | None = "Secret Address"
    venuePendingLabel: str = "VENUE DETAILS TBA"
    milestonesState: str = "PARTIAL"
    schedulePublishState: str = "PARTIAL"
    scheduleNoticeTitle: str = "Schedule Notice"
    scheduleNoticeMessage: str = "Slots releasing gradually"
    registrationStatus: str = "OPEN"
    registrationCtaLabel: str = "Register"
    registrationBadgeLabel: str = "Open"
    registrationNoticeTitle: str = "Open"
    registrationNotice: str = "Registrations active"
    registrationPortalUrl: str | None = "https://portal.example.org"
    registrationOpensLabel: str | None = "Oct 1"
    registrationClosesLabel: str | None = "Oct 9"
    workshopsPublishState: str = "PARTIAL"
    sponsorsPublishState: str = "PUBLISHED"
    teamPublishState: str = "PARTIAL"
    galleryPublishState: str = "PUBLISHED"
    contactPendingLabel: str = "Pending"
    contactOnlineLabel: str = "Online"
    milestones: list[SampleMilestone] = field(default_factory=list)
    chronicleChapters: list[SampleChapter] = field(default_factory=list)


@dataclass
class SampleDay:
    id: str
    code: str
    label: str
    dateLabel: str | None
    dateValue: datetime | None = None


@dataclass
class SampleScheduleEntry:
    id: str
    eventId: str
    sequenceOrder: int
    dayId: str | None
    dayLabel: str | None
    dateLabel: str | None
    timeSlot: str | None
    startsAt: datetime | None
    endsAt: datetime | None
    venue: str | None
    scheduleStatus: str
    day: SampleDay | None = None
    event: Any | None = None


@dataclass
class SampleRegConfig:
    mode: str
    externalUrl: str | None
    participantType: str
    minTeamSize: int
    maxTeamSize: int
    teamSizeLabel: str | None
    feeAmountInr: int | None
    feeLabel: str | None
    maxCapacity: int | None
    opensAt: datetime | None
    closesAt: datetime | None
    deadlineLabel: str | None
    requirements: list[str] | None
    instructions: str | None
    isWaitlistEnabled: bool


@dataclass
class SampleRound:
    id: str
    roundOrder: int
    title: str
    description: str


@dataclass
class SampleFaq:
    id: str
    sortOrder: int
    question: str
    answer: str


@dataclass
class SampleEvent:
    id: str
    slug: str
    code: str
    name: str
    publicationState: str
    festival: SampleFestival
    tagline: str | None = None
    description: str | None = None
    category: str | None = None
    eligibility: str | None = None
    rules: list[str] | None = None
    prizes: list[str] | None = None
    certificates: str | None = None
    motif: str = "lattice"
    accentColor: str = "#38BDF8"
    secondaryColor: str = "#7C3AED"
    magnitude: str = "primary"
    constellationPositions: dict[str, Any] | None = None
    scheduleEntry: SampleScheduleEntry | None = None
    registrationConfig: SampleRegConfig | None = None
    rounds: list[SampleRound] = field(default_factory=list)
    faqs: list[SampleFaq] = field(default_factory=list)


@dataclass
class SampleWorkshop:
    id: str
    slug: str
    title: str
    category: str | None
    description: str | None
    instructor: str | None
    instructorRole: str | None
    instructorBio: str | None
    eligibility: str | None
    prerequisites: str | None
    duration: str | None
    capacity: int | None
    feeLabel: str | None
    materialsRequired: list[str] | None
    dateLabel: str | None
    timeLabel: str | None
    venue: str | None
    registrationMode: str
    registrationUrl: str | None
    imageUrl: str | None
    status: str
    publicationState: str


@dataclass
class SampleSponsor:
    id: str
    slug: str
    name: str
    logoUrl: str | None
    websiteUrl: str | None
    tier: str | None
    trackId: str | None
    description: str | None
    publicationState: str


@dataclass
class SampleTeamMember:
    id: str
    slug: str
    name: str
    role: str
    department: str | None
    clusterId: str | None
    yearOrDesignation: str | None
    isLead: bool
    imageUrl: str | None
    bio: str | None
    email: str | None
    linkedinUrl: str | None
    githubUrl: str | None
    publicationState: str


@dataclass
class SampleGalleryItem:
    id: str
    slug: str
    srcUrl: str
    altText: str
    caption: str | None
    category: str | None
    editionYear: str | None
    credit: str | None
    publicationState: str


@dataclass
class SampleSocialLink:
    id: str
    code: str
    label: str
    url: str


@dataclass
class SampleEnquiryChannel:
    id: str
    code: str
    title: str
    email: str | None
    phone: str | None
    description: str | None


@dataclass
class SampleContactSettings:
    publishState: str
    heading: str
    subheading: str
    pendingTitle: str
    pendingMessage: str
    officialEmail: str | None
    officialPhone: str | None
    address: str | None
    deskHours: str | None
    socialLinks: list[SampleSocialLink]
    enquiryChannels: list[SampleEnquiryChannel]


class StubPublicRepo(PublicContentRepository):
    def __init__(self) -> None:
        self.festival = SampleFestival(
            milestones=[
                SampleMilestone(
                    id="ms_1",
                    slug="pub-ms",
                    label="Registration Opens",
                    category="REGISTRATION",
                    dateLabel="Oct 1",
                    timeLabel="10:00",
                    status="CONFIRMED",
                    description="Public milestone",
                    publicationState="PUBLISHED",
                ),
                SampleMilestone(
                    id="ms_2",
                    slug="draft-ms",
                    label="Internal Draft Milestone",
                    category="OTHER",
                    dateLabel="Oct 2",
                    timeLabel=None,
                    status="PENDING",
                    description="Must stay hidden",
                    publicationState="UNPUBLISHED",
                ),
            ],
            chronicleChapters=[
                SampleChapter(
                    indexCode="01",
                    label="Chapter 01",
                    navTitle="Origin",
                    title="AKRITI",
                    copy="Narrative",
                    statusTag="Confirmed",
                    accentColor="#38BDF8",
                    secondaryColor="#7C3AED",
                    orbScale=1.0,
                    objectPosition="50% 50%",
                    glowGradient="radial-gradient(...)",
                )
            ],
        )
        self.day1 = SampleDay(id="day_1", code="day-1", label="Day 1", dateLabel="Oct 10")
        pub_event = SampleEvent(
            id="evt_1",
            slug="periodic-bingo",
            code="EVT-01",
            name="Periodic Bingo",
            tagline=None,
            description="Chemistry sprint",
            category="Technical",
            publicationState="PUBLISHED",
            festival=self.festival,
            rules=["No phones", "Two rounds"],
            prizes=["Rs 5000"],
            certificates="Merit + Participation",
            constellationPositions={"desktop": {"x": 185, "y": 148, "labelPlacement": "top"}},
            rounds=[
                SampleRound(id="rnd_1", roundOrder=1, title="Qualifiers", description="Quiz"),
                SampleRound(id="rnd_2", roundOrder=2, title="Finals", description="Board"),
            ],
            faqs=[
                SampleFaq(id="faq_1", sortOrder=1, question="Team size?", answer="2 members"),
            ],
            registrationConfig=SampleRegConfig(
                mode="INTERNAL",
                externalUrl="https://should-be-hidden-for-internal.example",
                participantType="TEAM",
                minTeamSize=2,
                maxTeamSize=2,
                teamSizeLabel="2 members",
                feeAmountInr=100,
                feeLabel="Rs 100",
                maxCapacity=60,
                opensAt=None,
                closesAt=None,
                deadlineLabel="Oct 8",
                requirements=["College ID"],
                instructions="Report 15 min early",
                isWaitlistEnabled=True,
            ),
        )
        pub_entry = SampleScheduleEntry(
            id="sch_1",
            eventId="evt_1",
            sequenceOrder=1,
            dayId="day_1",
            dayLabel=None,
            dateLabel=None,
            timeSlot="10:00 AM",
            startsAt=None,
            endsAt=None,
            venue="Hall A",
            scheduleStatus="CONFIRMED",
            day=self.day1,
            event=pub_event,
        )
        pub_event.scheduleEntry = pub_entry

        partial_event = SampleEvent(
            id="evt_2",
            slug="treasure-hunt",
            code="EVT-02",
            name="Treasure Hunt",
            publicationState="PARTIAL",
            festival=self.festival,
        )
        pending_entry = SampleScheduleEntry(
            id="sch_2",
            eventId="evt_2",
            sequenceOrder=2,
            dayId="day_1",
            dayLabel="Day 1",
            dateLabel="Oct 10",
            timeSlot="02:00 PM",
            startsAt=None,
            endsAt=None,
            venue="Secret Pending Room",
            scheduleStatus="PENDING",
            day=self.day1,
            event=partial_event,
        )
        partial_event.scheduleEntry = pending_entry

        draft_event = SampleEvent(
            id="evt_draft",
            slug="secret-draft-event",
            code="EVT-99",
            name="Draft Event",
            publicationState="UNPUBLISHED",
            festival=self.festival,
        )
        draft_entry = SampleScheduleEntry(
            id="sch_3",
            eventId="evt_draft",
            sequenceOrder=3,
            dayId="day_1",
            dayLabel="Day 1",
            dateLabel="Oct 10",
            timeSlot="04:00 PM",
            startsAt=None,
            endsAt=None,
            venue="Hidden Room",
            scheduleStatus="CONFIRMED",
            day=self.day1,
            event=draft_event,
        )
        draft_event.scheduleEntry = draft_entry

        self.events = [pub_event, partial_event, draft_event]
        self.entries = [pub_entry, pending_entry, draft_entry]
        self.workshops = [
            SampleWorkshop(
                id="ws_1",
                slug="spectroscopy-lab",
                title="Spectroscopy Lab",
                category="Lab",
                description="Hands-on lab",
                instructor="Dr. Rao",
                instructorRole="Faculty",
                instructorBio=None,
                eligibility="UG",
                prerequisites=None,
                duration="2h",
                capacity=40,
                feeLabel="Free",
                materialsRequired=["Lab coat"],
                dateLabel="Oct 11",
                timeLabel="11:00 AM",
                venue="Lab 2",
                registrationMode="EXTERNAL",
                registrationUrl="https://forms.example.org/ws1",
                imageUrl=None,
                status="CONFIRMED",
                publicationState="PUBLISHED",
            ),
            SampleWorkshop(
                id="ws_draft",
                slug="draft-lab",
                title="Unpublished Workshop",
                category=None,
                description="Hidden",
                instructor=None,
                instructorRole=None,
                instructorBio=None,
                eligibility=None,
                prerequisites=None,
                duration=None,
                capacity=None,
                feeLabel=None,
                materialsRequired=None,
                dateLabel="Oct 12",
                timeLabel="01:00 PM",
                venue="Secret Lab",
                registrationMode="UNAVAILABLE",
                registrationUrl=None,
                imageUrl=None,
                status="PENDING",
                publicationState="UNPUBLISHED",
            ),
        ]
        self.sponsors = [
            SampleSponsor(
                id="sp_1",
                slug="acme-chem",
                name="Acme Chem",
                logoUrl=None,
                websiteUrl="https://acme.example",
                tier="Title",
                trackId="orbit-1",
                description="Partner",
                publicationState="PUBLISHED",
            )
        ]
        self.team = [
            SampleTeamMember(
                id="tm_1",
                slug="ananya-lead",
                name="Ananya",
                role="General Secretary",
                department="ChemEng",
                clusterId="COUNCIL",
                yearOrDesignation="TY",
                isLead=True,
                imageUrl=None,
                bio="Organizing lead",
                email="private-personal@example.edu",
                linkedinUrl="https://linkedin.example/in/ananya",
                githubUrl=None,
                publicationState="PUBLISHED",
            )
        ]
        self.gallery = [
            SampleGalleryItem(
                id="gal_1",
                slug="opening-night",
                srcUrl="/images/opening.jpg",
                altText="Opening ceremony",
                caption="Edition III",
                category="Ceremony",
                editionYear="2025",
                credit="Media Team",
                publicationState="PUBLISHED",
            )
        ]
        self.contact = SampleContactSettings(
            publishState="UNPUBLISHED",
            heading="Contact",
            subheading="Sub",
            pendingTitle="Coming Soon",
            pendingMessage="Pending",
            officialEmail="should-stay-hidden@ictmarj.edu",
            officialPhone="+91-0000000000",
            address="Hidden until published",
            deskHours="9-5",
            socialLinks=[SampleSocialLink(id="s1", code="ig", label="IG", url="https://ig.test")],
            enquiryChannels=[
                SampleEnquiryChannel(
                    id="c1",
                    code="gen",
                    title="General",
                    email="gen@ictmarj.edu",
                    phone=None,
                    description="General",
                )
            ],
        )

    async def get_festival(
        self,
        session: Any,
        *,
        slug: str | None = None,
        include_children: bool = False,
    ):
        if slug and slug != self.festival.slug:
            return None
        return self.festival

    async def list_public_events(
        self,
        session: Any,
        *,
        festival_id: str,
        category: str | None,
        limit: int,
        offset: int,
    ):
        visible = [
            e
            for e in self.events
            if e.publicationState != "UNPUBLISHED" and (not category or e.category == category)
        ]
        return visible[offset : offset + limit], len(visible)

    async def get_public_event_by_slug(
        self,
        session: Any,
        *,
        slug: str,
        include_details: bool = True,
    ):
        return next(
            (e for e in self.events if e.slug == slug and e.publicationState != "UNPUBLISHED"),
            None,
        )

    async def list_event_rounds(
        self,
        session: Any,
        *,
        event_id: str,
        limit: int,
        offset: int,
    ):
        ev = next((e for e in self.events if e.id == event_id), None)
        if not ev:
            return [], 0
        return ev.rounds[offset : offset + limit], len(ev.rounds)

    async def list_event_faqs(
        self,
        session: Any,
        *,
        event_id: str,
        limit: int,
        offset: int,
    ):
        ev = next((e for e in self.events if e.id == event_id), None)
        if not ev:
            return [], 0
        return ev.faqs[offset : offset + limit], len(ev.faqs)

    async def list_schedule(
        self,
        session: Any,
        *,
        festival_id: str,
        day_code: str | None,
        limit: int,
        offset: int,
    ):
        visible = [
            entry
            for entry in self.entries
            if entry.event.publicationState != "UNPUBLISHED"
            and (not day_code or (entry.day and entry.day.code == day_code))
        ]
        return [self.day1], visible[offset : offset + limit], len(visible)

    async def list_workshops(
        self,
        session: Any,
        *,
        festival_id: str,
        category: str | None,
        limit: int,
        offset: int,
    ):
        visible = [w for w in self.workshops if w.publicationState != "UNPUBLISHED"]
        return visible[offset : offset + limit], len(visible)

    async def list_sponsors(
        self,
        session: Any,
        *,
        festival_id: str,
        tier: str | None,
        track_id: str | None,
        limit: int,
        offset: int,
    ):
        visible = [s for s in self.sponsors if s.publicationState != "UNPUBLISHED"]
        return visible[offset : offset + limit], len(visible)

    async def list_team_members(
        self,
        session: Any,
        *,
        festival_id: str,
        cluster_id: str | None,
        limit: int,
        offset: int,
    ):
        visible = [m for m in self.team if m.publicationState != "UNPUBLISHED"]
        return visible[offset : offset + limit], len(visible)

    async def list_gallery_items(
        self,
        session: Any,
        *,
        festival_id: str,
        category: str | None,
        limit: int,
        offset: int,
    ):
        visible = [g for g in self.gallery if g.publicationState != "UNPUBLISHED"]
        return visible[offset : offset + limit], len(visible)

    async def get_contact_settings(self, session: Any, *, festival_id: str):
        return self.contact


@pytest.fixture
def public_client_bundle(
    ed25519_keypair: tuple[Any, str],
) -> tuple[AsyncClient, StubPublicRepo, FakeDatabaseManager]:
    _, public_pem = ed25519_keypair
    settings = get_settings().model_copy(
        update={
            "app_env": "test",
            "database_url": None,
            "direct_url": None,
            "internal_auth_public_key": public_pem,
        }
    )
    app = create_app(settings)
    fake_db = FakeDatabaseManager(settings)
    app.state.db = fake_db
    repo = StubPublicRepo()

    def _override_service() -> PublicContentService:
        return PublicContentService(fake_db, repo=repo)

    app.dependency_overrides[get_public_service] = _override_service
    client = AsyncClient(transport=ASGITransport(app=app), base_url="http://testserver")
    return client, repo, fake_db


def _anon_headers(priv: Any, path: str, req_id: str = "req-pub-001") -> dict[str, str]:
    tok = mint_assertion(
        priv,
        actor_type="anonymous",
        domain="ANONYMOUS",
        sub=None,
        session_id=None,
        role=None,
        perms=[],
        method="GET",
        path=path,
        request_id=req_id,
    )
    return {"X-Request-Id": req_id, "X-Akriti-Service-Token": tok}


async def test_public_endpoints_enforce_visibility_privacy_and_parity(
    public_client_bundle: tuple[AsyncClient, StubPublicRepo, FakeDatabaseManager],
    ed25519_keypair: tuple[Any, str],
) -> None:
    client, repo, _ = public_client_bundle
    priv, _ = ed25519_keypair

    async with client:
        # 1. Festival suppresses unpublished dates/venue & filters unpublished milestones
        fest_res = await client.get(
            "/internal/v1/public/festival",
            headers=_anon_headers(priv, "/internal/v1/public/festival"),
        )
        assert fest_res.status_code == 200
        fest = fest_res.json()["data"]
        assert fest["dates"]["label"] == "DATES: TBA"
        assert fest["dates"]["startDate"] is None
        assert fest["venue"]["campus"] is None
        assert len(fest["milestones"]) == 1
        assert fest["milestones"][0]["slug"] == "pub-ms"

        # 2. Events list excludes UNPUBLISHED draft events & hides internal externalUrl
        ev_list_res = await client.get(
            "/internal/v1/public/events?limit=1&offset=0",
            headers=_anon_headers(priv, "/internal/v1/public/events"),
        )
        assert ev_list_res.status_code == 200
        ev_list = ev_list_res.json()["data"]
        assert ev_list["total"] == 2
        assert len(ev_list["items"]) == 1
        first_ev = ev_list["items"][0]
        assert first_ev["slug"] == "periodic-bingo"
        assert first_ev["registrationUrl"] is None
        assert first_ev["registrationConfig"]["externalUrl"] is None
        assert first_ev["schedule"]["scheduleStatus"] == "confirmed"
        assert first_ev["schedule"]["venue"] == "Hall A"

        # 3. Unknown or UNPUBLISHED event slug returns 404
        assert (
            await client.get(
                "/internal/v1/public/events/secret-draft-event",
                headers=_anon_headers(priv, "/internal/v1/public/events/secret-draft-event"),
            )
        ).status_code == 404
        assert (
            await client.get(
                "/internal/v1/public/events/does-not-exist",
                headers=_anon_headers(priv, "/internal/v1/public/events/does-not-exist"),
            )
        ).status_code == 404

        # 4. Event detail includes JSON rules/prizes, rounds, and FAQs without coordinator PII
        detail_res = await client.get(
            "/internal/v1/public/events/periodic-bingo",
            headers=_anon_headers(priv, "/internal/v1/public/events/periodic-bingo"),
        )
        assert detail_res.status_code == 200
        detail = detail_res.json()["data"]
        assert detail["rules"] == ["No phones", "Two rounds"]
        assert detail["prizes"] == ["Rs 5000"]
        assert len(detail["rounds"]) == 2
        assert len(detail["faqs"]) == 1
        assert "coordinators" not in detail

        rounds_res = await client.get(
            "/internal/v1/public/events/periodic-bingo/rounds?limit=1&offset=1",
            headers=_anon_headers(priv, "/internal/v1/public/events/periodic-bingo/rounds"),
        )
        assert rounds_res.status_code == 200
        assert rounds_res.json()["data"]["total"] == 2
        assert rounds_res.json()["data"]["items"][0]["title"] == "Finals"

        faqs_res = await client.get(
            "/internal/v1/public/events/periodic-bingo/faqs",
            headers=_anon_headers(priv, "/internal/v1/public/events/periodic-bingo/faqs"),
        )
        assert faqs_res.status_code == 200
        assert faqs_res.json()["data"]["items"][0]["question"] == "Team size?"

        # 5. Schedule keeps sequenceOrder, excludes draft event, suppresses PENDING slot venue/time
        sch_res = await client.get(
            "/internal/v1/public/schedule",
            headers=_anon_headers(priv, "/internal/v1/public/schedule"),
        )
        assert sch_res.status_code == 200
        sch = sch_res.json()["data"]
        assert sch["totalEntries"] == 2
        assert sch["entries"][0]["venue"] == "Hall A"
        assert sch["entries"][1]["scheduleStatus"] == "pending"
        assert sch["entries"][1]["venue"] is None
        assert sch["entries"][1]["timeSlot"] is None

        # 6. Team hides personal email; workshops & contact hide unpublished items
        team_res = await client.get(
            "/internal/v1/public/team",
            headers=_anon_headers(priv, "/internal/v1/public/team"),
        )
        assert team_res.status_code == 200
        assert "private-personal@example.edu" not in team_res.text

        ws_res = await client.get(
            "/internal/v1/public/workshops",
            headers=_anon_headers(priv, "/internal/v1/public/workshops"),
        )
        assert ws_res.status_code == 200
        assert ws_res.json()["data"]["total"] == 1
        assert ws_res.json()["data"]["items"][0]["slug"] == "spectroscopy-lab"

        contact_res = await client.get(
            "/internal/v1/public/contact",
            headers=_anon_headers(priv, "/internal/v1/public/contact"),
        )
        assert contact_res.status_code == 200
        c_data = contact_res.json()["data"]
        assert c_data["publishState"] == "unpublished"
        assert c_data["officialEmail"] is None
        assert c_data["socialLinks"] == []
        assert "should-stay-hidden" not in contact_res.text

        # Sponsors & Gallery
        assert (
            await client.get(
                "/internal/v1/public/sponsors",
                headers=_anon_headers(priv, "/internal/v1/public/sponsors"),
            )
        ).json()["data"]["total"] == 1
        assert (
            await client.get(
                "/internal/v1/public/gallery",
                headers=_anon_headers(priv, "/internal/v1/public/gallery"),
            )
        ).json()["data"]["total"] == 1

        # Section-level UNPUBLISHED suppresses all items
        repo.festival.sponsorsPublishState = "UNPUBLISHED"
        sp_hidden = await client.get(
            "/internal/v1/public/sponsors",
            headers=_anon_headers(priv, "/internal/v1/public/sponsors"),
        )
        assert sp_hidden.json()["data"]["items"] == []


async def test_public_endpoints_reject_bad_assertions_bad_inputs_and_db_failures(
    public_client_bundle: tuple[AsyncClient, StubPublicRepo, FakeDatabaseManager],
    ed25519_keypair: tuple[Any, str],
) -> None:
    client, _, fake_db = public_client_bundle
    priv, _ = ed25519_keypair

    async with client:
        # Missing assertion -> 401
        assert (await client.get("/internal/v1/public/events")).status_code == 401

        # Invalid pagination & invalid slug -> 400 VALIDATION_ERROR
        assert (
            await client.get(
                "/internal/v1/public/events?limit=999",
                headers=_anon_headers(priv, "/internal/v1/public/events"),
            )
        ).status_code == 400
        assert (
            await client.get(
                "/internal/v1/public/events/INVALID_SLUG!",
                headers=_anon_headers(priv, "/internal/v1/public/events/INVALID_SLUG!"),
            )
        ).status_code == 400

        # Database unavailable fails closed cleanly with 503 without leaking details
        fake_db.raise_unavailable = True
        down_res = await client.get(
            "/internal/v1/public/events",
            headers=_anon_headers(priv, "/internal/v1/public/events"),
        )
        assert down_res.status_code == 503
        assert down_res.json()["error"]["code"] == "DATABASE_UNAVAILABLE"

    assert DatabaseUnavailableError is not None


def test_python_projection_helpers_match_typescript_semantics() -> None:
    assert to_publication_state("UNPUBLISHED") == "unpublished"
    assert to_publication_state("PARTIAL") == "partial"
    assert to_publication_state("PUBLISHED") == "published"
    assert to_schedule_slot_status("CONFIRMED") == "confirmed"
    assert to_schedule_slot_status("PENDING") == "pending"

    day = SampleDay(id="d1", code="day-1", label="Day 1", dateLabel="Oct 10")
    entry = SampleScheduleEntry(
        id="s1",
        eventId="e1",
        sequenceOrder=1,
        dayId="d1",
        dayLabel=None,
        dateLabel=None,
        timeSlot="10:00 AM",
        startsAt=None,
        endsAt=None,
        venue="Hall 1",
        scheduleStatus="CONFIRMED",
        day=day,
    )
    suppressed = resolve_schedule_projection(schedule_publish_state="UNPUBLISHED", entry=entry)
    assert suppressed.scheduleStatus == "pending"
    assert suppressed.venue is None
    assert suppressed.date is None

    confirmed = resolve_schedule_projection(schedule_publish_state="PARTIAL", entry=entry)
    assert confirmed.scheduleStatus == "confirmed"
    assert confirmed.date == "Oct 10"
    assert confirmed.dayLabel == "Day 1"
    assert confirmed.venue == "Hall 1"


def test_public_openapi_contract_exposes_all_eleven_endpoints(
    ed25519_keypair: tuple[Any, str],
) -> None:
    _, public_pem = ed25519_keypair
    app = create_app(
        get_settings().model_copy(
            update={"app_env": "test", "internal_auth_public_key": public_pem}
        )
    )
    paths = set(app.openapi().get("paths", {}).keys())
    expected = {
        "/internal/v1/public/festival",
        "/internal/v1/public/events",
        "/internal/v1/public/events/{slug}",
        "/internal/v1/public/events/{slug}/rounds",
        "/internal/v1/public/events/{slug}/faqs",
        "/internal/v1/public/schedule",
        "/internal/v1/public/workshops",
        "/internal/v1/public/sponsors",
        "/internal/v1/public/team",
        "/internal/v1/public/gallery",
        "/internal/v1/public/contact",
    }
    assert expected.issubset(paths)


def test_live_neon_dev_read_only_public_parity_after_batch1_seed(
    ed25519_keypair: tuple[Any, str],
) -> None:
    """Queries all 11 `/internal/v1/public/*` routes against live Neon dev after Batch 1 seeding."""
    settings = get_settings()
    if not settings.database_url:
        pytest.skip("DATABASE_URL not configured in environment")

    priv, public_pem = ed25519_keypair
    live_settings = settings.model_copy(
        update={
            "app_env": "test",
            "internal_auth_public_key": public_pem,
        }
    )

    async def _exercise_live() -> dict[str, tuple[int, dict[str, Any]]]:
        app = create_app(live_settings)
        async with (
            app.router.lifespan_context(app),
            AsyncClient(transport=ASGITransport(app=app), base_url="http://testserver") as client,
        ):
            health = await app.state.db.check_health(timeout_ms=10_000)
            if not health.connected:
                return {}

            targets = {
                "festival": "/internal/v1/public/festival",
                "events": "/internal/v1/public/events",
                "event_detail": "/internal/v1/public/events/periodic-bingo",
                "event_rounds": "/internal/v1/public/events/periodic-bingo/rounds",
                "event_faqs": "/internal/v1/public/events/periodic-bingo/faqs",
                "schedule": "/internal/v1/public/schedule",
                "workshops": "/internal/v1/public/workshops",
                "sponsors": "/internal/v1/public/sponsors",
                "team": "/internal/v1/public/team",
                "gallery": "/internal/v1/public/gallery",
                "contact": "/internal/v1/public/contact",
            }
            out: dict[str, tuple[int, dict[str, Any]]] = {}
            for key, path in targets.items():
                res = await client.get(
                    path,
                    headers=_anon_headers(priv, path, f"req-live-{key}"),
                )
                out[key] = (res.status_code, res.json())
            return out

    if sys.platform == "win32":
        results = asyncio.run(
            _exercise_live(),
            loop_factory=asyncio.SelectorEventLoop,
        )
    else:
        results = asyncio.run(_exercise_live())

    if not results:
        pytest.skip("Neon host unreachable from network-isolated sandbox")

    # 1. FestivalConfig + 3 chronicle chapters match static truth & preserve pending fields
    fest_status, fest_body = results["festival"]
    assert fest_status == 200
    assert fest_body["ok"] is True
    fest = PublicFestivalOut.model_validate(fest_body["data"])
    assert fest.slug == "akriti-4-0"
    assert fest.name == "AKRITI 4.0"
    assert fest.editionLabel == "Edition IV"
    assert fest.theme == "NEBULA GENESIS"
    assert fest.institution == "ICT MARJ"
    assert fest.dates.state == "unpublished"
    assert fest.dates.startDate is None
    assert fest.dates.endDate is None
    assert fest.dates.pendingLabel == "DATES: TBA"
    assert fest.venue.state == "unpublished"
    assert fest.venue.campus is None
    assert fest.venue.address is None
    assert fest.milestonesState == "unpublished"
    assert fest.milestones == []
    assert fest.registration.state == "unavailable"
    assert fest.registration.portalUrl is None
    assert fest.schedulePublishState == "unpublished"
    assert fest.workshopsPublishState == "unpublished"
    assert fest.sponsorsPublishState == "unpublished"
    assert fest.teamPublishState == "unpublished"
    assert fest.galleryPublishState == "unpublished"
    assert [c.index for c in fest.chronicleChapters] == ["01", "02", "03"]

    # 2. Batch 1 verified parity finding: all 8 seeded Event rows carry UNPUBLISHED
    # while FastAPI public repository filters `publicationState != "UNPUBLISHED"`.
    for ep_key in ("events",):
        st, body = results[ep_key]
        assert st == 200
        assert body["ok"] is True
        ev_page = PaginatedEventsOut.model_validate(body["data"])
        assert ev_page.items == []
        assert ev_page.total == 0

    for detail_key in ("event_detail", "event_rounds", "event_faqs"):
        st, body = results[detail_key]
        assert st == 404
        assert body["ok"] is False
        assert body["error"]["code"] == "NOT_FOUND"

    # 3. Schedule, Workshops, Sponsors, Team, Gallery preserve unpublished empty collections
    sch_st, sch_body = results["schedule"]
    assert sch_st == 200
    sch = PublicScheduleOut.model_validate(sch_body["data"])
    assert sch.publishState == "unpublished"
    assert sch.noticeTitle == "Official Schedule Coming Soon"
    assert sch.days == []
    assert sch.entries == []
    assert sch.totalEntries == 0

    ws_st, ws_body = results["workshops"]
    assert ws_st == 200
    ws = PaginatedWorkshopsOut.model_validate(ws_body["data"])
    assert ws.publishState == "unpublished"
    assert ws.items == []
    assert ws.total == 0

    sp_st, sp_body = results["sponsors"]
    assert sp_st == 200
    sp = PaginatedSponsorsOut.model_validate(sp_body["data"])
    assert sp.publishState == "unpublished"
    assert sp.items == []
    assert sp.total == 0

    tm_st, tm_body = results["team"]
    assert tm_st == 200
    tm = PaginatedTeamOut.model_validate(tm_body["data"])
    assert tm.publishState == "unpublished"
    assert tm.items == []
    assert tm.total == 0

    gl_st, gl_body = results["gallery"]
    assert gl_st == 200
    gl = PaginatedGalleryOut.model_validate(gl_body["data"])
    assert gl.publishState == "unpublished"
    assert gl.items == []
    assert gl.total == 0

    # 4. Contact preserves headings & unpublished nulls without leaking dummy records
    ct_st, ct_body = results["contact"]
    assert ct_st == 200
    ct = PublicContactOut.model_validate(ct_body["data"])
    assert ct.publishState == "unpublished"
    assert ct.heading == "Establish Connection"
    assert ct.pendingTitle == "Contact Information Coming Soon"
    assert ct.officialEmail is None
    assert ct.officialPhone is None
    assert ct.address is None
    assert ct.deskHours is None
    assert ct.socialLinks == []
    assert ct.enquiryChannels == []
