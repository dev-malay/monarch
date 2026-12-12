export type SeedDifficulty = "beginner" | "intermediate" | "advanced";
export type SeedStage =
  | "foundations"
  | "core"
  | "intermediate"
  | "advanced"
  | "production";
export type SeedArticleKind = "editorial" | "comparison" | "student" | "guide";
export type SeedCompanyCategory =
  | "foundation_models"
  | "infrastructure"
  | "developer_tools"
  | "agent_platforms"
  | "applications"
  | "research";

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

export type SeedCompany = {
  slug: string;
  name: string;
  description: string;
  website: string;
  logoUrl?: string;
  category: SeedCompanyCategory;
  industry: string;
  notes?: string;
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
