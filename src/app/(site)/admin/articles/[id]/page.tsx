import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { AdminHeader, AdminNotice } from "@/components/admin/admin-header";
import { ArticleForm } from "@/components/admin/article-form";
import { getDb } from "@/db";
import { articles } from "@/db/schema";

export const metadata: Metadata = {
  title: "Edit article · Admin",
  robots: { index: false, follow: false },
};

type Params = { id: string };
type SearchParams = Record<string, string | string[] | undefined>;

export default async function EditArticlePage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const error = Array.isArray(query.error) ? query.error[0] : query.error;
  const [article] = await getDb().select().from(articles).where(eq(articles.id, id)).limit(1);
  if (!article) notFound();

  return (
    <div>
      <AdminHeader
        title="Edit article"
        description={`/${article.slug} · ${article.author}`}
      />
      <AdminNotice error={error} />
      <ArticleForm article={article} />
    </div>
  );
}
