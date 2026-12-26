export type SeedDifficulty = "beginner" | "intermediate" | "advanced";
export type SeedStage =
  | "foundations"
  | "core"
  | "intermediate"
  | "advanced"
  | "production";
export type SeedArticleKind = "editorial" | "comparison" | "guide";

export type SeedTopic = {
  /** Globally unique slug, prefixed with the roadmap family. */
  slug: string;
  title: string;
  introduction: string;
  /** Markdown supporting h2/h3, paragraphs, lists, links, code, blockquotes. */
  explanation: string;
  objectives: string[];
  estimatedMinutes: number;
  exercise?: string;
  project?: string;
  /** Other topic slugs from the same roadmap. */
  prerequisites?: string[];
  /** Slugs from src/db/seed/resources.ts. */
  resourceSlugs: string[];
};

export type SeedModule = {
  /** Unique within its roadmap. */
  slug: string;
  title: string;
  description: string;
  stage: SeedStage;
  topics: SeedTopic[];
};

export type SeedRoadmap = {
  slug: string;
  title: string;
  description: string;
  audience: string;
  difficulty: SeedDifficulty;
  estimatedDuration: string;
  modules: SeedModule[];
};

export type SeedArticle = {
  slug: string;
  title: string;
  excerpt: string;
  /** Markdown supporting h2/h3, paragraphs, lists, links, code, blockquotes. */
  content: string;
  author: string;
  kind: SeedArticleKind;
  category: string;
  tags: string[];
  readingMinutes: number;
  coverImage?: string;
  featured?: boolean;
  /** ISO date string. */
  publishedAt?: string;
};

export type SeedFaq = {
  question: string;
  answer: string;
};

export type SeedCollection = {
  slug: string;
  title: string;
  description: string;
  /** Resource slugs from src/db/seed/resources.ts. */
  resourceSlugs: string[];
};

export type SeedAtlasFile = {
  /** Repository-relative path, for example `src/graph.py`. */
  path: string;
  title: string;
  /** Plain-English reading note: what this file is for and what to notice. */
  summary: string;
};

export type SeedAtlasCheckpoint = {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type SeedAtlasMission = {
  title: string;
  brief: string;
  steps: string[];
  deliverable: string;
};

export type SeedAtlas = {
  slug: string;
  title: string;
  /** Resource slug from src/db/seed/resources.ts (must be a GitHub resource). */
  resourceSlug: string;
  excerpt: string;
  /** Markdown supporting h2/h3, paragraphs, lists, links, tables, code, blockquotes. */
  architectureMarkdown: string;
  difficulty: SeedDifficulty;
  estimatedMinutes: number;
  featured?: boolean;
  flagship?: boolean;
  sortOrder?: number;
  files: SeedAtlasFile[];
  checkpoints: SeedAtlasCheckpoint[];
  /** Topic slugs from src/db/seed/roadmaps. */
  topicSlugs: string[];
  mission: SeedAtlasMission;
};
