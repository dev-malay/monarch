import type { Metadata } from "next";
import Link from "next/link";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { ArrowUpRight, Plus, Search } from "lucide-react";
import { deleteAtlasAction } from "@/actions/admin";
import { AdminHeader, AdminNotice } from "@/components/admin/admin-header";
import { DeleteButton } from "@/components/admin/delete-button";
import { Pagination } from "@/components/ui/pagination";
import { getDb } from "@/db";
import { atlas, resources } from "@/db/schema";
import { difficultyLabel } from "@/lib/format";

export const metadata: Metadata = {
  title: "Repo Atlas · Admin",
  robots: { index: false, follow: false },
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminAtlasPage({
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
      or(
        ilike(atlas.title, `%${q}%`),
        ilike(atlas.slug, `%${q}%`),
        ilike(atlas.excerpt, `%${q}%`),
      ),
    );
  }
  if (status === "published") conditions.push(eq(atlas.published, true));
  if (status === "draft") conditions.push(eq(atlas.published, false));
  const where = conditions.length ? and(...conditions) : undefined;

  const [rows, countRows] = await Promise.all([
    db
      .select({
        id: atlas.id,
        title: atlas.title,
        slug: atlas.slug,
        difficulty: atlas.difficulty,
        published: atlas.published,
        featured: atlas.featured,
        flagship: atlas.flagship,
        sortOrder: atlas.sortOrder,
        updatedAt: atlas.updatedAt,
        repoOwner: resources.githubOwner,
        repoName: resources.githubRepo,
        resourceTitle: resources.title,
      })
      .from(atlas)
      .leftJoin(resources, eq(atlas.resourceId, resources.id))
      .where(where)
      .orderBy(desc(atlas.flagship), atlas.sortOrder, atlas.title)
      .limit(perPage)
      .offset((page - 1) * perPage),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(atlas)
      .where(where),
  ]);

  const total = countRows[0]?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return (
    <div>
      <AdminHeader
        title="Repo Atlas"
        description={`${total} guided repository tours. Each one needs five ordered files, three checkpoints, linked topics, and a build mission.`}
        actions={
          <Link href="/admin/atlas/new" className="btn btn-primary btn-sm">
            <Plus size={13} /> New Atlas guide
          </Link>
        }
      />
      <AdminNotice notice={first(params.notice)} error={first(params.error)} />

      <form method="get" className="mb-4 flex flex-wrap items-center gap-2">
        <label className="relative min-w-[220px] flex-1">
          <Search
            size={13}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search title, slug, excerpt"
            className="input h-9 pl-8"
            aria-label="Search Atlas guides"
          />
        </label>
        <select
          name="status"
          defaultValue={status}
          className="input h-9 w-auto"
          aria-label="Status"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        <button type="submit" className="btn btn-sm">
          Filter
        </button>
        {q || status !== "all" ? (
          <Link
            href="/admin/atlas"
            className="text-xs text-muted hover:text-accent"
          >
            Reset
          </Link>
        ) : null}
      </form>

      <div className="overflow-hidden rounded-[10px] border border-line">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead className="border-b border-line bg-card text-xs uppercase tracking-[0.12em] text-muted">
              <tr>
                <th className="px-3 py-2.5 font-normal">Atlas</th>
                <th className="px-3 py-2.5 font-normal">Repository</th>
                <th className="px-3 py-2.5 font-normal">Level</th>
                <th className="px-3 py-2.5 font-normal">Status</th>
                <th className="px-3 py-2.5 font-normal">Updated</th>
                <th className="px-3 py-2.5 text-right font-normal">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((row) => (
                <tr key={row.id} className="align-top hover:bg-card-hover">
                  <td className="px-3 py-3">
                    <Link href={`/admin/atlas/${row.id}`} className="group block">
                      <span className="block max-w-[340px] truncate text-sm text-white group-hover:text-muted">
                        {row.title}
                      </span>
                      <span className="mono mt-0.5 block truncate text-xs text-muted">
                        /{row.slug} · order {row.sortOrder}
                      </span>
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-xs text-muted">
                    {row.repoOwner && row.repoName
                      ? `${row.repoOwner}/${row.repoName}`
                      : (row.resourceTitle ?? "Missing resource")}
                  </td>
                  <td className="px-3 py-3 text-xs text-muted">
                    {difficultyLabel(row.difficulty)}
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 text-xs ${
                        row.published
                          ? "border-[#2c3860] bg-[#202024] text-[#a3b3ff]"
                          : "border-[#262629] text-[#a3a3ab]"
                      }`}
                    >
                      {row.published ? "Published" : "Draft"}
                    </span>
                    {row.flagship ? (
                      <span className="ml-1.5 text-xs text-[#a3b3ff]">
                        Flagship
                      </span>
                    ) : row.featured ? (
                      <span className="ml-1.5 text-xs text-muted">Featured</span>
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
                          href={`/atlas/${row.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-muted hover:text-accent"
                        >
                          View <ArrowUpRight size={11} />
                        </Link>
                      ) : null}
                      <Link
                        href={`/admin/atlas/${row.id}`}
                        className="text-white hover:text-muted"
                      >
                        Edit
                      </Link>
                      <form action={deleteAtlasAction}>
                        <input type="hidden" name="id" value={row.id} />
                        <DeleteButton />
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-sm text-muted"
                  >
                    No Atlas guides match this filter.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination
        basePath="/admin/atlas"
        page={page}
        totalPages={totalPages}
        params={{ q: q || undefined, status: status !== "all" ? status : undefined }}
      />
    </div>
  );
}
