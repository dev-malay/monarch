import type { Metadata } from "next";
import { asc, desc, eq } from "drizzle-orm";
import { AdminHeader, AdminNotice } from "@/components/admin/admin-header";
import { AtlasForm } from "@/components/admin/atlas-form";
import { getDb } from "@/db";
import { resources, roadmapModules, roadmaps, topics } from "@/db/schema";

export const metadata: Metadata = {
  title: "New Atlas guide · Admin",
  robots: { index: false, follow: false },
};

type SearchParams = Record<string, string | string[] | undefined>;

export default async function NewAtlasPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const error = Array.isArray(params.error) ? params.error[0] : params.error;
  const db = getDb();
  const [githubResources, topicRows] = await Promise.all([
    db
      .select({
        id: resources.id,
        title: resources.title,
        owner: resources.githubOwner,
        repo: resources.githubRepo,
      })
      .from(resources)
      .where(eq(resources.type, "github"))
      .orderBy(desc(resources.featured), asc(resources.title)),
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

  return (
    <div>
      <AdminHeader
        title="New Atlas guide"
        description="Build a guided tour through a GitHub repository: plain-English architecture, five files in order, three checkpoints, linked Monarch topics, and a small build mission."
      />
      <AdminNotice error={error} />
      <AtlasForm githubResources={githubResources} topics={topicRows} />
    </div>
  );
}
