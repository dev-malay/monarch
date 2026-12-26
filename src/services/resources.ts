import { and, asc, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  articles,
  atlas,
  bookmarks,
  categories,
  resourceTags,
  resources,
  roadmapModules,
  roadmaps,
  tags,
  topicResources,
  topics,
} from "@/db/schema";
import type { ResourceCardData } from "./roadmaps";

export type ResourceSort = "newest" | "featured" | "title" | "stars";

export type ResourceFilters = {
  q?: string;
  category?: string;
  type?: string;
  difficulty?: string;
  language?: "en" | "hi" | "all";
  githubLanguage?: string;
  sort?: ResourceSort;
  page?: number;
  perPage?: number;
};

export type ResourceListResult = {
  items: ResourceCardData[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
};

const resourceCardSelect = {
  id: resources.id,
  slug: resources.slug,
  title: resources.title,
  description: resources.description,
  url: resources.url,
  source: resources.source,
  type: resources.type,
  difficulty: resources.difficulty,
  language: resources.language,
  featured: resources.featured,
  duration: resources.duration,
  creator: resources.creator,
  thumbnailUrl: resources.thumbnailUrl,
  githubOwner: resources.githubOwner,
  githubRepo: resources.githubRepo,
  githubStars: resources.githubStars,
  githubLanguage: resources.githubLanguage,
  categoryName: categories.name,
  categorySlug: categories.slug,
};

async function attachBookmarkState(
  items: Omit<ResourceCardData, "bookmarked">[],
  userId?: string | null,
): Promise<ResourceCardData[]> {
  if (!userId || items.length === 0) {
    return items.map((item) => ({ ...item, bookmarked: false }));
  }
  const db = getDb();
  const saved = await db
    .select({ resourceId: bookmarks.resourceId })
    .from(bookmarks)
    .where(
      and(
        eq(bookmarks.userId, userId),
        inArray(
          bookmarks.resourceId,
          items.map((item) => item.id),
        ),
      ),
    );
  const savedIds = new Set(saved.map((row) => row.resourceId));
  return items.map((item) => ({ ...item, bookmarked: savedIds.has(item.id) }));
}

export async function listResources(
  filters: ResourceFilters = {},
  userId?: string | null,
): Promise<ResourceListResult> {
  const db = getDb();
  const page = Math.max(1, filters.page ?? 1);
  const perPage = Math.min(48, Math.max(1, filters.perPage ?? 24));

  const conditions = [eq(resources.published, true)];
  if (filters.category) conditions.push(eq(categories.slug, filters.category));
  if (filters.type) conditions.push(eq(resources.type, filters.type as never));
  if (filters.difficulty) {
    conditions.push(eq(resources.difficulty, filters.difficulty as never));
  }
  if (filters.language && filters.language !== "all") {
    conditions.push(eq(resources.language, filters.language));
  }
  if (filters.githubLanguage) {
    conditions.push(eq(resources.githubLanguage, filters.githubLanguage));
  }
  if (filters.q?.trim()) {
    const like = `%${filters.q.trim().replaceAll("%", "").replaceAll("_", "")}%`;
    conditions.push(
      or(
        ilike(resources.title, like),
        ilike(resources.description, like),
        ilike(resources.source, like),
        ilike(resources.creator, like),
      )!,
    );
  }

  const where = and(...conditions);

  const orderBy = (() => {
    switch (filters.sort) {
      case "title":
        return [asc(resources.title)];
      case "featured":
        return [desc(resources.featured), desc(resources.createdAt)];
      case "stars":
        return [sql`${resources.githubStars} desc nulls last`, desc(resources.createdAt)];
      default:
        return [desc(resources.createdAt), asc(resources.title)];
    }
  })();

  const [items, countRows] = await Promise.all([
    db
      .select(resourceCardSelect)
      .from(resources)
      .leftJoin(categories, eq(resources.categoryId, categories.id))
      .where(where)
      .orderBy(...orderBy)
      .limit(perPage)
      .offset((page - 1) * perPage),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(resources)
      .leftJoin(categories, eq(resources.categoryId, categories.id))
      .where(where),
  ]);

  const total = countRows[0]?.count ?? 0;
  return {
    items: await attachBookmarkState(items, userId),
    total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export type ResourceDetail = {
  resource: ResourceCardData & {
    githubTopics: string[];
    githubWhyUseful: string | null;
    publishedAt: Date;
    creator: string | null;
  };
  tags: Array<{ slug: string; name: string }>;
  relatedTopics: Array<{
    title: string;
    slug: string;
    roadmapTitle: string;
    roadmapSlug: string;
  }>;
  relatedResources: ResourceCardData[];
};

export async function getResourceBySlug(
  slug: string,
  userId?: string | null,
): Promise<ResourceDetail | null> {
  const db = getDb();
  const [row] = await db
    .select({
      resource: resources,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(resources)
    .leftJoin(categories, eq(resources.categoryId, categories.id))
    .where(and(eq(resources.slug, slug), eq(resources.published, true)))
    .limit(1);
  if (!row) return null;

  const [tagRows, topicRows, relatedRows] = await Promise.all([
    db
      .select({ slug: tags.slug, name: tags.name })
      .from(resourceTags)
      .innerJoin(tags, eq(resourceTags.tagId, tags.id))
      .where(eq(resourceTags.resourceId, row.resource.id)),
    db
      .select({
        title: topics.title,
        slug: topics.slug,
        roadmapTitle: roadmaps.title,
        roadmapSlug: roadmaps.slug,
      })
      .from(topicResources)
      .innerJoin(topics, eq(topicResources.topicId, topics.id))
      .innerJoin(roadmapModules, eq(topics.moduleId, roadmapModules.id))
      .innerJoin(roadmaps, eq(roadmapModules.roadmapId, roadmaps.id))
      .where(eq(topicResources.resourceId, row.resource.id))
      .limit(8),
    row.resource.categoryId
      ? db
          .select(resourceCardSelect)
          .from(resources)
          .leftJoin(categories, eq(resources.categoryId, categories.id))
          .where(
            and(
              eq(resources.categoryId, row.resource.categoryId),
              eq(resources.published, true),
              sql`${resources.id} <> ${row.resource.id}`,
            ),
          )
          .orderBy(desc(resources.featured), desc(resources.createdAt))
          .limit(4)
      : Promise.resolve([]),
  ]);

  const base: Omit<ResourceCardData, "bookmarked"> = {
    id: row.resource.id,
    slug: row.resource.slug,
    title: row.resource.title,
    description: row.resource.description,
    url: row.resource.url,
    source: row.resource.source,
    type: row.resource.type,
    difficulty: row.resource.difficulty,
    language: row.resource.language,
    featured: row.resource.featured,
    duration: row.resource.duration,
    creator: row.resource.creator,
    thumbnailUrl: row.resource.thumbnailUrl,
    githubOwner: row.resource.githubOwner,
    githubRepo: row.resource.githubRepo,
    githubStars: row.resource.githubStars,
    githubLanguage: row.resource.githubLanguage,
    categoryName: row.categoryName,
    categorySlug: row.categorySlug,
  };

  const [resource] = await attachBookmarkState([base], userId);
  if (!resource) return null;
  const relatedResources = await attachBookmarkState(relatedRows, userId);

  return {
    resource: {
      ...resource,
      githubTopics: row.resource.githubTopics
        ? row.resource.githubTopics.split(",").filter(Boolean)
        : [],
      githubWhyUseful: row.resource.githubWhyUseful,
      publishedAt: row.resource.createdAt,
      creator: row.resource.creator,
    },
    tags: tagRows,
    relatedTopics: topicRows,
    relatedResources,
  };
}

export async function getCategoriesWithCounts() {
  const db = getDb();
  return db
    .select({
      id: categories.id,
      slug: categories.slug,
      name: categories.name,
      description: categories.description,
      count: sql<number>`count(${resources.id})::int`,
    })
    .from(categories)
    .leftJoin(
      resources,
      and(eq(resources.categoryId, categories.id), eq(resources.published, true)),
    )
    .groupBy(categories.id, categories.slug, categories.name, categories.description)
    .orderBy(asc(categories.sortOrder));
}

export async function getGithubLanguages() {
  const db = getDb();
  const rows = await db
    .selectDistinct({ language: resources.githubLanguage })
    .from(resources)
    .where(and(eq(resources.published, true), eq(resources.type, "github")));
  return rows
    .map((row) => row.language)
    .filter((language): language is string => Boolean(language))
    .sort((a, b) => a.localeCompare(b));
}

export async function getFeaturedResources(limit = 8) {
  const db = getDb();
  const items = await db
    .select(resourceCardSelect)
    .from(resources)
    .leftJoin(categories, eq(resources.categoryId, categories.id))
    .where(and(eq(resources.published, true), eq(resources.featured, true)))
    .orderBy(desc(resources.createdAt))
    .limit(limit);
  return attachBookmarkState(items);
}

export async function getLatestResources(limit = 8) {
  const result = await listResources({ sort: "newest", perPage: limit });
  return result.items;
}

export async function getResourcesByType(type: string, limit = 8, sort: ResourceSort = "newest") {
  const result = await listResources({ type, sort, perPage: limit });
  return result.items;
}

export async function getResourceCounts() {
  const db = getDb();
  const [
    resourceRows,
    categoryRows,
    roadmapRows,
    topicRows,
    articleRows,
    atlasRows,
  ] = await Promise.all([
    db
      .select({ type: resources.type, count: sql<number>`count(*)::int` })
      .from(resources)
      .where(eq(resources.published, true))
      .groupBy(resources.type),
    db.select({ count: sql<number>`count(*)::int` }).from(categories),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(roadmaps)
      .where(eq(roadmaps.published, true)),
    db.select({ count: sql<number>`count(*)::int` }).from(topics),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(articles)
      .where(eq(articles.published, true)),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(atlas)
      .where(eq(atlas.published, true)),
  ]);

  const byType = Object.fromEntries(
    resourceRows.map((row) => [row.type, row.count]),
  );
  return {
    resources: resourceRows.reduce((sum, row) => sum + row.count, 0),
    categories: categoryRows[0]?.count ?? 0,
    roadmaps: roadmapRows[0]?.count ?? 0,
    topics: topicRows[0]?.count ?? 0,
    github: byType.github ?? 0,
    videos: byType.youtube ?? 0,
    courses: byType.course ?? 0,
    papers: byType.research_paper ?? 0,
    articles: articleRows[0]?.count ?? 0,
    atlas: atlasRows[0]?.count ?? 0,
    byType,
  };
}
