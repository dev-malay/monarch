import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { AdminHeader, AdminNotice } from "@/components/admin/admin-header";
import { ResourceForm } from "@/components/admin/resource-form";
import { getDb } from "@/db";
import { categories, resourceTags, resources, tags } from "@/db/schema";

export const metadata: Metadata = {
  title: "Edit resource · Admin",
  robots: { index: false, follow: false },
};

type Params = { id: string };
type SearchParams = Record<string, string | string[] | undefined>;

export default async function EditResourcePage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const error = Array.isArray(query.error) ? query.error[0] : query.error;
  const db = getDb();
  const [[resource], categoryRows, tagRows] = await Promise.all([
    db.select().from(resources).where(eq(resources.id, id)).limit(1),
    db
      .select({ id: categories.id, name: categories.name })
      .from(categories)
      .orderBy(asc(categories.sortOrder)),
    db
      .select({ name: tags.name })
      .from(resourceTags)
      .innerJoin(tags, eq(resourceTags.tagId, tags.id))
      .where(eq(resourceTags.resourceId, id)),
  ]);
  if (!resource) notFound();

  return (
    <div>
      <AdminHeader
        title="Edit resource"
        description={`/${resource.slug}. Changes are visible on the public site as soon as you save.`}
      />
      <AdminNotice error={error} />
      <ResourceForm
        resource={resource}
        categories={categoryRows}
        tags={tagRows.map((tag) => tag.name).join(", ")}
      />
    </div>
  );
}
