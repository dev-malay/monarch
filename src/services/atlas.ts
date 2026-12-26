import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  atlas,
  atlasCheckpoints,
  atlasFiles,
  atlasTopics,
  resources,
  roadmapModules,
  roadmaps,
  topics,
  userAtlasCheckpointProgress,
  userAtlasFileProgress,
  userAtlasProgress,
} from "@/db/schema";
import { completionPercent } from "@/lib/utils";

export type AtlasProgressSummary = {
  checkedFiles: number;
  totalFiles: number;
  correctCheckpoints: number;
  answeredCheckpoints: number;
  totalCheckpoints: number;
  percent: number;
  completed: boolean;
  started: boolean;
};

export type AtlasResourceInfo = {
  id: string;
  slug: string;
  title: string;
  description: string;
  url: string;
  source: string | null;
  githubOwner: string | null;
  githubRepo: string | null;
  githubStars: number | null;
  githubLanguage: string | null;
};

export type AtlasSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedMinutes: number;
  featured: boolean;
  flagship: boolean;
  sortOrder: number;
  updatedAt: Date;
  resource: AtlasResourceInfo;
  fileCount: number;
  checkpointCount: number;
  topicCount: number;
  progress: AtlasProgressSummary | null;
};

export type AtlasFileItem = {
  id: string;
  path: string;
  title: string;
  summary: string;
  sortOrder: number;
  checked: boolean;
  githubUrl: string | null;
};

export type AtlasCheckpointItem = {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sortOrder: number;
  selectedIndex: number | null;
  correct: boolean | null;
};

export type AtlasTopicLink = {
  id: string;
  slug: string;
  title: string;
  roadmapTitle: string;
  roadmapSlug: string;
};

export type AtlasDetail = {
  atlas: {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    architectureMarkdown: string;
    difficulty: "beginner" | "intermediate" | "advanced";
    estimatedMinutes: number;
    featured: boolean;
    flagship: boolean;
    sortOrder: number;
    updatedAt: Date;
  };
  resource: AtlasResourceInfo;
  files: AtlasFileItem[];
  checkpoints: AtlasCheckpointItem[];
  topics: AtlasTopicLink[];
  mission: {
    title: string;
    brief: string;
    steps: string[];
    deliverable: string;
  };
  progress: AtlasProgressSummary;
};

const atlasResourceSelect = {
  id: resources.id,
  slug: resources.slug,
  title: resources.title,
  description: resources.description,
  url: resources.url,
  source: resources.source,
  githubOwner: resources.githubOwner,
  githubRepo: resources.githubRepo,
  githubStars: resources.githubStars,
  githubLanguage: resources.githubLanguage,
};

function parseStringArray(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string");
    }
  } catch {
    // Older rows may store newline-delimited values.
  }
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function buildProgress(input: {
  checkedFiles: number;
  totalFiles: number;
  correctCheckpoints: number;
  answeredCheckpoints: number;
  totalCheckpoints: number;
}): AtlasProgressSummary {
  const completed =
    input.totalFiles > 0 &&
    input.totalCheckpoints > 0 &&
    input.checkedFiles === input.totalFiles &&
    input.correctCheckpoints === input.totalCheckpoints;
  const totalSteps = input.totalFiles + input.totalCheckpoints;
  const doneSteps = input.checkedFiles + input.correctCheckpoints;
  return {
    checkedFiles: input.checkedFiles,
    totalFiles: input.totalFiles,
    correctCheckpoints: input.correctCheckpoints,
    answeredCheckpoints: input.answeredCheckpoints,
    totalCheckpoints: input.totalCheckpoints,
    percent: completionPercent(doneSteps, totalSteps),
    completed,
    started: input.checkedFiles > 0 || input.answeredCheckpoints > 0 || completed,
  };
}

function emptyProgress(
  totalFiles: number,
  totalCheckpoints: number,
): AtlasProgressSummary {
  return buildProgress({
    checkedFiles: 0,
    totalFiles,
    correctCheckpoints: 0,
    answeredCheckpoints: 0,
    totalCheckpoints,
  });
}

function githubFileUrl(repoUrl: string, path: string) {
  const base = repoUrl.replace(/\/+$/, "");
  if (!base.startsWith("https://github.com/")) return null;
  const encoded = path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return `${base}/blob/HEAD/${encoded}`;
}

