import { and, asc, desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  bookmarks,
  categories,
  collectionResources,
  collections,
  resources,
  roadmapModules,
  roadmaps,
  topicBookmarks,
  topics,
} from "@/db/schema";
import type { ResourceCardData } from "./roadmaps";

const cardSelect = {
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

export async function toggleBookmark(userId: string, resourceId: string) {
  const db = getDb();
  const [resource] = await db
    .select({ id: resources.id })
    .from(resources)
    .where(and(eq(resources.id, resourceId), eq(resources.published, true)))
    .limit(1);
  if (!resource) throw new Error("Resource not found");

  const existing = await db
    .select({ id: bookmarks.id })
    .from(bookmarks)
    .where(and(eq(bookmarks.userId, userId), eq(bookmarks.resourceId, resourceId)))
    .limit(1);

  if (existing[0]) {
    await db.delete(bookmarks).where(eq(bookmarks.id, existing[0].id));
    return { bookmarked: false as const };
  }

  await db
    .insert(bookmarks)
    .values({ id: crypto.randomUUID(), userId, resourceId })
    .onConflictDoNothing();
  return { bookmarked: true as const };
}

export async function listBookmarks(userId: string): Promise<ResourceCardData[]> {
  const db = getDb();
  const rows = await db
    .select({ ...cardSelect, bookmarkId: bookmarks.id })
    .from(bookmarks)
    .innerJoin(resources, eq(bookmarks.resourceId, resources.id))
    .leftJoin(categories, eq(resources.categoryId, categories.id))
    .where(eq(bookmarks.userId, userId))
    .orderBy(desc(bookmarks.createdAt));
  return rows.map((row) => ({ ...row, bookmarked: true }));
}

export async function isBookmarked(userId: string, resourceId: string) {
  const db = getDb();
  const [row] = await db
    .select({ id: bookmarks.id })
    .from(bookmarks)
    .where(and(eq(bookmarks.userId, userId), eq(bookmarks.resourceId, resourceId)))
    .limit(1);
  return Boolean(row);
}

export async function toggleTopicBookmark(userId: string, topicId: string) {
  const db = getDb();
  const [topic] = await db
    .select({ id: topics.id })
    .from(topics)
    .where(eq(topics.id, topicId))
    .limit(1);
  if (!topic) throw new Error("Topic not found");

  const existing = await db
    .select({ id: topicBookmarks.id })
    .from(topicBookmarks)
    .where(
      and(eq(topicBookmarks.userId, userId), eq(topicBookmarks.topicId, topicId)),
    )
    .limit(1);
  if (existing[0]) {
    await db.delete(topicBookmarks).where(eq(topicBookmarks.id, existing[0].id));
    return { bookmarked: false as const };
  }
  await db
    .insert(topicBookmarks)
    .values({ id: crypto.randomUUID(), userId, topicId })
    .onConflictDoNothing();
  return { bookmarked: true as const };
}

export async function isTopicBookmarked(userId: string, topicId: string) {
  const db = getDb();
  const [row] = await db
    .select({ id: topicBookmarks.id })
    .from(topicBookmarks)
    .where(
      and(eq(topicBookmarks.userId, userId), eq(topicBookmarks.topicId, topicId)),
    )
    .limit(1);
  return Boolean(row);
}

export async function listTopicBookmarks(userId: string) {
  const db = getDb();
  return db
    .select({
      id: topicBookmarks.id,
      createdAt: topicBookmarks.createdAt,
      topic: {
        id: topics.id,
        slug: topics.slug,
        title: topics.title,
        introduction: topics.introduction,
        estimatedMinutes: topics.estimatedMinutes,
      },
      roadmap: { slug: roadmaps.slug, title: roadmaps.title },
      moduleTitle: roadmapModules.title,
    })
    .from(topicBookmarks)
    .innerJoin(topics, eq(topicBookmarks.topicId, topics.id))
    .innerJoin(roadmapModules, eq(topics.moduleId, roadmapModules.id))
    .innerJoin(roadmaps, eq(roadmapModules.roadmapId, roadmaps.id))
    .where(eq(topicBookmarks.userId, userId))
    .orderBy(desc(topicBookmarks.createdAt));
}

export type TopicBookmark = Awaited<ReturnType<typeof listTopicBookmarks>>[number];

export async function createCollection(
  userId: string,
  title: string,
  description?: string,
) {
  const db = getDb();
  const [created] = await db
    .insert(collections)
    .values({
      id: crypto.randomUUID(),
      userId,
      title,
      description: description || null,
      updatedAt: new Date(),
    })
    .returning();
  return created;
}

export async function updateCollection(
  userId: string,
  collectionId: string,
  input: { title: string; description?: string },
) {
  const db = getDb();
  const [owned] = await db
    .select({ id: collections.id })
    .from(collections)
    .where(and(eq(collections.id, collectionId), eq(collections.userId, userId)))
    .limit(1);
  if (!owned) throw new Error("Collection not found");
  const [updated] = await db
    .update(collections)
    .set({
      title: input.title,
      description: input.description || null,
      updatedAt: new Date(),
    })
    .where(eq(collections.id, collectionId))
    .returning();
  return updated;
}

export async function deleteCollection(userId: string, collectionId: string) {
  const db = getDb();
  const [owned] = await db
    .select({ id: collections.id })
    .from(collections)
    .where(and(eq(collections.id, collectionId), eq(collections.userId, userId)))
    .limit(1);
  if (!owned) throw new Error("Collection not found");
  await db.delete(collections).where(eq(collections.id, collectionId));
}

export async function addToCollection(
  userId: string,
  collectionId: string,
  resourceId: string,
) {
  const db = getDb();
  const [owned] = await db
    .select({ id: collections.id })
    .from(collections)
    .where(and(eq(collections.id, collectionId), eq(collections.userId, userId)))
    .limit(1);
  if (!owned) throw new Error("Collection not found");
  const [resource] = await db
    .select({ id: resources.id })
    .from(resources)
    .where(and(eq(resources.id, resourceId), eq(resources.published, true)))
    .limit(1);
  if (!resource) throw new Error("Resource not found");
  await db
    .insert(collectionResources)
    .values({ collectionId, resourceId })
    .onConflictDoNothing();
  await db
    .update(collections)
    .set({ updatedAt: new Date() })
    .where(eq(collections.id, collectionId));
}

export async function removeFromCollection(
  userId: string,
  collectionId: string,
  resourceId: string,
) {
  const db = getDb();
  const [owned] = await db
    .select({ id: collections.id })
    .from(collections)
    .where(and(eq(collections.id, collectionId), eq(collections.userId, userId)))
    .limit(1);
  if (!owned) throw new Error("Collection not found");
  await db
    .delete(collectionResources)
    .where(
      and(
        eq(collectionResources.collectionId, collectionId),
        eq(collectionResources.resourceId, resourceId),
      ),
    );
  await db
    .update(collections)
    .set({ updatedAt: new Date() })
    .where(eq(collections.id, collectionId));
}

export async function listCollections(userId: string) {
  const db = getDb();
  const rows = await db
    .select({
      id: collections.id,
      title: collections.title,
      description: collections.description,
      createdAt: collections.createdAt,
      updatedAt: collections.updatedAt,
      count: sql<number>`count(${collectionResources.resourceId})::int`,
    })
    .from(collections)
    .leftJoin(
      collectionResources,
      eq(collections.id, collectionResources.collectionId),
    )
    .where(eq(collections.userId, userId))
    .groupBy(
      collections.id,
      collections.title,
      collections.description,
      collections.createdAt,
      collections.updatedAt,
    )
    .orderBy(desc(collections.updatedAt));
  return rows;
}

export async function getCollection(userId: string, collectionId: string) {
  const db = getDb();
  const [collection] = await db
    .select()
    .from(collections)
    .where(and(eq(collections.id, collectionId), eq(collections.userId, userId)))
    .limit(1);
  if (!collection) return null;
  const items = await db
    .select(cardSelect)
    .from(collectionResources)
    .innerJoin(resources, eq(collectionResources.resourceId, resources.id))
    .leftJoin(categories, eq(resources.categoryId, categories.id))
    .where(
      and(
        eq(collectionResources.collectionId, collectionId),
        eq(resources.published, true),
      ),
    )
    .orderBy(asc(collectionResources.addedAt));
  return {
    collection,
    resources: items.map((item) => ({ ...item, bookmarked: false })),
  };
}

export async function getCollectionPickerData(userId: string, resourceId: string) {
  const db = getDb();
  const [collectionRows, memberships] = await Promise.all([
    listCollections(userId),
    db
      .select({ collectionId: collectionResources.collectionId })
      .from(collectionResources)
      .innerJoin(collections, eq(collectionResources.collectionId, collections.id))
      .where(
        and(
          eq(collections.userId, userId),
          eq(collectionResources.resourceId, resourceId),
        ),
      ),
  ]);
  const memberIds = new Set(memberships.map((row) => row.collectionId));
  return collectionRows.map((collection) => ({
    ...collection,
    contains: memberIds.has(collection.id),
  }));
}
