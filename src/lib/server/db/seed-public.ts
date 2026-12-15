import "server-only";
import {
  Prisma,
  type PrismaClient,
  type PublicationState as PrismaPublicationState,
  type RegistrationStatus as PrismaRegistrationStatus,
} from "@prisma/client";
import { CONTACT_CONFIG } from "@/data/contact";
import { BASE_EVENTS } from "@/data/events-base";
import { FESTIVAL_CONFIG } from "@/data/festival";
import { FESTIVAL_SCHEDULE } from "@/data/schedule";
import {
  assertVerifiedNeonDevTarget,
  type NeonBranchDescriptor,
} from "@/lib/server/auth/bootstrap";
import { ConflictError } from "@/lib/server/errors";
import { getPrismaClient } from "@/lib/server/prisma";

export interface TableSeedCounters {
  inserted: number;
  updated: number;
  skipped: number;
}

export interface PublicDevSeedSummary {
  target: {
    projectId: string;
    branchId: string;
    branchName: string;
    databaseName: string;
  };
  tables: {
    FestivalConfig: TableSeedCounters;
    FestivalAboutChapter: TableSeedCounters;
    Event: TableSeedCounters;
    RegistrationConfig: TableSeedCounters;
    ContactSettings: TableSeedCounters;
  };
  totals: TableSeedCounters;
  preservedEmptyTables: readonly string[];
}

export interface PublicDevResetSummary {
  target: {
    projectId: string;
    branchId: string;
    branchName: string;
    databaseName: string;
  };
  deleted: {
    RegistrationConfig: number;
    Event: number;
    ContactSettings: number;
    FestivalAboutChapter: number;
    FestivalConfig: number;
  };
}

function mapPublicationState(
  state: "unpublished" | "partial" | "published" | undefined,
): PrismaPublicationState {
  if (state === "published") return "PUBLISHED";
  if (state === "partial") return "PARTIAL";
  return "UNPUBLISHED";
}

function mapRegistrationStatus(
  status: "unavailable" | "open" | "closed",
): PrismaRegistrationStatus {
  if (status === "open") return "OPEN";
  if (status === "closed") return "CLOSED";
  return "UNAVAILABLE";
}

function canonicalizeJsonValue(value: unknown): unknown {
  if (value === null || value === undefined) {
    return null;
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (Array.isArray(value)) {
    return value.map((item) => canonicalizeJsonValue(item));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const prop = (value as Record<string, unknown>)[key];
      if (prop !== undefined) {
        out[key] = canonicalizeJsonValue(prop);
      }
    }
    return out;
  }
  return value;
}

function canonicalJsonEqual(a: unknown, b: unknown): boolean {
  return (
    JSON.stringify(canonicalizeJsonValue(a)) ===
    JSON.stringify(canonicalizeJsonValue(b))
  );
}

function zeroCounters(): TableSeedCounters {
  return { inserted: 0, updated: 0, skipped: 0 };
}

/**
 * Idempotently seeds Neon `dev` public content strictly from `src/data/*` without
 * inventing dates, venues, rules, prizes, sponsors, team members, or contacts.
 */