function progressFromCounts(
  totals: { files: number; checkpoints: number },
  checkedFiles: number,
  answered: Array<{ correct: boolean }>,
): AtlasProgressSummary {
  return buildProgress({
    checkedFiles,
    totalFiles: totals.files,
    correctCheckpoints: answered.filter((row) => row.correct).length,
    answeredCheckpoints: answered.length,
    totalCheckpoints: totals.checkpoints,
  });
}

export async function listAtlas(
  options: { featuredOnly?: boolean; limit?: number } = {},
  userId?: string | null,
): Promise<AtlasSummary[]> {
  const db = getDb();
  const conditions = [eq(atlas.published, true)];
  if (options.featuredOnly) conditions.push(eq(atlas.featured, true));

  const rows = await db
    .select({
      id: atlas.id,
      slug: atlas.slug,
      title: atlas.title,
      excerpt: atlas.excerpt,
      difficulty: atlas.difficulty,
      estimatedMinutes: atlas.estimatedMinutes,
      featured: atlas.featured,
      flagship: atlas.flagship,
      sortOrder: atlas.sortOrder,
      updatedAt: atlas.updatedAt,
      resource: atlasResourceSelect,
    })
    .from(atlas)
    .innerJoin(resources, eq(atlas.resourceId, resources.id))
    .where(and(...conditions))
    .orderBy(desc(atlas.flagship), asc(atlas.sortOrder), asc(atlas.title))
    .limit(options.limit ?? 100);

  if (rows.length === 0) return [];

  const ids = rows.map((row) => row.id);
  const [fileCountRows, checkpointCountRows, topicCountRows] = await Promise.all([
    db
      .select({
        atlasId: atlasFiles.atlasId,
        count: sql<number>`count(*)::int`,
      })
      .from(atlasFiles)
      .where(inArray(atlasFiles.atlasId, ids))
      .groupBy(atlasFiles.atlasId),
    db
      .select({
        atlasId: atlasCheckpoints.atlasId,
        count: sql<number>`count(*)::int`,
      })
      .from(atlasCheckpoints)
      .where(inArray(atlasCheckpoints.atlasId, ids))
      .groupBy(atlasCheckpoints.atlasId),
    db
      .select({
        atlasId: atlasTopics.atlasId,
        count: sql<number>`count(*)::int`,
      })
      .from(atlasTopics)
      .where(inArray(atlasTopics.atlasId, ids))
      .groupBy(atlasTopics.atlasId),
  ]);

  const fileCounts = new Map(fileCountRows.map((row) => [row.atlasId, row.count]));
  const checkpointCounts = new Map(
    checkpointCountRows.map((row) => [row.atlasId, row.count]),
  );
  const topicCounts = new Map(topicCountRows.map((row) => [row.atlasId, row.count]));

  let progressByAtlas = new Map<string, AtlasProgressSummary>();
  if (userId) {
    const [fileRows, checkpointRows] = await Promise.all([
      db
        .select({ atlasId: userAtlasFileProgress.atlasId })
        .from(userAtlasFileProgress)
        .where(
          and(
            eq(userAtlasFileProgress.userId, userId),
            inArray(userAtlasFileProgress.atlasId, ids),
          ),
        ),
      db
        .select({
          atlasId: userAtlasCheckpointProgress.atlasId,
          correct: userAtlasCheckpointProgress.correct,
        })
        .from(userAtlasCheckpointProgress)
        .where(
          and(
            eq(userAtlasCheckpointProgress.userId, userId),
            inArray(userAtlasCheckpointProgress.atlasId, ids),
          ),
        ),
    ]);

    const checkedByAtlas = new Map<string, number>();
    for (const row of fileRows) {
      checkedByAtlas.set(row.atlasId, (checkedByAtlas.get(row.atlasId) ?? 0) + 1);
    }
    const answersByAtlas = new Map<string, Array<{ correct: boolean }>>();
    for (const row of checkpointRows) {
      const list = answersByAtlas.get(row.atlasId) ?? [];
      list.push({ correct: row.correct });
      answersByAtlas.set(row.atlasId, list);
    }

    progressByAtlas = new Map(
      rows.map((row) => [
        row.id,
        progressFromCounts(
          {
            files: fileCounts.get(row.id) ?? 0,
            checkpoints: checkpointCounts.get(row.id) ?? 0,
          },
          checkedByAtlas.get(row.id) ?? 0,
          answersByAtlas.get(row.id) ?? [],
        ),
      ]),
    );
  }

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    difficulty: row.difficulty,
    estimatedMinutes: row.estimatedMinutes,
    featured: row.featured,
    flagship: row.flagship,
    sortOrder: row.sortOrder,
    updatedAt: row.updatedAt,
    resource: row.resource,
    fileCount: fileCounts.get(row.id) ?? 0,
    checkpointCount: checkpointCounts.get(row.id) ?? 0,
    topicCount: topicCounts.get(row.id) ?? 0,
    progress: userId ? (progressByAtlas.get(row.id) ?? null) : null,
  }));
}

