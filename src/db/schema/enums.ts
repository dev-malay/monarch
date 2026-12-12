import { pgEnum } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["user", "admin"]);

export const languagePreferenceEnum = pgEnum("language_preference", [
  "en",
  "en-hi",
]);

export const resourceTypeEnum = pgEnum("resource_type", [
  "documentation",
  "article",
  "research_paper",
  "github",
  "youtube",
  "course",
  "tutorial",
  "tool",
  "open_source",
]);

export const difficultyEnum = pgEnum("difficulty", [
  "beginner",
  "intermediate",
  "advanced",
]);

export const resourceLanguageEnum = pgEnum("resource_language", [
  "en",
  "hi",
]);

export const stageEnum = pgEnum("learning_stage", [
  "foundations",
  "core",
  "intermediate",
  "advanced",
  "production",
]);

export const articleKindEnum = pgEnum("article_kind", [
  "editorial",
  "comparison",
  "student",
  "guide",
]);

export const companyCategoryEnum = pgEnum("company_category", [
  "foundation_models",
  "infrastructure",
  "developer_tools",
  "agent_platforms",
  "applications",
  "research",
]);
