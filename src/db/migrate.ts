import { migrate as migrateNeon } from "drizzle-orm/neon-http/migrator";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { neon } from "@neondatabase/serverless";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/neon-http";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { databaseUrl } from "@/lib/env";

const MIGRATIONS_FOLDER = "./src/db/migrations";

async function run() {
  const url = databaseUrl();
  if (url) {
    const db = drizzle(neon(url));
    await migrateNeon(db, { migrationsFolder: MIGRATIONS_FOLDER });
    console.log("Neon migrations applied.");
    return;
  }

  const client = new PGlite(process.env.PGLITE_DATA_DIR ?? "./.monarch-data");
  await client.waitReady;
  const db = drizzlePglite(client);
  await migratePglite(db, { migrationsFolder: MIGRATIONS_FOLDER });
  await client.close();
  console.log("Local PGlite migrations applied.");
}

run().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