export async function getAtlasBySlug(
  slug: string,
  userId?: string | null,
): Promise<AtlasDetail | null> {
  const db = getDb();
  const [row] = await db
    .select({
      atlas: {
        id: atlas.id,
        slug: atlas.slug,
        title: atlas.title,
        excerpt: atlas.excerpt,
        architectureMarkdown: atlas.architectureMarkdown,
        difficulty: atlas.difficulty,
        estimatedMinutes: atlas.estimatedMinutes,
        featured: atlas.featured,
        flagship: atlas.flagship,
        sortOrder: atlas.sortOrder,
        updatedAt: atlas.updatedAt,
        missionTitle: atlas.missionTitle,
        missionBrief: atlas.missionBrief,
        missionSteps: atlas.missionSteps,
        missionDeliverable: atlas.missionDeliverable,
      },
      resource: atlasResourceSelect,
    })
    .from(atlas)
    .innerJoin(resources, eq(atlas.resourceId, resources.id))
    .where(and(eq(atlas.slug, slug), eq(atlas.published, true)))
    .limit(1);

  if (!row) return null;

  const atlasId = row.atlas.id;
  const [fileRows, checkpointRows, topicRows, fileProgressRows, checkpointProgressRows] =
    await Promise.all([
      db
        .select()
        .from(atlasFiles)
        .where(eq(atlasFiles.atlasId, atlasId))
        .orderBy(asc(atlasFiles.sortOrder), asc(atlasFiles.path)),
      db
        .select()
        .from(atlasCheckpoints)
        .where(eq(atlasCheckpoints.atlasId, atlasId))
        .orderBy(asc(atlasCheckpoints.sortOrder)),
      db
        .select({
          id: topics.id,
          slug: topics.slug,
          title: topics.title,
          roadmapTitle: roadmaps.title,
          roadmapSlug: roadmaps.slug,
        })
        .from(atlasTopics)
        .innerJoin(topics, eq(atlasTopics.topicId, topics.id))
        .innerJoin(roadmapModules, eq(topics.moduleId, roadmapModules.id))
        .innerJoin(roadmaps, eq(roadmapModules.roadmapId, roadmaps.id))
        .where(eq(atlasTopics.atlasId, atlasId))
        .orderBy(asc(atlasTopics.sortOrder), asc(topics.sortOrder)),
      userId
        ? db
            .select({ fileId: userAtlasFileProgress.fileId })
            .from(userAtlasFileProgress)
            .where(
              and(
                eq(userAtlasFileProgress.userId, userId),
                eq(userAtlasFileProgress.atlasId, atlasId),
              ),
            )
        : Promise.resolve([]),
      userId
        ? db
            .select({
              checkpointId: userAtlasCheckpointProgress.checkpointId,
              selectedIndex: userAtlasCheckpointProgress.selectedIndex,
              correct: userAtlasCheckpointProgress.correct,
            })
            .from(userAtlasCheckpointProgress)
            .where(
              and(
                eq(userAtlasCheckpointProgress.userId, userId),
                eq(userAtlasCheckpointProgress.atlasId, atlasId),
              ),
            )
        : Promise.resolve([]),
    ]);

  const checkedFileIds = new Set(fileProgressRows.map((entry) => entry.fileId));
  const checkpointAnswers = new Map(
    checkpointProgressRows.map((entry) => [entry.checkpointId, entry]),
  );

  const files: AtlasFileItem[] = fileRows.map((file) => ({
    id: file.id,
    path: file.path,
    title: file.title,
    summary: file.summary,
    sortOrder: file.sortOrder,
    checked: checkedFileIds.has(file.id),
    githubUrl: githubFileUrl(row.resource.url, file.path),
  }));

  const checkpoints: AtlasCheckpointItem[] = checkpointRows.map((checkpoint) => {
    const answer = checkpointAnswers.get(checkpoint.id);
    return {
      id: checkpoint.id,
      prompt: checkpoint.prompt,
      options: parseStringArray(checkpoint.options),
      correctIndex: checkpoint.correctIndex,
      explanation: checkpoint.explanation,
      sortOrder: checkpoint.sortOrder,
      selectedIndex: answer?.selectedIndex ?? null,
      correct: answer ? answer.correct : null,
    };
  });

  const answered = checkpoints.filter((checkpoint) => checkpoint.selectedIndex !== null);
  const progress = buildProgress({
    checkedFiles: files.filter((file) => file.checked).length,
    totalFiles: files.length,
    correctCheckpoints: checkpoints.filter((checkpoint) => checkpoint.correct === true).length,
    answeredCheckpoints: answered.length,
    totalCheckpoints: checkpoints.length,
  });

  return {
    atlas: {
      id: row.atlas.id,
      slug: row.atlas.slug,
      title: row.atlas.title,
      excerpt: row.atlas.excerpt,
      architectureMarkdown: row.atlas.architectureMarkdown,
      difficulty: row.atlas.difficulty,
      estimatedMinutes: row.atlas.estimatedMinutes,
      featured: row.atlas.featured,
      flagship: row.atlas.flagship,
      sortOrder: row.atlas.sortOrder,
      updatedAt: row.atlas.updatedAt,
    },
    resource: row.resource,
    files,
    checkpoints,
    topics: topicRows,
    mission: {
      title: row.atlas.missionTitle,
      brief: row.atlas.missionBrief,
      steps: parseStringArray(row.atlas.missionSteps),
      deliverable: row.atlas.missionDeliverable,
    },
    progress,
  };
}

