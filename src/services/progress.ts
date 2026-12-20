import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  bookmarks,
  collections,
  roadmapModules,
  roadmaps,
  topicBookmarks,
  topics,
  user,
  userRoadmapProgress,
  userTopicProgress,
} from "@/db/schema";
import { completionPercent } from "@/lib/utils";

export async function getRoadmapProgress(userId: string, roadmapId: string) {
  const db = getDb();
  const moduleRows = await db
    .select({ id: roadmapModules.id })
    .from(roadmapModules)
    .where(eq(roadmapModules.roadmapId, roadmapId));
  const moduleIds = moduleRows.map((row) => row.id);
  if (moduleIds.length === 0) {
    return { total: 0, completed: 0, percent: 0 };
  }
  const topicRows = await db
    .select({ id: topics.id })
    .from(topics)
    .where(inArray(topics.moduleId, moduleIds));
  const topicIds = topicRows.map((row) => row.id);
  if (topicIds.length === 0) {
    return { total: 0, completed: 0, percent: 0 };
  }
  const completedRows = await db
    .select({ id: userTopicProgress.id })
    .from(userTopicProgress)
    .where(
      and(
        eq(userTopicProgress.userId, userId),
        eq(userTopicProgress.completed, true),
        inArray(userTopicProgress.topicId, topicIds),
      ),
    );
  return {
    total: topicIds.length,
    completed: completedRows.length,
    percent: completionPercent(completedRows.length, topicIds.length),
  };
}

export type RoadmapProgressSummary = {
  completed: number;
  total: number;
  percent: number;
};

/**
 * Returns progress for every roadmap the user has started, keyed by roadmap
 * slug. Used on cards and grouped listings without one query per roadmap.
 */
export async function getRoadmapProgressMap(
  userId: string,
  roadmapsToCheck: ReadonlyArray<{
    id: string;
    slug: string;
    topicCount: number;
  }>,
): Promise<Map<string, RoadmapProgressSummary>> {
  const db = getDb();
  const [completedRows, startedRows] = await Promise.all([
    db
      .select({
        roadmapId: roadmapModules.roadmapId,
        completed: sql<number>`count(*)::int`,
      })
      .from(userTopicProgress)
      .innerJoin(topics, eq(userTopicProgress.topicId, topics.id))
      .innerJoin(roadmapModules, eq(topics.moduleId, roadmapModules.id))
      .where(
        and(
          eq(userTopicProgress.userId, userId),
          eq(userTopicProgress.completed, true),
        ),
      )
      .groupBy(roadmapModules.roadmapId),
    db
      .select({ roadmapId: userRoadmapProgress.roadmapId })
      .from(userRoadmapProgress)
      .where(eq(userRoadmapProgress.userId, userId)),
  ]);

  const completedByRoadmap = new Map(
    completedRows.map((row) => [row.roadmapId, row.completed]),
  );
  const started = new Set(startedRows.map((row) => row.roadmapId));
  const progressBySlug = new Map<string, RoadmapProgressSummary>();

  for (const roadmap of roadmapsToCheck) {
    const completed = completedByRoadmap.get(roadmap.id) ?? 0;
    if (!started.has(roadmap.id) && completed === 0) continue;
    progressBySlug.set(roadmap.slug, {
      completed,
      total: roadmap.topicCount,
      percent: completionPercent(completed, roadmap.topicCount),
    });
  }

  return progressBySlug;
}

export async function getModuleProgress(
  userId: string,
  moduleId: string,
) {
  const db = getDb();
  const topicRows = await db
    .select({ id: topics.id })
    .from(topics)
    .where(eq(topics.moduleId, moduleId));
  const topicIds = topicRows.map((row) => row.id);
  if (topicIds.length === 0) {
    return { total: 0, completed: 0, percent: 0 };
  }
  const completedRows = await db
    .select({ id: userTopicProgress.id })
    .from(userTopicProgress)
    .where(
      and(
        eq(userTopicProgress.userId, userId),
        eq(userTopicProgress.completed, true),
        inArray(userTopicProgress.topicId, topicIds),
      ),
    );
  return {
    total: topicIds.length,
    completed: completedRows.length,
    percent: completionPercent(completedRows.length, topicIds.length),
  };
}

