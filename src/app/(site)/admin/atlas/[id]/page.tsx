import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { AdminHeader, AdminNotice } from "@/components/admin/admin-header";
import {
  AtlasForm,
  type AdminAtlasRecord,
} from "@/components/admin/atlas-form";
import { getDb } from "@/db";
import {
  atlasCheckpoints,
  atlasFiles,
  atlas,
  atlasTopics,
  resources,
  roadmapModules,
  roadmaps,
  topics,
} from "@/db/schema";

export const metadata: Metadata = {
  title: "Edit Atlas guide · Admin",
  robots: { index: false, follow: false },
};

type Params = { id: string };
type SearchParams = Record<string, string | string[] | undefined>;

function parseList(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is string => typeof item === "string",
      );
    }
  } catch {
    // Older rows may store newline-delimited values.
  }
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

export default async function EditAtlasPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const error = Array.isArray(query.error) ? query.error[0] : query.error;
  const db = getDb();
  const [row] = await db
    .select()
    .from(atlas)
    .where(eq(atlas.id, id))
    .limit(1);
  if (!row) notFound();

  const [fileRows, checkpointRows, topicRows, githubResources, allTopics] =
    await Promise.all([
      db
        .select()
        .from(atlasFiles)
        .where(eq(atlasFiles.atlasId, id))
        .orderBy(asc(atlasFiles.sortOrder), asc(atlasFiles.path)),
      db
        .select()
        .from(atlasCheckpoints)
        .where(eq(atlasCheckpoints.atlasId, id))
        .orderBy(asc(atlasCheckpoints.sortOrder)),
      db
        .select({ slug: topics.slug })
        .from(atlasTopics)
        .innerJoin(topics, eq(atlasTopics.topicId, topics.id))
        .where(eq(atlasTopics.atlasId, id))
        .orderBy(asc(atlasTopics.sortOrder)),
      db
        .select({
          id: resources.id,
          title: resources.title,
          owner: resources.githubOwner,
          repo: resources.githubRepo,
        })
        .from(resources)
        .where(eq(resources.type, "github"))
        .orderBy(asc(resources.title)),
      db
        .select({
          slug: topics.slug,
          title: topics.title,
          roadmapTitle: roadmaps.title,
        })
        .from(topics)
        .innerJoin(roadmapModules, eq(topics.moduleId, roadmapModules.id))
        .innerJoin(roadmaps, eq(roadmapModules.roadmapId, roadmaps.id))
        .where(eq(roadmaps.published, true))
        .orderBy(
          asc(roadmaps.sortOrder),
          asc(roadmapModules.sortOrder),
          asc(topics.sortOrder),
        ),
    ]);

  const atlasRecord: AdminAtlasRecord = {
    id: row.id,
    slug: row.slug,
    title: row.title,
    resourceId: row.resourceId,
    excerpt: row.excerpt,
    architectureMarkdown: row.architectureMarkdown,
    difficulty: row.difficulty,
    estimatedMinutes: row.estimatedMinutes,
    sortOrder: row.sortOrder,
    featured: row.featured,
    flagship: row.flagship,
    published: row.published,
    missionTitle: row.missionTitle,
    missionBrief: row.missionBrief,
    missionSteps: parseList(row.missionSteps),
    missionDeliverable: row.missionDeliverable,
    files: fileRows.map((file) => ({
      path: file.path,
      title: file.title,
      summary: file.summary,
    })),
    checkpoints: checkpointRows.map((checkpoint) => ({
      prompt: checkpoint.prompt,
      options: parseList(checkpoint.options),
      correctIndex: checkpoint.correctIndex,
      explanation: checkpoint.explanation,
    })),
    topicSlugs: topicRows.map((topic) => topic.slug),
  };

  return (
    <div>
      <AdminHeader
        title="Edit Atlas guide"
        description={`/atlas/${row.slug}. Saving rebuilds the reading path, checkpoints, and linked topics; progress on this Atlas guide resets.`}
      />
      <AdminNotice error={error} />
      <AtlasForm
        atlas={atlasRecord}
        githubResources={githubResources}
        topics={allTopics}
      />
    </div>
  );
}
