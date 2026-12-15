import assert from "node:assert/strict";
import test from "node:test";
import { Prisma, type PrismaClient } from "@prisma/client";
import { NEON_PROD_ENDPOINT_PREFIX } from "@/lib/server/auth/bootstrap";
import {
  resetPublicDevSeedData,
  seedPublicDevData,
} from "@/lib/server/db/seed-public";
import { ForbiddenError } from "@/lib/server/errors";

async function withEnv<T>(
  overrides: Record<string, string | undefined>,
  fn: () => Promise<T> | T,
): Promise<T> {
  const backup: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(overrides)) {
    backup[k] = process.env[k];
    if (v === undefined) {
      delete process.env[k];
    } else {
      process.env[k] = v;
    }
  }
  try {
    return await fn();
  } finally {
    for (const [k, v] of Object.entries(backup)) {
      if (v === undefined) {
        delete process.env[k];
      } else {
        process.env[k] = v;
      }
    }
  }
}

const VALID_DEV_ENV = {
  NODE_ENV: "test",
  DATABASE_URL:
    "postgresql://user:pass@ep-frosty-cake-bi5nwoz4-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require",
  DIRECT_URL:
    "postgresql://user:pass@ep-frosty-cake-bi5nwoz4.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require",
};

const FAKE_BRANCHES = () => [
  { id: "br-nameless-feather-bifsydp8", name: "production", primary: true, default: true },
  { id: "br-old-sun-biyknf28", name: "dev", primary: false, default: false },
];

function normalizePrismaWriteRow(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    out[k] = v === Prisma.DbNull || v === Prisma.JsonNull ? null : v;
  }
  return out;
}

function createInMemorySeedDb() {
  let idSeq = 1;
  const festivals = new Map<string, Record<string, unknown>>();
  const chapters = new Map<string, Record<string, unknown>>();
  const events = new Map<string, Record<string, unknown>>();
  const regConfigs = new Map<string, Record<string, unknown>>();
  const contacts = new Map<string, Record<string, unknown>>();

  const tx = {
    festivalConfig: {
      findUnique: async ({ where }: { where: { slug?: string; id?: string } }) =>
        Array.from(festivals.values()).find(
          (f) => (where.slug ? f.slug === where.slug : f.id === where.id),
        ) ?? null,
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const rec = { ...data, id: data.id ?? `fest_${idSeq++}` };
        festivals.set(String(rec.id), rec);
        return rec;
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: Record<string, unknown>;
      }) => {
        const prev = festivals.get(where.id);
        const next = { ...prev, ...data };
        festivals.set(where.id, next);
        return next;
      },
      deleteMany: async ({ where }: { where: { id: string } }) => {
        const existed = festivals.delete(where.id);
        return { count: existed ? 1 : 0 };
      },
    },
    festivalAboutChapter: {
      findUnique: async ({
        where,
      }: {
        where: { festivalId_indexCode: { festivalId: string; indexCode: string } };
      }) =>
        Array.from(chapters.values()).find(
          (c) =>
            c.festivalId === where.festivalId_indexCode.festivalId &&
            c.indexCode === where.festivalId_indexCode.indexCode,
        ) ?? null,
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const id = `ch_${idSeq++}`;
        const rec = { id, ...data };
        chapters.set(id, rec);
        return rec;
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: Record<string, unknown>;
      }) => {
        const prev = chapters.get(where.id);
        const next = { ...prev, ...data };
        chapters.set(where.id, next);
        return next;
      },
      deleteMany: async ({ where }: { where: { festivalId: string } }) => {
        let count = 0;
        for (const [id, rec] of chapters.entries()) {
          if (rec.festivalId === where.festivalId) {
            chapters.delete(id);
            count += 1;
          }
        }
        return { count };
      },
    },
    event: {
      findUnique: async ({ where }: { where: { slug: string } }) =>
        Array.from(events.values()).find((e) => e.slug === where.slug) ?? null,
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const rec = { ...normalizePrismaWriteRow(data), id: data.id ?? `evt_${idSeq++}` };
        events.set(String(rec.id), rec);
        return rec;
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: Record<string, unknown>;
      }) => {
        const prev = events.get(where.id);
        const next = { ...prev, ...normalizePrismaWriteRow(data) };
        events.set(where.id, next);
        return next;
      },
      deleteMany: async ({ where }: { where: { festivalId: string } }) => {
        let count = 0;
        for (const [id, rec] of events.entries()) {
          if (rec.festivalId === where.festivalId) {
            events.delete(id);
            count += 1;
          }
        }
        return { count };
      },
    },
    registrationConfig: {
      findUnique: async ({ where }: { where: { eventId: string } }) =>
        Array.from(regConfigs.values()).find((r) => r.eventId === where.eventId) ?? null,
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const id = `rc_${idSeq++}`;
        const rec = { id, ...normalizePrismaWriteRow(data) };
        regConfigs.set(id, rec);
        return rec;
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: Record<string, unknown>;
      }) => {
        const prev = regConfigs.get(where.id);
        const next = { ...prev, ...normalizePrismaWriteRow(data) };
        regConfigs.set(where.id, next);
        return next;
      },
      deleteMany: async () => {
        const count = regConfigs.size;
        regConfigs.clear();
        return { count };
      },
    },
    contactSettings: {
      findUnique: async ({ where }: { where: { festivalId: string } }) =>
        Array.from(contacts.values()).find((c) => c.festivalId === where.festivalId) ?? null,
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const id = `cs_${idSeq++}`;
        const rec = { id, ...data };
        contacts.set(id, rec);
        return rec;
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: Record<string, unknown>;
      }) => {
        const prev = contacts.get(where.id);
        const next = { ...prev, ...data };
        contacts.set(where.id, next);
        return next;
      },
      deleteMany: async ({ where }: { where: { festivalId: string } }) => {
        let count = 0;
        for (const [id, rec] of contacts.entries()) {
          if (rec.festivalId === where.festivalId) {
            contacts.delete(id);
            count += 1;
          }
        }
        return { count };
      },
    },
    registration: {
      count: async () => 0,
    },
    contactEnquiry: {
      count: async () => 0,
    },
  };

  const db = {
    $transaction: async <R>(fn: (arg: typeof tx) => Promise<R>) => fn(tx),
  } as unknown as PrismaClient;

  return { db, festivals, chapters, events, regConfigs, contacts };
}

