import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border-b border-line", className)}>
      <div className="shell-wide flex flex-col gap-6 py-10 md:flex-row md:items-end md:justify-between md:py-14">
        <div className="max-w-3xl">
          {eyebrow ? <p className="eyebrow mb-4">{eyebrow}</p> : null}
          <h1 className="h1">{title}</h1>
          {description ? (
            <div className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-muted">
              {description}
            </div>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}

export function SectionHeading({
  title,
  description,
  href,
  hrefLabel = "View all",
  className,
}: {
  title: string;
  description?: string;
  href?: string;
  hrefLabel?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-5 flex items-end justify-between gap-4 border-b border-line pb-3",
        className,
      )}
    >
      <div>
        <h2 className="text-[19px] font-medium tracking-[-0.02em]">{title}</h2>
        {description ? (
          <p className="mt-1 text-[13px] text-muted">{description}</p>
        ) : null}
      </div>
      {href ? (
        <Link
          href={href}
          className="shrink-0 text-[12px] text-muted transition-colors hover:text-white"
        >
          {hrefLabel} →
        </Link>
      ) : null}
    </div>
  );
}