export async function seedPublicDevData(options?: {
  db?: PrismaClient;
  fetchBranches?: (projectId: string) => NeonBranchDescriptor[];
}): Promise<PublicDevSeedSummary> {
  const target = assertVerifiedNeonDevTarget({
    fetchBranches: options?.fetchBranches,
  });
  const prisma = options?.db ?? getPrismaClient();

  const tables: PublicDevSeedSummary["tables"] = {
    FestivalConfig: zeroCounters(),
    FestivalAboutChapter: zeroCounters(),
    Event: zeroCounters(),
    RegistrationConfig: zeroCounters(),
    ContactSettings: zeroCounters(),
  };

  const festivalSlug = "akriti-4-0";

  await prisma.$transaction(async (tx) => {
    const festivalPayload = {
      slug: festivalSlug,
      isActive: true,
      name: FESTIVAL_CONFIG.name,
      editionLabel: FESTIVAL_CONFIG.editionLabel,
      theme: FESTIVAL_CONFIG.theme,
      creativeDirection: FESTIVAL_CONFIG.creativeDirection,
      institution: FESTIVAL_CONFIG.institution,
      institutionFullName: FESTIVAL_CONFIG.institutionFullName,
      tagline: FESTIVAL_CONFIG.tagline,
      subtitle: FESTIVAL_CONFIG.subtitle,
      siteUrl: FESTIVAL_CONFIG.siteUrl,
      datesState: mapPublicationState(FESTIVAL_CONFIG.dates.state),
      datesLabel: FESTIVAL_CONFIG.dates.label,
      startDate: null as Date | null,
      endDate: null as Date | null,
      datesPendingLabel: FESTIVAL_CONFIG.dates.pendingLabel,
      venueState: mapPublicationState(FESTIVAL_CONFIG.venue.state),
      venueLabel: FESTIVAL_CONFIG.venue.label,
      venueCampus: FESTIVAL_CONFIG.venue.campus,
      venueAddress: FESTIVAL_CONFIG.venue.address,
      venuePendingLabel: FESTIVAL_CONFIG.venue.pendingLabel,
      milestonesState: mapPublicationState(FESTIVAL_CONFIG.milestonesState),
      schedulePublishState: mapPublicationState(FESTIVAL_SCHEDULE.publishState),
      scheduleNoticeTitle: FESTIVAL_SCHEDULE.noticeTitle,
      scheduleNoticeMessage: FESTIVAL_SCHEDULE.noticeMessage,
      registrationStatus: mapRegistrationStatus(FESTIVAL_CONFIG.registration.state),
      registrationCtaLabel: FESTIVAL_CONFIG.registration.ctaLabel,
      registrationBadgeLabel: FESTIVAL_CONFIG.registration.badgeLabel,
      registrationNoticeTitle: FESTIVAL_CONFIG.registration.noticeTitle,
      registrationNotice: FESTIVAL_CONFIG.registration.notice,
      registrationPortalUrl: FESTIVAL_CONFIG.registration.portalUrl,
      registrationOpensLabel: FESTIVAL_CONFIG.registration.opensLabel,
      registrationClosesLabel: FESTIVAL_CONFIG.registration.closesLabel,
      workshopsPublishState: "UNPUBLISHED" as PrismaPublicationState,
      sponsorsPublishState: "UNPUBLISHED" as PrismaPublicationState,
      teamPublishState: "UNPUBLISHED" as PrismaPublicationState,
      galleryPublishState: "UNPUBLISHED" as PrismaPublicationState,
      contactPendingLabel: FESTIVAL_CONFIG.contactPendingLabel,
      contactOnlineLabel: FESTIVAL_CONFIG.contactOnlineLabel,
    };

    const existingFestival = await tx.festivalConfig.findUnique({
      where: { slug: festivalSlug },
    });

    let festivalId: string;
    if (!existingFestival) {
      const created = await tx.festivalConfig.create({
        data: { id: festivalSlug, ...festivalPayload },
        select: { id: true },
      });
      festivalId = created.id;
      tables.FestivalConfig.inserted += 1;
    } else {
      festivalId = existingFestival.id;
      const matches = Object.entries(festivalPayload).every(([k, val]) =>
        canonicalJsonEqual(existingFestival[k as keyof typeof existingFestival], val),
      );
      if (matches) {
        tables.FestivalConfig.skipped += 1;
      } else {
        await tx.festivalConfig.update({
          where: { id: festivalId },
          data: festivalPayload,
        });
        tables.FestivalConfig.updated += 1;
      }
    }

    for (let idx = 0; idx < FESTIVAL_CONFIG.chronicleChapters.length; idx += 1) {
      const ch = FESTIVAL_CONFIG.chronicleChapters[idx];
      const chapterPayload = {
        indexCode: ch.index,
        label: ch.label,
        navTitle: ch.navTitle,
        title: ch.title,
        copy: ch.copy,
        statusTag: ch.statusTag,
        accentColor: ch.accentColor,
        secondaryColor: ch.secondaryColor,
        orbScale: ch.orbScale,
        objectPosition: ch.objectPosition,
        glowGradient: ch.glowGradient,
        sortOrder: idx + 1,
      };

      const existingChapter = await tx.festivalAboutChapter.findUnique({
        where: {
          festivalId_indexCode: {
            festivalId,
            indexCode: ch.index,
          },
        },
      });

      if (!existingChapter) {
        await tx.festivalAboutChapter.create({
          data: { festivalId, ...chapterPayload },
        });
        tables.FestivalAboutChapter.inserted += 1;
      } else {
        const matches = Object.entries(chapterPayload).every(([k, val]) =>
          canonicalJsonEqual(existingChapter[k as keyof typeof existingChapter], val),
        );
        if (matches) {
          tables.FestivalAboutChapter.skipped += 1;
        } else {
          await tx.festivalAboutChapter.update({
            where: { id: existingChapter.id },
            data: chapterPayload,
          });
          tables.FestivalAboutChapter.updated += 1;
        }
      }
    }

    for (let idx = 0; idx < BASE_EVENTS.length; idx += 1) {
      const evt = BASE_EVENTS[idx];
      const constellationJson: Prisma.InputJsonObject = {
        desktop: {
          x: evt.constellationPosition.desktop.x,
          y: evt.constellationPosition.desktop.y,
        },
        mobile: {
          x: evt.constellationPosition.mobile.x,
          y: evt.constellationPosition.mobile.y,
        },
      };
      const eventComparable = {
        festivalId,
        slug: evt.slug,
        code: evt.code,
        name: evt.name,
        tagline: evt.tagline ?? null,
        description: evt.description,
        category: evt.category,
        publicationState: mapPublicationState(evt.publicationState),
        eligibility: evt.eligibility ?? null,
        rules: evt.rules ? [...evt.rules] : null,
        prizes: evt.prizes ? [...evt.prizes] : null,
        certificates: evt.certificates ?? null,
        motif: evt.visualIdentity.motif,
        accentColor: evt.constellationPosition.accentColor,
        secondaryColor: evt.visualIdentity.secondaryColor,
        magnitude: evt.constellationPosition.magnitude,
        constellationPositions: constellationJson,
        sortOrder: idx + 1,
      };

      const existingEvent = await tx.event.findUnique({
        where: { slug: evt.slug },
      });

      let eventId: string;
      if (!existingEvent) {
        const createdEvent = await tx.event.create({
          data: {
            id: evt.id,
            ...eventComparable,
            rules: evt.rules ? [...evt.rules] : Prisma.DbNull,
            prizes: evt.prizes ? [...evt.prizes] : Prisma.DbNull,
            constellationPositions: constellationJson,
          },
          select: { id: true },
        });
        eventId = createdEvent.id;
        tables.Event.inserted += 1;
      } else {
        eventId = existingEvent.id;
        const matches = Object.entries(eventComparable).every(([k, val]) =>
          canonicalJsonEqual(existingEvent[k as keyof typeof existingEvent], val),
        );
        if (matches) {
          tables.Event.skipped += 1;
        } else {
          await tx.event.update({
            where: { id: eventId },
            data: {
              ...eventComparable,
              rules: evt.rules ? [...evt.rules] : Prisma.DbNull,
              prizes: evt.prizes ? [...evt.prizes] : Prisma.DbNull,
              constellationPositions: constellationJson,
            },
          });
          tables.Event.updated += 1;
        }
      }

      const regComparable = {
        mode: "UNAVAILABLE" as const,
        externalUrl: evt.registrationUrl ?? null,
        participantType: "INDIVIDUAL" as const,
        minTeamSize: evt.teamSize?.min ?? 1,
        maxTeamSize: evt.teamSize?.max ?? 1,
        teamSizeLabel: evt.teamSize?.label ?? null,
        feeAmountInr: null as number | null,
        feeLabel: evt.registrationFee ?? null,
        maxCapacity: null as number | null,
        opensAt: null as Date | null,
        closesAt: null as Date | null,
        deadlineLabel: evt.registrationDeadline ?? null,
        requirements: evt.registrationRequirements
          ? [...evt.registrationRequirements]
          : null,
        instructions: null as string | null,
        isWaitlistEnabled: false,
      };

      const existingReg = await tx.registrationConfig.findUnique({
        where: { eventId },
      });

      if (!existingReg) {
        await tx.registrationConfig.create({
          data: {
            eventId,
            ...regComparable,
            requirements: evt.registrationRequirements
              ? [...evt.registrationRequirements]
              : Prisma.DbNull,
          },
        });
        tables.RegistrationConfig.inserted += 1;
      } else {
        const matches = Object.entries(regComparable).every(([k, val]) =>
          canonicalJsonEqual(existingReg[k as keyof typeof existingReg], val),
        );
        if (matches) {
          tables.RegistrationConfig.skipped += 1;
        } else {
          await tx.registrationConfig.update({
            where: { id: existingReg.id },
            data: {
              ...regComparable,
              requirements: evt.registrationRequirements
                ? [...evt.registrationRequirements]
                : Prisma.DbNull,
            },
          });
          tables.RegistrationConfig.updated += 1;
        }
      }
    }

    const contactPayload = {
      publishState: mapPublicationState(CONTACT_CONFIG.publishState),
      heading: CONTACT_CONFIG.heading,
      subheading: CONTACT_CONFIG.subheading,
      pendingTitle: CONTACT_CONFIG.pendingTitle,
      pendingMessage: CONTACT_CONFIG.pendingMessage,
      officialEmail: CONTACT_CONFIG.officialEmail,
      officialPhone: CONTACT_CONFIG.officialPhone,
      address: CONTACT_CONFIG.address,
      deskHours: CONTACT_CONFIG.deskHours ?? null,
    };

    const existingContact = await tx.contactSettings.findUnique({
      where: { festivalId },
    });

    if (!existingContact) {
      await tx.contactSettings.create({
        data: { festivalId, ...contactPayload },
      });
      tables.ContactSettings.inserted += 1;
    } else {
      const matches = Object.entries(contactPayload).every(([k, val]) =>
        canonicalJsonEqual(existingContact[k as keyof typeof existingContact], val),
      );
      if (matches) {
        tables.ContactSettings.skipped += 1;
      } else {
        await tx.contactSettings.update({
          where: { id: existingContact.id },
          data: contactPayload,
        });
        tables.ContactSettings.updated += 1;
      }
    }
  }, { maxWait: 15_000, timeout: 60_000 });

  const totals = zeroCounters();
  for (const row of Object.values(tables)) {
    totals.inserted += row.inserted;
    totals.updated += row.updated;
    totals.skipped += row.skipped;
  }

  return {
    target: {
      projectId: target.projectId,
      branchId: target.branchId,
      branchName: target.branchName,
      databaseName: target.databaseName,
    },
    tables,
    totals,
    preservedEmptyTables: [
      "EventRound",
      "EventFaq",
      "EventCoordinator",
      "FestivalMilestone",
      "ScheduleDay",
      "ScheduleEntry",
      "Workshop",
      "Sponsor",
      "TeamMember",
      "GalleryItem",
      "ContactSocialLink",
      "ContactEnquiryChannel",
    ],
  };
}

