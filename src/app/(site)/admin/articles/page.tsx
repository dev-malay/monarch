import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { ArrowUpRight, Plus, Search } from "lucide-react";
import { deleteArticleAction } from "@/actions/admin";
import { AdminHeader, AdminNotice } from "@/components/admin/admin-header";
import { DeleteButton } from "@/components/admin/delete-button";
import { Pagination } from "@/components/ui/pagination";
import { getDb } from "@/db";
import { articles } from "@/db/schema";
import { articleKindLabel } from "@/lib/format";

export const metadata: Metadata = {
  title: "Field notes · Admin",
  robots: { index: false, follow: false },
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminArticlesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = first(params.q)?.trim().slice(0, 120) ?? "";
  const status = first(params.status) ?? "all";
  const page = Math.max(1, Number(first(params.page) ?? 1) || 1);
  const perPage = 20;
  const db = getDb();

  const conditions = [];
  if (q) {
    conditions.push(
      or(ilike(articles.title, `%${q}%`), ilike(articles.category, `%${q}%`)),
    );
  }
  if (status === "published") conditions.push(eq(articles.published, true));
  if (status === "draft") conditions.push(eq(articles.published, false));
  const where = conditions.length ? and(...conditions) : undefined;

  const [rows, countRows] = await Promise.all([
    db
      .select({
        id: articles.id,
        title: articles.title,
        slug: articles.slug,
        kind: articles.kind,
        category: articles.category,
        published: articles.published,
        featured: articles.featured,
        updatedAt: articles.updatedAt,
      })
      .from(articles)
      .where(where)
      .orderBy(desc(articles.updatedAt))
      .limit(perPage)
      .offset((page - 1) * perPage),
    db.select({ count: sql<number>`count(*)::int` }).from(articles).where(where),
  ]);

  const total = countRows[0]?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return (
    <div>
      <AdminHeader
        title="Field notes"
        description={`${total} published and draft articles. These power /blog, /compare, and /students.`}
        actions={
          <Link href="/admin/articles/new" className="btn btn-primary btn-sm">
            <Plus size={13} /> New article
          </Link>
        }
      />
      <AdminNotice notice={first(params.notice)} error={first(params.error)} />

      <form method="get" className="mb-4 flex flex-wrap items-center gap-2">
        <label className="relative min-w-[220px] flex-1">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search title or category"
            className="input h-9 pl-8"
            aria-label="Search articles"
          />
        </label>
        <select name="status" defaultValue={status} className="input h-9 w-auto" aria-label="Status">
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <button type="submit" className="btn btn-sm">
          Filter
        </button>
        {q || status !== "all" ? (
          <Link href="/admin/articles" className="text-xs text-muted hover:text-accent">
            Reset
          </Link>
        ) : null}
      </form>

      <div className="overflow-hidden rounded-[10px] border border-line">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead className="border-b border-line bg-card text-xs uppercase tracking-[0.12em] text-muted">
              <tr>
                <th className="px-3 py-2.5 font-normal">Article</th>
                <th className="px-3 py-2.5 font-normal">Kind</th>
                <th className="px-3 py-2.5 font-normal">Status</th>
                <th className="px-3 py-2.5 font-normal">Updated</th>
                <th className="px-3 py-2.5 text-right font-normal">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => (
                <tr key={row.id} className="align-top hover:bg-card-hover">
                  <td className="px-3 py-3">
                    <Link href={`/admin/articles/${row.id}`} className="group block">
                      <span className="block max-w-[380px] truncate text-sm text-white group-hover:text-muted">
                        {row.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">
                        {row.category} · /{row.slug}
                      </span>
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-xs text-muted">
                    {articleKindLabel(row.kind)}
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex rounded border px-1.5 py-0.5 text-xs ${
                        row.published
                          ? "border-[#2c3860] bg-[#202024] text-[#a3b3ff]"
                          : "border-[#262629] text-[#a3a3ab]"
                      }`}
                    >
                      {row.published ? "Published" : "Draft"}
                    </span>
                    {row.featured ? (
                      <span className="ml-1 text-xs text-muted">Featured</span>
                    ) : null}
                  </td>
                  <td className="px-3 py-3 text-xs text-muted">
                    {row.updatedAt.toLocaleDateString("en", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center justify-end gap-3 text-xs">
                      {row.published ? (
                        <Link
                          href={`/blog/${row.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-muted hover:text-accent"
                        >
                          View <ArrowUpRight size={11} />
                        </Link>
                      ) : null}
                      <Link href={`/admin/articles/${row.id}`} className="text-white hover:text-muted">
                        Edit
                      </Link>
                      <form action={deleteArticleAction}>
                        <input type="hidden" name="id" value={row.id} />
                        <DeleteButton />
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-sm text-muted">
                    No articles match this filter.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination
        basePath="/admin/articles"
        page={page}
        totalPages={totalPages}
        params={{ q: q || undefined, status: status !== "all" ? status : undefined }}
      />
    </div>
  );
}
