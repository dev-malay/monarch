import type { Metadata } from "next";
import { AdminHeader, AdminNotice } from "@/components/admin/admin-header";
import { ArticleForm } from "@/components/admin/article-form";

export const metadata: Metadata = {
  title: "New article · Admin",
  robots: { index: false, follow: false },
};

type SearchParams = Record<string, string | string[] | undefined>;

export default async function NewArticlePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const error = Array.isArray(params.error) ? params.error[0] : params.error;

  return (
    <div>
      <AdminHeader
        title="New article"
        description="Write in Markdown. Keep claims verifiable and link primary sources rather than summarizing from memory."
      />
      <AdminNotice error={error} />
      <ArticleForm />
    </div>
  );
}
