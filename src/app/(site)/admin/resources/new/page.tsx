import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { AdminHeader, AdminNotice } from "@/components/admin/admin-header";
import { ResourceForm } from "@/components/admin/resource-form";
import { getDb } from "@/db";
import { categories } from "@/db/schema";

export const metadata: Metadata = {
  title: "New resource · Admin",
  robots: { index: false, follow: false },
};

type SearchParams = Record<string, string | string[] | undefined>;

export default async function NewResourcePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const error = Array.isArray(params.error) ? params.error[0] : params.error;
  const categoryRows = await getDb()
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(asc(categories.sortOrder));

  return (
    <div>
      <AdminHeader
        title="New resource"
        description="Add a verified source to the public library. Save as a draft until the URL and description have been checked."
      />
      <AdminNotice error={error} />
      <ResourceForm categories={categoryRows} />
    </div>
  );
}
