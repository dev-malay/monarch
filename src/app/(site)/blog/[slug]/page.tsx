import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Clock3 } from "lucide-react";
import { CopyLinkButton } from "@/components/actions/copy-link-button";
import { articleKindLabel, formatDate, formatReadingTime } from "@/lib/format";
import { renderMarkdown } from "@/lib/markdown";
import { getArticleBySlug } from "@/services/content";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getArticleBySlug(slug);
  return data
    ? { title: data.article.title, description: data.article.excerpt }
    : { title: "Article not found" };
}

const sectionByKind = {
  editorial: { path: "/blog", label: "Field notes" },
  comparison: { path: "/compare", label: "Comparisons" },
  student: { path: "/students", label: "Student hub" },
  guide: { path: "/blog", label: "Guides" },
} as const;

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getArticleBySlug(slug);
  if (!data) notFound();
  const article = data.article;
  const section = sectionByKind[article.kind];

  return (
    <>
      <div className="border-b border-line">
        <div className="shell-wide flex items-center gap-2 py-3 text-xs text-muted">
          <Link href={section.path} className="transition-colors hover:text-accent">
            {section.label}
          </Link>
          <span className="text-line-strong">/</span>
          <span className="truncate text-muted">{article.title}</span>
        </div>
      </div>

      <header className="border-b border-line">
        <div className="shell-wide py-10 md:py-14">
          <div className="mx-auto max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.12em] text-muted">
              <span>{articleKindLabel(article.kind)}</span>
              <span aria-hidden>·</span>
              <span>{article.category}</span>
            </div>
            <h1 className="h1 mt-4">{article.title}</h1>
            <p className="mt-5 text-base leading-relaxed text-muted">
              {article.excerpt}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4 text-xs text-muted">
              <span className="text-muted-strong">{article.author}</span>
              <span>{formatDate(article.publishedAt)}</span>
              <span className="inline-flex items-center gap-1">
                <Clock3 size={11} /> {formatReadingTime(article.readingMinutes)}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="shell-wide py-10 md:py-14">
        <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[minmax(0,720px)_200px] lg:justify-center">
          <article
            className="prose-monarch min-w-0"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(article.content) }}
          />

          <aside>
            <div className="sticky top-[84px] space-y-5">
              <div>
                <p className="eyebrow mb-2">Share</p>
                <CopyLinkButton label="Copy article link" />
              </div>
              {article.tags.length > 0 ? (
                <div>
                  <p className="eyebrow mb-2">Tags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {article.tags.map((tag) => (
                      <span key={tag} className="chip cursor-default">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
              <div className="border-t border-line pt-4">
                <Link
                  href={section.path}
                  className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-accent"
                >
                  <ArrowLeft size={12} /> Back to {section.label.toLowerCase()}
                </Link>
              </div>
              <div className="rounded-[10px] border border-line bg-card p-3.5">
                <p className="eyebrow">About</p>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  Monarch field notes are written by the editorial team. They
                  link to primary sources and avoid invented benchmarks,
                  quotes, or statistics.
                </p>
              </div>
            </div>
          </aside>
        </div>

        {data.related.length > 0 ? (
          <section className="mx-auto mt-14 max-w-5xl border-t border-line pt-8">
            <h2 className="h2 mb-4">
              More {articleKindLabel(article.kind).toLowerCase()}
            </h2>
            <div className="grid gap-3 md:grid-cols-3">
              {data.related.map((related) => (
                <Link
                  key={related.slug}
                  href={`/blog/${related.slug}`}
                  className="card group p-4"
                >
                  <p className="text-xs uppercase tracking-[0.12em] text-muted">
                    {formatDate(related.publishedAt)} · {related.readingMinutes} min
                  </p>
                  <h3 className="h3 mt-2 line-clamp-2">
                    {related.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                    {related.excerpt}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs text-muted group-hover:text-accent">
                    Read <ArrowUpRight size={11} />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
