import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ArticleSummary } from "@/services/content";
import { articleKindLabel, formatReadingTime } from "@/lib/format";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function ArticleCard({
  article,
  featured = false,
}: {
  article: ArticleSummary;
  featured?: boolean;
}) {
  return (
    <article
      className={cn(
        "card group relative flex h-full flex-col overflow-hidden",
        featured && "md:flex-row",
      )}
    >
      <Link
        href={`/blog/${article.slug}`}
        className={cn(
          "relative block overflow-hidden border-b border-line bg-[#080808]",
          featured ? "md:w-[46%] md:border-b-0 md:border-r" : "",
        )}
      >
        <div className={cn("cover-grid relative", featured ? "h-full min-h-[210px]" : "aspect-[16/9]")}>
          <div className="absolute inset-0 flex flex-col justify-between p-4">
            <span className="eyebrow">{articleKindLabel(article.kind)}</span>
            <span className="text-[42px] font-medium leading-none tracking-[-0.05em] text-white/[0.08]">
              {article.category.slice(0, 2).toUpperCase()}
            </span>
            <span className="text-[10px] uppercase tracking-[0.14em] text-[#5f5f5f]">
              {article.category}
            </span>
          </div>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.1em] text-[#6f6f6f]">
          <span>{formatDate(article.publishedAt)}</span>
          <span aria-hidden>·</span>
          <span>{formatReadingTime(article.readingMinutes)}</span>
        </div>
        <Link href={`/blog/${article.slug}`} className="mt-2.5 block">
          <h3
            className={cn(
              "font-medium leading-[1.18] tracking-[-0.02em] transition-colors group-hover:text-[#e7e7e7]",
              featured ? "text-[24px]" : "text-[18px]",
            )}
          >
            {article.title}
          </h3>
        </Link>
        <p
          className={cn(
            "mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted",
            featured && "line-clamp-3",
          )}
        >
          {article.excerpt}
        </p>
        <div className="mt-auto flex items-center justify-between pt-5 text-[11px] text-[#6d6d6d]">
          <span>{article.author}</span>
          <Link
            href={`/blog/${article.slug}`}
            aria-label={`Read ${article.title}`}
            className="grid h-7 w-7 place-items-center rounded border border-line transition-colors hover:border-[#4a4a4a] hover:text-white"
          >
            <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
}