export async function getAtlasSummaryByResourceId(resourceId: string) {
  const db = getDb();
  const [row] = await db
    .select({
      id: atlas.id,
      slug: atlas.slug,
      title: atlas.title,
      excerpt: atlas.excerpt,
      difficulty: atlas.difficulty,
      estimatedMinutes: atlas.estimatedMinutes,
      flagship: atlas.flagship,
    })
    .from(atlas)
    .where(and(eq(atlas.resourceId, resourceId), eq(atlas.published, true)))
    .orderBy(desc(atlas.flagship), asc(atlas.sortOrder))
    .limit(1);
  return row ?? null;
}

export type AtlasProgressCounts = {
  totalFiles: number;
  totalCheckpoints: number;
  checkedFiles: number;
  answeredCheckpoints: number;
  correctCheckpoints: number;
};

async function recomputeAtlasProgress(
  userId: string,
  atlasId: string,
): Promise<AtlasProgressSummary> {
  const db = getDb();
  const [fileTotalRows, checkpointTotalRows, checkedRows, answeredRows] =
    await Promise.all([
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(atlasFiles)
        .where(eq(atlasFiles.atlasId, atlasId)),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(atlasCheckpoints)
        .where(eq(atlasCheckpoints.atlasId, atlasId)),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(userAtlasFileProgress)
        .where(
          and(
            eq(userAtlasFileProgress.userId, userId),
            eq(userAtlasFileProgress.atlasId, atlasId),
          ),
        ),
      db
        .select({
          checkpointId: userAtlasCheckpointProgress.checkpointId,
          correct: userAtlasCheckpointProgress.correct,
        })
        .from(userAtlasCheckpointProgress)
        .where(
          and(
            eq(userAtlasCheckpointProgress.userId, userId),
            eq(userAtlasCheckpointProgress.atlasId, atlasId),
          ),
        ),
    ]);

  const totalFiles = fileTotalRows[0]?.count ?? 0;
  const totalCheckpoints = checkpointTotalRows[0]?.count ?? 0;
  const checkedFiles = checkedRows[0]?.count ?? 0;
  const answeredCheckpoints = answeredRows.length;
  const correctCheckpoints = answeredRows.filter((row) => row.correct).length;
  const progress = buildProgress({
    checkedFiles,
    totalFiles,
    correctCheckpoints,
    answeredCheckpoints,
    totalCheckpoints,
  });

  if (!progress.started) {
    await db
      .delete(userAtlasProgress)
      .where(
        and(
          eq(userAtlasProgress.userId, userId),
          eq(userAtlasProgress.atlasId, atlasId),
        ),
      );
    return progress;
  }

  const [existing] = await db
    .select({ completedAt: userAtlasProgress.completedAt })
    .from(userAtlasProgress)
    .where(
      and(
        eq(userAtlasProgress.userId, userId),
        eq(userAtlasProgress.atlasId, atlasId),
      ),
    )
    .limit(1);

  const now = new Date();
  const completedAt = progress.completed
    ? (existing?.completedAt ?? now)
    : null;
  await db
    .insert(userAtlasProgress)
    .values({
      id: crypto.randomUUID(),
      userId,
      atlasId,
      startedAt: now,
      completedAt,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [userAtlasProgress.userId, userAtlasProgress.atlasId],
      set: { completedAt, updatedAt: now },
    });

  return progress;
}

