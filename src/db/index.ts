import { neon } from "@neondatabase/serverless";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { getEnv } from "@/lib/env";
import * as schema from "./schema";

/**
 * Both the Neon HTTP driver and the embedded PGlite driver satisfy this
 * structural type, which keeps service code unaware of the transport.
 */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

type DbGlobal = typeof globalThis & {
  __monarchDb?: Database;
  __monarchPglite?: PGlite;
};

const dbGlobal = globalThis as DbGlobal;

export function isLocalDatabase() {
  const env = getEnv();
  return !env.DATABASE_URL && env.NODE_ENV !== "production";
}

export function getDb(): Database {
  if (dbGlobal.__monarchDb) return dbGlobal.__monarchDb;

  const env = getEnv();
  if (env.DATABASE_URL) {
    const client = neon(env.DATABASE_URL);
    dbGlobal.__monarchDb = drizzleNeon(client, { schema }) as unknown as Database;
    return dbGlobal.__monarchDb;
  }

  if (env.NODE_ENV === "production") {
    throw new Error(
      "DATABASE_URL is not set. Monarch requires a Neon PostgreSQL connection in production.",
    );
  }

  if (!dbGlobal.__monarchPglite) {
    // Local development gets a real PostgreSQL-compatible database so every
    // feature works without cloud credentials. Production always uses Neon.
    dbGlobal.__monarchPglite = new PGlite(
      env.PGLITE_DATA_DIR ?? "./.monarch-data",
    );
  }

  dbGlobal.__monarchDb = drizzlePglite(dbGlobal.__monarchPglite, {
    schema,
  }) as unknown as Database;
  return dbGlobal.__monarchDb;
}

export type DatabaseClient = {
  db: Database;
  close: () => Promise<void>;
};

/**
 * Used by scripts (migrations, seeds, tests) where an explicit lifecycle is
 * preferable to the request-scoped singleton above.
 */
export async function createDatabaseClient(): Promise<DatabaseClient> {
  const env = getEnv();
  if (env.DATABASE_URL) {
    const client = neon(env.DATABASE_URL);
    return {
      db: drizzleNeon(client, { schema }) as unknown as Database,
      close: async () => {},
    };
  }

  const pglite = new PGlite(env.PGLITE_DATA_DIR ?? "./.monarch-data");
  await pglite.waitReady;
  return {
    db: drizzlePglite(pglite, { schema }) as unknown as Database,
    close: () => pglite.close(),
  };
}