test("B3.2 Seed rejects production Neon target and executes idempotently on dev", async () => {
  const { db, events } = createInMemorySeedDb();

  await withEnv(
    {
      NODE_ENV: "test",
      DATABASE_URL: `postgresql://user:pass@${NEON_PROD_ENDPOINT_PREFIX}-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb`,
      DIRECT_URL: `postgresql://user:pass@${NEON_PROD_ENDPOINT_PREFIX}.c-5.ap-southeast-1.aws.neon.tech/neondb`,
    },
    async () => {
      await assert.rejects(
        () => seedPublicDevData({ db, fetchBranches: FAKE_BRANCHES }),
        (err) => err instanceof ForbiddenError,
      );
    },
  );

  await withEnv(VALID_DEV_ENV, async () => {
    const first = await seedPublicDevData({ db, fetchBranches: FAKE_BRANCHES });
    assert.deepEqual(first.totals, { inserted: 21, updated: 0, skipped: 0 });
    assert.equal(first.tables.Event.inserted, 8);
    assert.equal(first.tables.RegistrationConfig.inserted, 8);
    assert.equal(first.tables.FestivalAboutChapter.inserted, 3);

    // Simulate PostgreSQL JSONB reordering keys (shorter key "mobile" before "desktop", "y" before "x")
    for (const rec of events.values()) {
      const pos = rec.constellationPositions as {
        desktop: { x: number; y: number };
        mobile: { x: number; y: number };
      };
      rec.constellationPositions = {
        mobile: { y: pos.mobile.y, x: pos.mobile.x },
        desktop: { y: pos.desktop.y, x: pos.desktop.x },
      };
    }

    const second = await seedPublicDevData({ db, fetchBranches: FAKE_BRANCHES });
    assert.deepEqual(second.totals, { inserted: 0, updated: 0, skipped: 21 });

    const reset = await resetPublicDevSeedData({ db, fetchBranches: FAKE_BRANCHES });
    assert.equal(reset.deleted.Event, 8);
    assert.equal(reset.deleted.FestivalConfig, 1);
  });
});
