import Image from "next/image";
import {
  BookOpen,
  Boxes,
  Code2,
  FileText,
  FlaskConical,
  GraduationCap,
  Play,
  ScrollText,
  Terminal,
  Wrench,
} from "lucide-react";
import { typeLabel } from "@/lib/format";
import { youtubeThumbnail } from "@/lib/utils";

const iconByType = {
  documentation: BookOpen,
  article: FileText,
  research_paper: FlaskConical,
  github: Code2,
  youtube: Play,
  course: GraduationCap,
  tutorial: ScrollText,
  tool: Wrench,
  open_source: Boxes,
} as const;

function hash(value: string) {
  let result = 0;
  for (let index = 0; index < value.length; index += 1) {
    result = (result * 31 + value.charCodeAt(index)) % 997;
  }
  return result;
}

export function ResourceCover({
  type,
  title,
  source,
  url,
  slug,
  categoryName,
  githubOwner,
  githubRepo,
  githubStars,
  githubLanguage,
  priority = false,
}: {
  type: string;
  title: string;
  source: string | null;
  url: string;
  slug: string;
  categoryName?: string | null;
  githubOwner?: string | null;
  githubRepo?: string | null;
  githubStars?: number | null;
  githubLanguage?: string | null;
  priority?: boolean;
}) {
  const Icon = iconByType[type as keyof typeof iconByType] ?? Terminal;
  const seed = hash(slug);
  const thumbnail = type === "youtube" ? youtubeThumbnail(url) : null;

  if (thumbnail) {
    return (
      <div className="relative aspect-video overflow-hidden border-b border-line bg-[#0b0b0b]">
        <Image
          src={thumbnail}
          alt=""
          fill
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1200px) 33vw, 280px"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />
        <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded bg-black/80 px-1.5 py-1 text-[10px] uppercase tracking-[0.12em] text-white backdrop-blur">
          <Play size={11} /> Video
        </span>
      </div>
    );
  }

  return (
    <div className="relative aspect-video overflow-hidden border-b border-line bg-[#070707]">
      <div className="cover-grid absolute inset-0 opacity-70" />
      <div
        className="absolute -right-7 -top-9 h-36 w-36 rounded-full border border-white/[0.055]"
        style={{ transform: `translate(${seed % 21}px, ${seed % 13}px)` }}
      />
      <div
        className="absolute -bottom-12 -left-10 h-40 w-40 rounded-full border border-white/[0.04]"
        aria-hidden
      />
      <div className="absolute inset-0 flex flex-col justify-between p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.13em] text-[#777]">
            <Icon size={12} /> {typeLabel(type)}
          </span>
          {type === "github" && githubOwner ? (
            <span className="mono text-[10px] text-[#666]">
              {githubStars != null ? `★ ${githubStars.toLocaleString("en")}` : "GitHub"}
            </span>
          ) : categoryName ? (
            <span className="text-[10px] text-[#5f5f5f]">{categoryName}</span>
          ) : null}
        </div>
        <div>
          {type === "github" && githubOwner ? (
            <p className="mono truncate text-[12px] text-[#b7b7b7]">
              {githubOwner}/{githubRepo}
            </p>
          ) : (
            <p className="text-[12px] text-[#8d8d8d]">{source ?? "Monarch selection"}</p>
          )}
          <p className="mt-1 line-clamp-2 max-w-[92%] text-[13px] leading-snug text-[#d8d8d8]">
            {title}
          </p>
        </div>
        <div className="flex items-center justify-between text-[9.5px] uppercase tracking-[0.12em] text-[#4e4e4e]">
          <span>{githubLanguage ?? categoryName ?? "Field guide"}</span>
          <span className="mono">{String(seed).padStart(3, "0")}</span>
        </div>
      </div>
    </div>
  );
}
