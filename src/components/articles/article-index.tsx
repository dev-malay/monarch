import Link from "next/link";
import { FileText } from "lucide-react";
import { ArticleCard } from "@/components/articles/article-card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import type { ArticleKind } from "@/services/content";
import { listArticles } from "@/services/content";

export async function ArticleIndex({
  kind,
  eyebrow,
  title,
  description,
  basePath,
  searchParams,
}: {
  kind: ArticleKind;
  eyebrow: string;
  title: string;
  description: string;
  basePath: string;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const q = (Array.isArray(searchParams.q) ? searchParams.q[0] : searchParams.q)?.slice(0, 120) ?? "";
  const page = Math.max(
    1,
    Number((Array.isArray(searchParams.page) ? searchParams.page[0] : searchParams.page) ?? 1) ||
      1,
  );
  const result = await listArticles({ kind, q: q || undefined, page, perPage: 9 });

  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      <div className="shell-wide py-8 md:py-10">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <form action={basePath} className="flex w-full max-w-sm gap-2">
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search this section"
              className="input"
              aria-label="Search articles"
            />
            <button type="submit" className="btn">
              Search
            </button>
          </form>
          <p className="text-[12px] text-muted">
            {result.total} {result.total === 1 ? "piece" : "pieces"}
            {q ? ` matching “${q}”` : ""}
          </p>
        </div>
        {result.items.length > 0 ? (
          <>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {result.items.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
            <Pagination
              basePath={basePath}
              page={result.page}
              totalPages={result.totalPages}
              params={{ q: q || undefined }}
            />
          </>
        ) : (
          <EmptyState
            icon={<FileText size={22} />}
            title="Nothing published here yet"
            description={
              q
                ? "No pieces match that search. Try a broader term."
                : "This section is being prepared. The field notes published so far are in the blog."
            }
            action={
              <Link href={q ? basePath : "/blog"} className="btn">
                {q ? "Clear search" : "Read field notes"}
              </Link>
            }
          />
        )}
      </div>
    </>
  );
}