export async function toggleAtlasFile(
  userId: string,
  fileId: string,
  checked: boolean,
) {
  const db = getDb();
  const [file] = await db
    .select({
      id: atlasFiles.id,
      atlasId: atlasFiles.atlasId,
      atlasSlug: atlas.slug,
    })
    .from(atlasFiles)
    .innerJoin(atlas, eq(atlasFiles.atlasId, atlas.id))
    .where(eq(atlasFiles.id, fileId))
    .limit(1);
  if (!file) throw new Error("Atlas file not found");

  if (checked) {
    const now = new Date();
    await db
      .insert(userAtlasFileProgress)
      .values({
        id: crypto.randomUUID(),
        userId,
        atlasId: file.atlasId,
        fileId,
        checkedAt: now,
      })
      .onConflictDoUpdate({
        target: [userAtlasFileProgress.userId, userAtlasFileProgress.fileId],
        set: { checkedAt: now },
      });
  } else {
    await db
      .delete(userAtlasFileProgress)
      .where(
        and(
          eq(userAtlasFileProgress.userId, userId),
          eq(userAtlasFileProgress.fileId, fileId),
        ),
      );
  }

  const progress = await recomputeAtlasProgress(userId, file.atlasId);
  return { atlasSlug: file.atlasSlug, progress };
}

export async function submitAtlasCheckpoint(
  userId: string,
  checkpointId: string,
  selectedIndex: number,
) {
  const db = getDb();
  const [checkpoint] = await db
    .select({
      id: atlasCheckpoints.id,
      atlasId: atlasCheckpoints.atlasId,
      options: atlasCheckpoints.options,
      correctIndex: atlasCheckpoints.correctIndex,
      explanation: atlasCheckpoints.explanation,
      atlasSlug: atlas.slug,
    })
    .from(atlasCheckpoints)
    .innerJoin(atlas, eq(atlasCheckpoints.atlasId, atlas.id))
    .where(eq(atlasCheckpoints.id, checkpointId))
    .limit(1);
  if (!checkpoint) throw new Error("Atlas checkpoint not found");

  const options = parseStringArray(checkpoint.options);
  if (
    !Number.isInteger(selectedIndex) ||
    selectedIndex < 0 ||
    selectedIndex >= options.length
  ) {
    throw new Error("Invalid checkpoint answer");
  }

  const correct = selectedIndex === checkpoint.correctIndex;
  const now = new Date();
  await db
    .insert(userAtlasCheckpointProgress)
    .values({
      id: crypto.randomUUID(),
      userId,
      atlasId: checkpoint.atlasId,
      checkpointId,
      selectedIndex,
      correct,
      answeredAt: now,
    })
    .onConflictDoUpdate({
      target: [
        userAtlasCheckpointProgress.userId,
        userAtlasCheckpointProgress.checkpointId,
      ],
      set: { selectedIndex, correct, answeredAt: now },
    });

  const progress = await recomputeAtlasProgress(userId, checkpoint.atlasId);
  return {
    atlasSlug: checkpoint.atlasSlug,
    correct,
    explanation: checkpoint.explanation,
    progress,
  };
}

export async function getAtlasCompletionCount() {
  const db = getDb();
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(userAtlasProgress)
    .where(sql`${userAtlasProgress.completedAt} is not null`);
  return row?.count ?? 0;
}

export { emptyProgress };