export async function toggleTopicCompletion(
  userId: string,
  topicId: string,
  completed: boolean,
) {
  const db = getDb();
  const [topic] = await db
    .select({
      id: topics.id,
      moduleId: topics.moduleId,
      roadmapId: roadmapModules.roadmapId,
    })
    .from(topics)
    .innerJoin(roadmapModules, eq(topics.moduleId, roadmapModules.id))
    .where(eq(topics.id, topicId))
    .limit(1);
  if (!topic) {
    throw new Error("Topic not found");
  }

  if (completed) {
    await db
      .insert(userTopicProgress)
      .values({
        id: crypto.randomUUID(),
        userId,
        topicId,
        completed: true,
        completedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [userTopicProgress.userId, userTopicProgress.topicId],
        set: { completed: true, completedAt: new Date() },
      });
  } else {
    await db
      .delete(userTopicProgress)
      .where(
        and(
          eq(userTopicProgress.userId, userId),
          eq(userTopicProgress.topicId, topicId),
        ),
      );
  }

  await db
    .insert(userRoadmapProgress)
    .values({
      id: crypto.randomUUID(),
      userId,
      roadmapId: topic.roadmapId,
      lastTopicId: topicId,
      startedAt: new Date(),
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [userRoadmapProgress.userId, userRoadmapProgress.roadmapId],
      set: { lastTopicId: topicId, updatedAt: new Date() },
    });

  return getRoadmapProgress(userId, topic.roadmapId);
}

export async function getLearningStats(userId: string) {
  const db = getDb();
  const [{ completed = 0 } = {}] = await db
    .select({ completed: sql<number>`count(*)::int` })
    .from(userTopicProgress)
    .where(
      and(
        eq(userTopicProgress.userId, userId),
        eq(userTopicProgress.completed, true),
      ),
    );
  const [{ active = 0 } = {}] = await db
    .select({ active: sql<number>`count(*)::int` })
    .from(userRoadmapProgress)
    .where(eq(userRoadmapProgress.userId, userId));
  const [{ published = 0 } = {}] = await db
    .select({ published: sql<number>`count(*)::int` })
    .from(roadmaps)
    .where(eq(roadmaps.published, true));

  return {
    completedTopics: completed,
    activeRoadmaps: active,
    availableRoadmaps: published,
  };
}

export type DashboardRoadmap = {
  id: string;
  slug: string;
  title: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  completed: number;
  total: number;
  percent: number;
  lastActivity: Date;
  lastTopic: { id: string; slug: string; title: string } | null;
  continueTopic: { id: string; slug: string; title: string } | null;
};