/**
 * Rollback helper: removes seeded public content rows for `akriti-4-0` on Neon `dev`
 * while refusing deletion if participant registrations or enquiries depend on them.
 */
export async function resetPublicDevSeedData(options?: {
  db?: PrismaClient;
  fetchBranches?: (projectId: string) => NeonBranchDescriptor[];
}): Promise<PublicDevResetSummary> {
  const target = assertVerifiedNeonDevTarget({
    fetchBranches: options?.fetchBranches,
  });
  const prisma = options?.db ?? getPrismaClient();

  const deleted = {
    RegistrationConfig: 0,
    Event: 0,
    ContactSettings: 0,
    FestivalAboutChapter: 0,
    FestivalConfig: 0,
  };

  await prisma.$transaction(async (tx) => {
    const festival = await tx.festivalConfig.findUnique({
      where: { slug: "akriti-4-0" },
      select: { id: true },
    });
    if (!festival) {
      return;
    }

    const [regCount, enquiryCount] = await Promise.all([
      tx.registration.count({ where: { event: { festivalId: festival.id } } }),
      tx.contactEnquiry.count({ where: { festivalId: festival.id } }),
    ]);

    if (regCount > 0 || enquiryCount > 0) {
      throw new ConflictError(
        "Cannot reset seeded public records while dependent registrations or enquiries exist.",
      );
    }

    deleted.RegistrationConfig = (
      await tx.registrationConfig.deleteMany({
        where: { event: { festivalId: festival.id } },
      })
    ).count;
    deleted.Event = (
      await tx.event.deleteMany({
        where: { festivalId: festival.id },
      })
    ).count;
    deleted.ContactSettings = (
      await tx.contactSettings.deleteMany({
        where: { festivalId: festival.id },
      })
    ).count;
    deleted.FestivalAboutChapter = (
      await tx.festivalAboutChapter.deleteMany({
        where: { festivalId: festival.id },
      })
    ).count;
    deleted.FestivalConfig = (
      await tx.festivalConfig.deleteMany({
        where: { id: festival.id },
      })
    ).count;
  }, { maxWait: 15_000, timeout: 60_000 });

  return {
    target: {
      projectId: target.projectId,
      branchId: target.branchId,
      branchName: target.branchName,
      databaseName: target.databaseName,
    },
    deleted,
  };
}
