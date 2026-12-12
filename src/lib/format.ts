const numberFormatter = new Intl.NumberFormat("en", { maximumFractionDigits: 0 });
const compactFormatter = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatNumber(value: number) {
  return numberFormatter.format(value);
}

export function compactNumber(value: number) {
  return compactFormatter.format(value);
}

export function formatMinutes(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}

export function formatReadingTime(minutes: number) {
  return `${minutes} min read`;
}

export function initials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "M";
  const second = parts.length > 1 ? parts[parts.length - 1]?.[0] : parts[0]?.[1];
  return `${first}${second ?? ""}`.toUpperCase();
}

export function domainFromUrl(value: string) {
  try {
    return new URL(value).hostname.replace(/^www\./, "");
  } catch {
    return value;
  }
}

export function pluralize(count: number, singular: string, plural?: string) {
  return count === 1 ? singular : (plural ?? `${singular}s`);
}

const typeLabels: Record<string, string> = {
  documentation: "Documentation",
  article: "Article",
  research_paper: "Research paper",
  github: "Repository",
  youtube: "Video",
  course: "Course",
  tutorial: "Tutorial",
  tool: "Tool",
  open_source: "Open source",
};

export function typeLabel(type: string) {
  return typeLabels[type] ?? type;
}

const difficultyLabels: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export function difficultyLabel(value: string) {
  return difficultyLabels[value] ?? value;
}

const stageLabels: Record<string, string> = {
  foundations: "Foundations",
  core: "Core concepts",
  intermediate: "Intermediate",
  advanced: "Advanced",
  production: "Production",
};

export function stageLabel(value: string) {
  return stageLabels[value] ?? value;
}

const companyCategoryLabels: Record<string, string> = {
  foundation_models: "Foundation models",
  infrastructure: "AI infrastructure",
  developer_tools: "Developer tools",
  agent_platforms: "Agent platforms",
  applications: "AI applications",
  research: "Research",
};

export function companyCategoryLabel(value: string) {
  return companyCategoryLabels[value] ?? value;
}

const articleKindLabels: Record<string, string> = {
  editorial: "Field note",
  comparison: "Comparison",
  student: "Student guide",
  guide: "Guide",
};

export function articleKindLabel(value: string) {
  return articleKindLabels[value] ?? value;
}

export function languageLabel(value: string) {
  if (value === "hi") return "Hindi";
  return "English";
}

export function relativeTime(date: Date | string, now = new Date()) {
  const value = typeof date === "string" ? new Date(date) : date;
  const diff = value.getTime() - now.getTime();
  const abs = Math.abs(diff);
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["year", 1000 * 60 * 60 * 24 * 365],
    ["month", 1000 * 60 * 60 * 24 * 30],
    ["week", 1000 * 60 * 60 * 24 * 7],
    ["day", 1000 * 60 * 60 * 24],
    ["hour", 1000 * 60 * 60],
    ["minute", 1000 * 60],
  ];
  for (const [unit, ms] of units) {
    if (abs >= ms) return formatter.format(Math.round(diff / ms), unit);
  }
  return "just now";
}

export function truncate(value: string, max = 140) {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}
