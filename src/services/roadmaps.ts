import { and, asc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import {
  bookmarks,
  categories,
  resourceTags,
  resources,
  roadmapModules,
  roadmaps,
  tags,
  topicBookmarks,
  topicPrerequisites,
  topicResources,
  topics,
  userRoadmapProgress,
  userTopicProgress,
} from "@/db/schema";
import { completionPercent } from "@/lib/utils";

export type RoadmapSummary = {
  id: string;
  slug: string;
  title: string;
  description: string;
  audience: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedDuration: string;
  moduleCount: number;
  topicCount: number;
  totalMinutes: number;
};

export async function listRoadmaps(): Promise<RoadmapSummary[]> {
  const db = getDb();
  const [roadmapRows, moduleRows, topicRows] = await Promise.all([
    db
      .select()
      .from(roadmaps)
      .where(eq(roadmaps.published, true))
      .orderBy(asc(roadmaps.sortOrder), asc(roadmaps.title)),
    db
      .select({ id: roadmapModules.id, roadmapId: roadmapModules.roadmapId })
      .from(roadmapModules),
    db
      .select({
        id: topics.id,
        moduleId: topics.moduleId,
        estimatedMinutes: topics.estimatedMinutes,
      })
      .from(topics),
  ]);

  const modulesByRoadmap = new Map<string, number>();
  for (const module of moduleRows) {
    modulesByRoadmap.set(
      module.roadmapId,
      (modulesByRoadmap.get(module.roadmapId) ?? 0) + 1,
    );
  }

  const moduleToRoadmap = new Map(moduleRows.map((row) => [row.id, row.roadmapId]));
  const topicsByRoadmap = new Map<string, { count: number; minutes: number }>();
  for (const topic of topicRows) {
    const roadmapId = moduleToRoadmap.get(topic.moduleId);
    if (!roadmapId) continue;
    const current = topicsByRoadmap.get(roadmapId) ?? { count: 0, minutes: 0 };
    topicsByRoadmap.set(roadmapId, {
      count: current.count + 1,
      minutes: current.minutes + topic.estimatedMinutes,
    });
  }

  return roadmapRows.map((roadmap) => {
    const topicStats = topicsByRoadmap.get(roadmap.id) ?? { count: 0, minutes: 0 };
    return {
      id: roadmap.id,
      slug: roadmap.slug,
      title: roadmap.title,
      description: roadmap.description,
      audience: roadmap.audience,
      difficulty: roadmap.difficulty,
      estimatedDuration: roadmap.estimatedDuration,
      moduleCount: modulesByRoadmap.get(roadmap.id) ?? 0,
      topicCount: topicStats.count,
      totalMinutes: topicStats.minutes,
    };
  });
}

export type RoadmapTopic = {
  id: string;
  slug: string;
  title: string;
  introduction: string;
  estimatedMinutes: number;
  exercise: string | null;
  project: string | null;
  completed: boolean;
  resources: Array<{
    id: string;
    slug: string;
    title: string;
    type: string;
    url: string;
    source: string | null;
  }>;
};

export type RoadmapModule = {
  id: string;
  title: string;
  description: string;
  stage: string;
  completed: number;
  total: number;
  percent: number;
  topics: RoadmapTopic[];
};

export type RoadmapDetail = {
  roadmap: RoadmapSummary & { updatedAt: Date };
  modules: RoadmapModule[];
  progress: { total: number; completed: number; percent: number };
  lastTopicSlug: string | null;
  savedTopicCount: number;
};

export async function getRoadmapBySlug(
  slug: string,
  userId?: string | null,
): Promise<RoadmapDetail | null> {
  const db = getDb();
  const [roadmap] = await db
    .select()
    .from(roadmaps)
    .where(and(eq(roadmaps.slug, slug), eq(roadmaps.published, true)))
    .limit(1);
  if (!roadmap) return null;

  const moduleRows = await db
    .select()
    .from(roadmapModules)
    .where(eq(roadmapModules.roadmapId, roadmap.id))
    .orderBy(asc(roadmapModules.sortOrder));

  const moduleIds = moduleRows.map((module) => module.id);
  if (moduleIds.length === 0) {
    return {
      roadmap: {
        ...roadmap,
        moduleCount: 0,
        topicCount: 0,
        totalMinutes: 0,
        difficulty: roadmap.difficulty,
      },
      modules: [],
      progress: { total: 0, completed: 0, percent: 0 },
      lastTopicSlug: null,
      savedTopicCount: 0,
    };
  }

  const [topicRows, resourceRows, completedRows, roadmapProgress, bookmarkRows] =
    await Promise.all([
      db
        .select()
        .from(topics)
        .where(inArray(topics.moduleId, moduleIds))
        .orderBy(asc(topics.sortOrder), asc(topics.title)),
      db
        .select({
          topicId: topicResources.topicId,
          sortOrder: topicResources.sortOrder,
          id: resources.id,
          slug: resources.slug,
          title: resources.title,
          type: resources.type,
          url: resources.url,
          source: resources.source,
        })
        .from(topicResources)
        .innerJoin(resources, eq(topicResources.resourceId, resources.id))
        .where(eq(resources.published, true))
        .orderBy(asc(topicResources.sortOrder)),
      userId
        ? db
            .select({ topicId: userTopicProgress.topicId })
            .from(userTopicProgress)
            .where(
              and(
                eq(userTopicProgress.userId, userId),
                eq(userTopicProgress.completed, true),
              ),
            )
        : Promise.resolve([]),
      userId
        ? db
            .select({ lastTopicId: userRoadmapProgress.lastTopicId })
            .from(userRoadmapProgress)
            .where(
              and(
                eq(userRoadmapProgress.userId, userId),
                eq(userRoadmapProgress.roadmapId, roadmap.id),
              ),
            )
            .limit(1)
        : Promise.resolve([]),
      userId
        ? db
            .select({ topicId: topicBookmarks.topicId })
            .from(topicBookmarks)
            .where(eq(topicBookmarks.userId, userId))
        : Promise.resolve([]),
    ]);

  const completedSet = new Set(completedRows.map((row) => row.topicId));
  const bookmarkedSet = new Set(bookmarkRows.map((row) => row.topicId));
  const resourcesByTopic = new Map<string, RoadmapTopic["resources"]>();
  for (const resource of resourceRows) {
    const list = resourcesByTopic.get(resource.topicId) ?? [];
    if (list.length < 3) {
      list.push({
        id: resource.id,
        slug: resource.slug,
        title: resource.title,
        type: resource.type,
        url: resource.url,
        source: resource.source,
      });
    }
    resourcesByTopic.set(resource.topicId, list);
  }

  const topicsByModule = new Map<string, typeof topicRows>();
  for (const topic of topicRows) {
    const list = topicsByModule.get(topic.moduleId) ?? [];
    list.push(topic);
    topicsByModule.set(topic.moduleId, list);
  }

  const modules: RoadmapModule[] = moduleRows.map((module) => {
    const moduleTopics = (topicsByModule.get(module.id) ?? []).map((topic) => ({
      id: topic.id,
      slug: topic.slug,
      title: topic.title,
      introduction: topic.introduction,
      estimatedMinutes: topic.estimatedMinutes,
      exercise: topic.exercise,
      project: topic.project,
      completed: completedSet.has(topic.id),
      resources: resourcesByTopic.get(topic.id) ?? [],
    }));
    const completed = moduleTopics.filter((topic) => topic.completed).length;
    return {
      id: module.id,
      title: module.title,
      description: module.description,
      stage: module.stage,
      completed,
      total: moduleTopics.length,
      percent: completionPercent(completed, moduleTopics.length),
      topics: moduleTopics,
    };
  });

  const lastTopic = roadmapProgress[0]?.lastTopicId
    ? topicRows.find((topic) => topic.id === roadmapProgress[0]?.lastTopicId)
    : null;

  const total = topicRows.length;
  const completed = completedSet.size;

  return {
    roadmap: {
      ...roadmap,
      moduleCount: moduleRows.length,
      topicCount: total,
      totalMinutes: topicRows.reduce(
        (sum, topic) => sum + topic.estimatedMinutes,
        0,
      ),
    },
    modules,
    progress: {
      total,
      completed,
      percent: completionPercent(completed, total),
    },
    lastTopicSlug: lastTopic?.slug ?? null,
    savedTopicCount: bookmarkedSet.size,
  };
}

export type ResourceCardData = {
  id: string;
  slug: string;
  title: string;
  description: string;
  url: string;
  source: string | null;
  type: string;
  difficulty: string;
  language: string;
  featured: boolean;
  duration: string | null;
  creator: string | null;
  thumbnailUrl: string | null;
  githubOwner: string | null;
  githubRepo: string | null;
  githubStars: number | null;
  githubLanguage: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  bookmarked: boolean;
};

export type TopicDetail = {
  topic: {
    id: string;
    slug: string;
    title: string;
    introduction: string;
    explanation: string;
    objectives: string[];
    estimatedMinutes: number;
    exercise: string | null;
    project: string | null;
  };
  module: { id: string; title: string; slug: string; stage: string };
  roadmap: { id: string; slug: string; title: string; difficulty: string };
  resources: ResourceCardData[];
  prerequisites: Array<{ id: string; slug: string; title: string; completed: boolean }>;
  completed: boolean;
  saved: boolean;
  next: { slug: string; title: string } | null;
  previous: { slug: string; title: string } | null;
};

export async function getTopicBySlug(
  slug: string,
  userId?: string | null,
): Promise<TopicDetail | null> {
  const db = getDb();
  const [row] = await db
    .select({
      topic: topics,
      module: roadmapModules,
      roadmap: roadmaps,
    })
    .from(topics)
    .innerJoin(roadmapModules, eq(topics.moduleId, roadmapModules.id))
    .innerJoin(roadmaps, eq(roadmapModules.roadmapId, roadmaps.id))
    .where(eq(topics.slug, slug))
    .limit(1);

  if (!row) return null;

  const [resourceRows, prerequisiteRows, siblings, completedRows, bookmarkRows] =
    await Promise.all([
      db
        .select({
          resource: resources,
          categoryName: categories.name,
          categorySlug: categories.slug,
        })
        .from(topicResources)
        .innerJoin(resources, eq(topicResources.resourceId, resources.id))
        .leftJoin(categories, eq(resources.categoryId, categories.id))
        .where(
          and(eq(topicResources.topicId, row.topic.id), eq(resources.published, true)),
        )
        .orderBy(asc(topicResources.sortOrder)),
      db
        .select({
          id: topics.id,
          slug: topics.slug,
          title: topics.title,
          completed: userTopicProgress.id,
        })
        .from(topicPrerequisites)
        .innerJoin(topics, eq(topicPrerequisites.prerequisiteId, topics.id))
        .leftJoin(
          userTopicProgress,
          and(
            eq(userTopicProgress.userId, userId ?? "__anonymous__"),
            eq(userTopicProgress.topicId, topics.id),
            eq(userTopicProgress.completed, true),
          ),
        )
        .where(eq(topicPrerequisites.topicId, row.topic.id)),
      db
        .select({ id: topics.id, slug: topics.slug, title: topics.title })
        .from(topics)
        .innerJoin(roadmapModules, eq(topics.moduleId, roadmapModules.id))
        .where(eq(roadmapModules.roadmapId, row.roadmap.id))
        .orderBy(asc(roadmapModules.sortOrder), asc(topics.sortOrder)),
      userId
        ? db
            .select({ topicId: userTopicProgress.topicId })
            .from(userTopicProgress)
            .where(
              and(
                eq(userTopicProgress.userId, userId),
                eq(userTopicProgress.topicId, row.topic.id),
                eq(userTopicProgress.completed, true),
              ),
            )
        : Promise.resolve([]),
      userId
        ? db
            .select({ id: topicBookmarks.id })
            .from(topicBookmarks)
            .where(
              and(
                eq(topicBookmarks.userId, userId),
                eq(topicBookmarks.topicId, row.topic.id),
              ),
            )
            .limit(1)
        : Promise.resolve([]),
    ]);

  const bookmarkedIds = userId
    ? new Set(
        (
          await db
            .select({ resourceId: bookmarks.resourceId })
            .from(bookmarks)
            .where(eq(bookmarks.userId, userId))
        ).map((bookmark) => bookmark.resourceId),
      )
    : new Set<string>();

  const index = siblings.findIndex((sibling) => sibling.id === row.topic.id);
  const objectives: string[] = (() => {
    try {
      const parsed: unknown = JSON.parse(row.topic.objectives);
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === "string")
        : [];
    } catch {
      return row.topic.objectives
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  })();

  return {
    topic: {
      id: row.topic.id,
      slug: row.topic.slug,
      title: row.topic.title,
      introduction: row.topic.introduction,
      explanation: row.topic.explanation,
      objectives,
      estimatedMinutes: row.topic.estimatedMinutes,
      exercise: row.topic.exercise,
      project: row.topic.project,
    },
    module: {
      id: row.module.id,
      title: row.module.title,
      slug: row.module.slug,
      stage: row.module.stage,
    },
    roadmap: {
      id: row.roadmap.id,
      slug: row.roadmap.slug,
      title: row.roadmap.title,
      difficulty: row.roadmap.difficulty,
    },
    resources: resourceRows.map(({ resource, categoryName, categorySlug }) => ({
      id: resource.id,
      slug: resource.slug,
      title: resource.title,
      description: resource.description,
      url: resource.url,
      source: resource.source,
      type: resource.type,
      difficulty: resource.difficulty,
      language: resource.language,
      featured: resource.featured,
      duration: resource.duration,
      creator: resource.creator,
      thumbnailUrl: resource.thumbnailUrl,
      githubOwner: resource.githubOwner,
      githubRepo: resource.githubRepo,
      githubStars: resource.githubStars,
      githubLanguage: resource.githubLanguage,
      categoryName,
      categorySlug,
      bookmarked: bookmarkedIds.has(resource.id),
    })),
    prerequisites: prerequisiteRows.map((prerequisite) => ({
      id: prerequisite.id,
      slug: prerequisite.slug,
      title: prerequisite.title,
      completed: Boolean(prerequisite.completed),
    })),
    completed: completedRows.length > 0,
    saved: bookmarkRows.length > 0,
    previous: index > 0 ? (siblings[index - 1] ?? null) : null,
    next: index >= 0 && index < siblings.length - 1 ? (siblings[index + 1] ?? null) : null,
  };
}

export async function getTopicResourceTags(topicId: string) {
  const db = getDb();
  return db
    .select({ name: tags.name, slug: tags.slug })
    .from(resourceTags)
    .innerJoin(tags, eq(resourceTags.tagId, tags.id))
    .innerJoin(topicResources, eq(resourceTags.resourceId, topicResources.resourceId))
    .where(eq(topicResources.topicId, topicId))
    .groupBy(tags.name, tags.slug);
}

export async function listAllTopicSlugs() {
  const db = getDb();
  return db
    .select({
      slug: topics.slug,
      roadmapSlug: roadmaps.slug,
      roadmapTitle: roadmaps.title,
    })
    .from(topics)
    .innerJoin(roadmapModules, eq(topics.moduleId, roadmapModules.id))
    .innerJoin(roadmaps, eq(roadmapModules.roadmapId, roadmaps.id))
    .where(eq(roadmaps.published, true))
    .orderBy(asc(roadmaps.sortOrder), asc(roadmapModules.sortOrder), asc(topics.sortOrder));
}