export async function getDashboardData(userId: string) {
  const db = getDb();
  const [roadmapRows, moduleRows, topicRows, completedRows, activeRows, recentRows, bookmarkCount, collectionCount, topicBookmarkCount] =
    await Promise.all([
      db
        .select({ id: roadmaps.id, slug: roadmaps.slug, title: roadmaps.title, difficulty: roadmaps.difficulty })
        .from(roadmaps)
        .where(eq(roadmaps.published, true))
        .orderBy(roadmaps.sortOrder),
      db
        .select({ id: roadmapModules.id, roadmapId: roadmapModules.roadmapId })
        .from(roadmapModules),
      db
        .select({ id: topics.id, moduleId: topics.moduleId, slug: topics.slug, title: topics.title })
        .from(topics),
      db
        .select({ topicId: userTopicProgress.topicId })
        .from(userTopicProgress)
        .where(and(eq(userTopicProgress.userId, userId), eq(userTopicProgress.completed, true))),
      db
        .select({
          roadmapId: userRoadmapProgress.roadmapId,
          lastTopicId: userRoadmapProgress.lastTopicId,
          updatedAt: userRoadmapProgress.updatedAt,
          startedAt: userRoadmapProgress.startedAt,
        })
        .from(userRoadmapProgress)
        .where(eq(userRoadmapProgress.userId, userId))
        .orderBy(desc(userRoadmapProgress.updatedAt)),
      db
        .select({
          title: topics.title,
          slug: topics.slug,
          completedAt: userTopicProgress.completedAt,
          roadmapTitle: roadmaps.title,
          roadmapSlug: roadmaps.slug,
        })
        .from(userTopicProgress)
        .innerJoin(topics, eq(userTopicProgress.topicId, topics.id))
        .innerJoin(roadmapModules, eq(topics.moduleId, roadmapModules.id))
        .innerJoin(roadmaps, eq(roadmapModules.roadmapId, roadmaps.id))
        .where(and(eq(userTopicProgress.userId, userId), eq(userTopicProgress.completed, true)))
        .orderBy(desc(userTopicProgress.completedAt))
        .limit(6),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(bookmarks)
        .where(eq(bookmarks.userId, userId)),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(collections)
        .where(eq(collections.userId, userId)),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(topicBookmarks)
        .where(eq(topicBookmarks.userId, userId)),
    ]);

  const moduleToRoadmap = new Map(moduleRows.map((module) => [module.id, module.roadmapId]));
  const topicsByRoadmap = new Map<string, Array<{ id: string; slug: string; title: string }>>();
  for (const topic of topicRows) {
    const roadmapId = moduleToRoadmap.get(topic.moduleId);
    if (!roadmapId) continue;
    const list = topicsByRoadmap.get(roadmapId) ?? [];
    list.push({ id: topic.id, slug: topic.slug, title: topic.title });
    topicsByRoadmap.set(roadmapId, list);
  }
  const completedSet = new Set(completedRows.map((row) => row.topicId));
  const roadmapById = new Map(roadmapRows.map((roadmap) => [roadmap.id, roadmap]));

  const activeRoadmaps: DashboardRoadmap[] = activeRows
    .map((active) => {
      const roadmap = roadmapById.get(active.roadmapId);
      if (!roadmap) return null;
      const roadmapTopics = topicsByRoadmap.get(roadmap.id) ?? [];
      const completed = roadmapTopics.filter((topic) => completedSet.has(topic.id)).length;
      const lastTopic = active.lastTopicId
        ? roadmapTopics.find((topic) => topic.id === active.lastTopicId) ?? null
        : null;
      const lastIndex = lastTopic ? roadmapTopics.indexOf(lastTopic) : -1;
      const nextIncomplete =
        roadmapTopics.slice(lastIndex + 1).find((topic) => !completedSet.has(topic.id)) ??
        roadmapTopics.find((topic) => !completedSet.has(topic.id)) ??
        null;
      return {
        id: roadmap.id,
        slug: roadmap.slug,
        title: roadmap.title,
        difficulty: roadmap.difficulty,
        completed,
        total: roadmapTopics.length,
        percent: completionPercent(completed, roadmapTopics.length),
        lastActivity: active.updatedAt,
        lastTopic,
        continueTopic: nextIncomplete,
      };
    })
    .filter((item): item is DashboardRoadmap => Boolean(item));

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const activity = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(startOfToday);
    date.setDate(date.getDate() - (6 - offset));
    return {
      date,
      label: date.toLocaleDateString("en", { weekday: "short" }),
      count: 0,
    };
  });
  const allCompletedDates = await db
    .select({ completedAt: userTopicProgress.completedAt })
    .from(userTopicProgress)
    .where(and(eq(userTopicProgress.userId, userId), eq(userTopicProgress.completed, true)));
  for (const row of allCompletedDates) {
    const day = new Date(row.completedAt);
    day.setHours(0, 0, 0, 0);
    const bucket = activity.find((item) => item.date.getTime() === day.getTime());
    if (bucket) bucket.count += 1;
  }

  const completedDays = Array.from(
    new Set(
      allCompletedDates.map((row) => {
        const date = new Date(row.completedAt);
        date.setHours(0, 0, 0, 0);
        return date.getTime();
      }),
    ),
  ).sort((a, b) => b - a);
  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (completedDays[0] === cursor.getTime()) {
    streak = 1;
    cursor.setDate(cursor.getDate() - 1);
    while (completedDays.includes(cursor.getTime())) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
  } else {
    cursor.setDate(cursor.getDate() - 1);
    if (completedDays[0] === cursor.getTime()) {
      streak = 1;
      cursor.setDate(cursor.getDate() - 1);
      while (completedDays.includes(cursor.getTime())) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      }
    }
  }

  return {
    activeRoadmaps,
    recentCompleted: recentRows,
    activity,
    streak,
    stats: {
      completedTopics: completedSet.size,
      startedRoadmaps: activeRows.length,
      availableRoadmaps: roadmapRows.length,
      bookmarks: bookmarkCount[0]?.count ?? 0,
      collections: collectionCount[0]?.count ?? 0,
      topicBookmarks: topicBookmarkCount[0]?.count ?? 0,
    },
  };
}

export async function getProfileByUsername(username: string) {
  const db = getDb();
  const [profile] = await db
    .select({
      id: user.id,
      name: user.name,
      username: user.username,
      bio: user.bio,
      image: user.image,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(eq(user.username, username))
    .limit(1);
  if (!profile) return null;

  const [completedRows, roadmapRows, recentRows] = await Promise.all([
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(userTopicProgress)
      .where(and(eq(userTopicProgress.userId, profile.id), eq(userTopicProgress.completed, true))),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(userRoadmapProgress)
      .where(eq(userRoadmapProgress.userId, profile.id)),
    db
      .select({
        title: topics.title,
        slug: topics.slug,
        completedAt: userTopicProgress.completedAt,
        roadmapTitle: roadmaps.title,
        roadmapSlug: roadmaps.slug,
      })
      .from(userTopicProgress)
      .innerJoin(topics, eq(userTopicProgress.topicId, topics.id))
      .innerJoin(roadmapModules, eq(topics.moduleId, roadmapModules.id))
      .innerJoin(roadmaps, eq(roadmapModules.roadmapId, roadmaps.id))
      .where(and(eq(userTopicProgress.userId, profile.id), eq(userTopicProgress.completed, true)))
      .orderBy(desc(userTopicProgress.completedAt))
      .limit(8),
  ]);

  return {
    profile,
    stats: {
      completedTopics: completedRows[0]?.count ?? 0,
      roadmapsStarted: roadmapRows[0]?.count ?? 0,
    },
    recentCompleted: recentRows,
  };
}
