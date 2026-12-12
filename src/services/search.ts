import { and, desc, eq, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  articles,
  companies,
  resources,
  roadmapModules,
  roadmaps,
  searchHistory,
  topics,
} from "@/db/schema";

export type SearchGroup =
  | "roadmaps"
  | "modules"
  | "topics"
  | "resources"
  | "companies"
  | "articles";

function likePattern(query: string) {
  return `%${query.replaceAll("%", "").replaceAll("_", "")}%`;
}

export async function unifiedSearch(
  query: string,
  language: "en" | "en-hi" = "en",
) {
  const db = getDb();
  const q = query.trim().slice(0, 120);
  const empty = {
    query: q,
    roadmaps: [] as Array<{
      id: string;
      slug: string;
      title: string;
      description: string;
    }>,
    modules: [] as Array<{
      id: string;
      title: string;
      description: string;
      roadmapSlug: string;
      roadmapTitle: string;
    }>,
    topics: [] as Array<{
      id: string;
      slug: string;
      title: string;
      introduction: string;
      roadmapSlug: string;
      roadmapTitle: string;
    }>,
    resources: [] as Array<{
      id: string;
      slug: string;
      title: string;
      description: string;
      type: string;
      url: string;
      source: string | null;
    }>,
    companies: [] as Array<{
      id: string;
      slug: string;
      name: string;
      description: string;
      logoUrl: string | null;
    }>,
    articles: [] as Array<{
      id: string;
      slug: string;
      title: string;
      excerpt: string;
      kind: string;
    }>,
    total: 0,
  };
  if (!q) return empty;

  const like = likePattern(q);
  const ts = sql`plainto_tsquery('english', ${q})`;

  const resourceCondition = and(
    eq(resources.published, true),
    language === "en" ? eq(resources.language, "en") : sql`true`,
    or(
      sql`to_tsvector('english', ${resources.searchText}) @@ ${ts}`,
      sql`${resources.title} ilike ${like}`,
      sql`${resources.source} ilike ${like}`,
    ),
  );

  const [roadmapHits, moduleHits, topicHits, resourceHits, companyHits, articleHits] =
    await Promise.all([
      db
        .select({
          id: roadmaps.id,
          slug: roadmaps.slug,
          title: roadmaps.title,
          description: roadmaps.description,
        })
        .from(roadmaps)
        .where(
          and(
            eq(roadmaps.published, true),
            or(
              sql`to_tsvector('english', ${roadmaps.searchText}) @@ ${ts}`,
              sql`${roadmaps.title} ilike ${like}`,
            ),
          ),
        )
        .limit(6),
      db
        .select({
          id: roadmapModules.id,
          title: roadmapModules.title,
          description: roadmapModules.description,
          roadmapSlug: roadmaps.slug,
          roadmapTitle: roadmaps.title,
        })
        .from(roadmapModules)
        .innerJoin(roadmaps, eq(roadmapModules.roadmapId, roadmaps.id))
        .where(
          and(
            eq(roadmaps.published, true),
            or(
              sql`to_tsvector('english', ${roadmapModules.searchText}) @@ ${ts}`,
              sql`${roadmapModules.title} ilike ${like}`,
            ),
          ),
        )
        .limit(6),
      db
        .select({
          id: topics.id,
          slug: topics.slug,
          title: topics.title,
          introduction: topics.introduction,
          roadmapSlug: roadmaps.slug,
          roadmapTitle: roadmaps.title,
        })
        .from(topics)
        .innerJoin(roadmapModules, eq(topics.moduleId, roadmapModules.id))
        .innerJoin(roadmaps, eq(roadmapModules.roadmapId, roadmaps.id))
        .where(
          or(
            sql`to_tsvector('english', ${topics.searchText}) @@ ${ts}`,
            sql`${topics.title} ilike ${like}`,
          ),
        )
        .limit(10),
      db
        .select({
          id: resources.id,
          slug: resources.slug,
          title: resources.title,
          description: resources.description,
          type: resources.type,
          url: resources.url,
          source: resources.source,
        })
        .from(resources)
        .where(resourceCondition)
        .limit(12),
      db
        .select({
          id: companies.id,
          slug: companies.slug,
          name: companies.name,
          description: companies.description,
          logoUrl: companies.logoUrl,
        })
        .from(companies)
        .where(
          and(
            eq(companies.published, true),
            or(
              sql`to_tsvector('english', ${companies.searchText}) @@ ${ts}`,
              sql`${companies.name} ilike ${like}`,
            ),
          ),
        )
        .limit(6),
      db
        .select({
          id: articles.id,
          slug: articles.slug,
          title: articles.title,
          excerpt: articles.excerpt,
          kind: articles.kind,
        })
        .from(articles)
        .where(
          and(
            eq(articles.published, true),
            or(
              sql`to_tsvector('english', ${articles.searchText}) @@ ${ts}`,
              sql`${articles.title} ilike ${like}`,
            ),
          ),
        )
        .limit(6),
    ]);

  return {
    query: q,
    roadmaps: roadmapHits,
    modules: moduleHits,
    topics: topicHits,
    resources: resourceHits,
    companies: companyHits,
    articles: articleHits,
    total:
      roadmapHits.length +
      moduleHits.length +
      topicHits.length +
      resourceHits.length +
      companyHits.length +
      articleHits.length,
  };
}

export async function recordSearch(userId: string, query: string) {
  const db = getDb();
  const trimmed = query.trim().slice(0, 120);
  if (!trimmed) return;
  await db.insert(searchHistory).values({
    id: crypto.randomUUID(),
    userId,
    query: trimmed,
  });
}

export async function recentSearches(userId: string) {
  const db = getDb();
  return db
    .select({
      query: searchHistory.query,
      createdAt: searchHistory.createdAt,
    })
    .from(searchHistory)
    .where(eq(searchHistory.userId, userId))
    .orderBy(desc(searchHistory.createdAt))
    .limit(8);
}

export async function clearSearchHistory(userId: string) {
  const db = getDb();
  await db.delete(searchHistory).where(eq(searchHistory.userId, userId));
}
