import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  basePath,
  page,
  totalPages,
  params,
}: {
  basePath: string;
  page: number;
  totalPages: number;
  params: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  function href(target: number) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value) search.set(key, value);
    }
    if (target > 1) search.set("page", String(target));
    const query = search.toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const ordered = Array.from(pages)
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b);

  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-between gap-4">
      <Link
        href={href(Math.max(1, page - 1))}
        aria-disabled={page <= 1}
        className={`btn btn-sm ${page <= 1 ? "pointer-events-none opacity-40" : ""}`}
      >
        <ChevronLeft size={14} /> Previous
      </Link>
      <div className="flex items-center gap-1">
        {ordered.map((value, index) => {
          const previous = ordered[index - 1];
          return (
            <span key={value} className="flex items-center gap-1">
              {previous && value - previous > 1 ? (
                <span className="px-1 text-[12px] text-[#555]">…</span>
              ) : null}
              <Link
                href={href(value)}
                aria-current={value === page ? "page" : undefined}
                className={`grid h-8 min-w-8 place-items-center rounded-md border px-2 text-[12px] transition-colors ${
                  value === page
                    ? "border-white bg-white font-medium text-black"
                    : "border-line text-muted hover:border-[#4a4a4a] hover:text-white"
                }`}
              >
                {value}
              </Link>
            </span>
          );
        })}
      </div>
      <Link
        href={href(Math.min(totalPages, page + 1))}
        aria-disabled={page >= totalPages}
        className={`btn btn-sm ${page >= totalPages ? "pointer-events-none opacity-40" : ""}`}
      >
        Next <ChevronRight size={14} />
      </Link>
    </nav>
  );
}
