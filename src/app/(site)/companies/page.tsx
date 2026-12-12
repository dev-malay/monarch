import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Building2, Search } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { companyCategories } from "@/config/site";
import { companyCategoryLabel, pluralize } from "@/lib/format";
import { getCompanyCountsByCategory, listCompanies } from "@/services/content";

export const metadata: Metadata = {
  title: "AI companies",
  description:
    "A field map of foundation labs, infrastructure providers, developer tools, agent platforms, applications, and research organizations.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const raw = await searchParams;
  const q = first(raw.q)?.slice(0, 120) ?? "";
  const category = first(raw.category) ?? "";
  const validCategories = new Set(companyCategories.map((item) => item.value));
  const activeCategory = validCategories.has(category as never) ? category : "";

  const [companies, counts] = await Promise.all([
    listCompanies({ category: activeCategory || undefined, q: q || undefined }),
    getCompanyCountsByCategory(),
  ]);
  const countByCategory = new Map(
    counts.map((item) => [item.category, item.count]),
  );

  function categoryHref(slug: string | null) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (slug) params.set("category", slug);
    const query = params.toString();
    return query ? `/companies?${query}` : "/companies";
  }

  return (
    <>
      <PageHeader
        eyebrow="Field map"
        title="The companies building the AI stack."
        description="A curated map of the labs, infrastructure vendors, developer tools, agent platforms, applications, and research organizations that shape how AI systems get built. Descriptions focus on what each company actually does."
      />
      <div className="shell-wide py-8 md:py-10">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <form action="/companies" className="flex w-full max-w-md gap-2">
            <label className="relative flex-1">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Search companies, industries, focus"
                className="input pl-8"
                aria-label="Search companies"
              />
            </label>
            <button type="submit" className="btn">
              Search
            </button>
          </form>
          <p className="text-[12px] text-muted">
            {companies.length} {pluralize(companies.length, "company", "companies")}
          </p>
        </div>

        <div className="mb-7 flex flex-wrap gap-1.5">
          <Link
            href={categoryHref(null)}
            className={`chip ${!activeCategory ? "chip-active" : ""}`}
          >
            All
          </Link>
          {companyCategories.map((item) => (
            <Link
              key={item.value}
              href={categoryHref(item.value)}
              className={`chip ${activeCategory === item.value ? "chip-active" : ""}`}
            >
              {item.label}
              <span className="text-[10px] opacity-60">
                {countByCategory.get(item.value) ?? 0}
              </span>
            </Link>
          ))}
        </div>

        {companies.length > 0 ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {companies.map((company) => (
              <article
                key={company.id}
                className="card group flex h-full flex-col p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    {company.logoUrl ? (
                      <Image
                        src={company.logoUrl}
                        alt=""
                        width={28}
                        height={28}
                        unoptimized
                        className="h-7 w-7 rounded object-contain opacity-85 grayscale transition group-hover:grayscale-0"
                      />
                    ) : (
                      <span className="grid h-7 w-7 place-items-center rounded bg-[#161616] text-[10px]">
                        {company.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0">
                      <h2 className="truncate text-[15px] font-medium">{company.name}</h2>
                      <p className="truncate text-[10.5px] uppercase tracking-[0.1em] text-[#666]">
                        {companyCategoryLabel(company.category)}
                      </p>
                    </div>
                  </div>
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${company.name}`}
                    className="grid h-7 w-7 shrink-0 place-items-center rounded border border-line text-[#666] transition-colors hover:border-[#555] hover:text-white"
                  >
                    <ArrowUpRight size={13} />
                  </a>
                </div>
                <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
                  {company.description}
                </p>
                {company.notes ? (
                  <p className="mt-3 border-l border-[#333] pl-3 text-[11.5px] leading-relaxed text-[#999]">
                    {company.notes}
                  </p>
                ) : null}
                <div className="mt-auto flex items-center justify-between border-t border-line pt-3 text-[10.5px] text-[#666]">
                  <span>{company.industry}</span>
                  <span className="truncate">{new URL(company.website).hostname.replace(/^www\./, "")}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Building2 size={22} />}
            title="No companies match"
            description="Try a different category or a shorter search."
            action={
              <Link href="/companies" className="btn">
                Clear filters
              </Link>
            }
          />
        )}
      </div>
    </>
  );
}
