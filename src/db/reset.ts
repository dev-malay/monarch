import { sql } from "drizzle-orm";
import { createDatabaseClient } from "@/db";

const TABLES = [
  "user_topic_progress",
  "topic_bookmarks",
  "user_roadmap_progress",
  "bookmarks",
  "collection_resources",
  "collections",
  "search_history",
  "session",
  "account",
  "verification",
  "user",
  "admin_roles",
  "resource_tags",
  "topic_resources",
  "topic_prerequisites",
  "topics",
  "roadmap_modules",
  "roadmaps",
  "featured_collection_resources",
  "featured_collections",
  "resources",
  "tags",
  "categories",
  "companies",
  "articles",
  "faqs",
  "testimonials",
  "sponsors",
];

async function reset() {
  const { db, close } = await createDatabaseClient();
  try {
    await db.execute(sql.raw(`TRUNCATE TABLE ${TABLES.join(", ")} CASCADE;`));
    console.log("All Monarch data removed. Run `bun run db:setup` to reseed.");
  } finally {
    await close();
  }
}

reset().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
