import { relations, sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import {
  articleKindEnum,
  companyCategoryEnum,
  difficultyEnum,
  resourceLanguageEnum,
  resourceTypeEnum,
  stageEnum,
} from "./enums";
import { user } from "./auth";

export const categories = pgTable(
  "categories",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description"),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("categories_sort_idx").on(table.sortOrder)],
);

export const tags = pgTable("tags", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
});

export const resources = pgTable(
  "resources",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    url: text("url").notNull(),
    source: text("source"),
    type: resourceTypeEnum("type").notNull(),
    categoryId: text("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    difficulty: difficultyEnum("difficulty").default("beginner").notNull(),
    language: resourceLanguageEnum("language").default("en").notNull(),
    featured: boolean("featured").default(false).notNull(),
    published: boolean("published").default(true).notNull(),
    thumbnailUrl: text("thumbnail_url"),
    duration: text("duration"),
    githubOwner: text("github_owner"),
    githubRepo: text("github_repo"),
    githubStars: integer("github_stars"),
    githubLanguage: text("github_language"),
    githubTopics: text("github_topics"),
    githubWhyUseful: text("github_why_useful"),
    githubFetchedAt: timestamp("github_fetched_at", { withTimezone: true }),
    creator: text("creator"),
    searchText: text("search_text").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("resources_category_idx").on(table.categoryId),
    index("resources_type_idx").on(table.type),
    index("resources_featured_idx").on(table.featured),
    index("resources_published_idx").on(table.published),
    index("resources_language_idx").on(table.language),
    index("resources_created_idx").on(table.createdAt),
    index("resources_search_idx").using(
      "gin",
      sql`to_tsvector('english', ${table.searchText})`,
    ),
  ],
);

export const resourceTags = pgTable(
  "resource_tags",
  {
    resourceId: text("resource_id")
      .notNull()
      .references(() => resources.id, { onDelete: "cascade" }),
    tagId: text("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [
    uniqueIndex("resource_tags_unique").on(table.resourceId, table.tagId),
  ],
);

export const roadmaps = pgTable(
  "roadmaps",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    audience: text("audience").notNull(),
    difficulty: difficultyEnum("difficulty").notNull(),
    estimatedDuration: text("estimated_duration").notNull(),
    published: boolean("published").default(true).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    searchText: text("search_text").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("roadmaps_published_idx").on(table.published),
    index("roadmaps_search_idx").using(
      "gin",
      sql`to_tsvector('english', ${table.searchText})`,
    ),
  ],
);

export const roadmapModules = pgTable(
  "roadmap_modules",
  {
    id: text("id").primaryKey(),
    roadmapId: text("roadmap_id")
      .notNull()
      .references(() => roadmaps.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    stage: stageEnum("stage").notNull(),
    sortOrder: integer("sort_order").notNull(),
    searchText: text("search_text").notNull(),
  },
  (table) => [
    uniqueIndex("roadmap_modules_slug_unique").on(table.roadmapId, table.slug),
    index("roadmap_modules_roadmap_idx").on(table.roadmapId, table.sortOrder),
  ],
);

export const topics = pgTable(
  "topics",
  {
    id: text("id").primaryKey(),
    moduleId: text("module_id")
      .notNull()
      .references(() => roadmapModules.id, { onDelete: "cascade" }),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    introduction: text("introduction").notNull(),
    explanation: text("explanation").notNull(),
    objectives: text("objectives").notNull(),
    estimatedMinutes: integer("estimated_minutes").notNull(),
    sortOrder: integer("sort_order").notNull(),
    exercise: text("exercise"),
    project: text("project"),
    searchText: text("search_text").notNull(),
  },
  (table) => [
    index("topics_module_idx").on(table.moduleId, table.sortOrder),
    index("topics_search_idx").using(
      "gin",
      sql`to_tsvector('english', ${table.searchText})`,
    ),
  ],
);

export const topicPrerequisites = pgTable(
  "topic_prerequisites",
  {
    topicId: text("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "cascade" }),
    prerequisiteId: text("prerequisite_id")
      .notNull()
      .references(() => topics.id, { onDelete: "cascade" }),
  },
  (table) => [
    uniqueIndex("topic_prerequisites_unique").on(
      table.topicId,
      table.prerequisiteId,
    ),
  ],
);

export const topicResources = pgTable(
  "topic_resources",
  {
    topicId: text("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "cascade" }),
    resourceId: text("resource_id")
      .notNull()
      .references(() => resources.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").default(0).notNull(),
  },
  (table) => [
    uniqueIndex("topic_resources_unique").on(table.topicId, table.resourceId),
  ],
);

export const companies = pgTable(
  "companies",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description").notNull(),
    website: text("website").notNull(),
    logoUrl: text("logo_url"),
    category: companyCategoryEnum("category").notNull(),
    industry: text("industry").notNull(),
    notes: text("notes"),
    published: boolean("published").default(true).notNull(),
    searchText: text("search_text").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("companies_category_idx").on(table.category),
    index("companies_search_idx").using(
      "gin",
      sql`to_tsvector('english', ${table.searchText})`,
    ),
  ],
);

export const articles = pgTable(
  "articles",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    excerpt: text("excerpt").notNull(),
    content: text("content").notNull(),
    author: text("author").notNull(),
    kind: articleKindEnum("kind").notNull(),
    category: text("category").notNull(),
    tags: text("tags"),
    readingMinutes: integer("reading_minutes").notNull(),
    coverImage: text("cover_image"),
    featured: boolean("featured").default(false).notNull(),
    published: boolean("published").default(true).notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    searchText: text("search_text").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("articles_kind_idx").on(table.kind),
    index("articles_published_idx").on(table.published),
    index("articles_search_idx").using(
      "gin",
      sql`to_tsvector('english', ${table.searchText})`,
    ),
  ],
);

export const faqs = pgTable("faqs", {
  id: text("id").primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").notNull(),
  published: boolean("published").default(true).notNull(),
});

export const testimonials = pgTable("testimonials", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  displayName: text("display_name").notNull(),
  body: text("body").notNull(),
  sourceUrl: text("source_url"),
  published: boolean("published").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const sponsors = pgTable("sponsors", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  url: text("url").notNull(),
  logoUrl: text("logo_url"),
  description: text("description"),
  sortOrder: integer("sort_order").default(0).notNull(),
  published: boolean("published").default(true).notNull(),
});

export const featuredCollections = pgTable("featured_collections", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  published: boolean("published").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const featuredCollectionResources = pgTable(
  "featured_collection_resources",
  {
    collectionId: text("collection_id")
      .notNull()
      .references(() => featuredCollections.id, { onDelete: "cascade" }),
    resourceId: text("resource_id")
      .notNull()
      .references(() => resources.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").default(0).notNull(),
  },
  (table) => [
    uniqueIndex("featured_collection_resources_unique").on(
      table.collectionId,
      table.resourceId,
    ),
  ],
);

export const categoryRelations = relations(categories, ({ many }) => ({
  resources: many(resources),
}));

export const resourceRelations = relations(resources, ({ one, many }) => ({
  category: one(categories, {
    fields: [resources.categoryId],
    references: [categories.id],
  }),
  tags: many(resourceTags),
}));

export const resourceTagRelations = relations(resourceTags, ({ one }) => ({
  resource: one(resources, {
    fields: [resourceTags.resourceId],
    references: [resources.id],
  }),
  tag: one(tags, { fields: [resourceTags.tagId], references: [tags.id] }),
}));

export const roadmapRelations = relations(roadmaps, ({ many }) => ({
  modules: many(roadmapModules),
}));

export const moduleRelations = relations(roadmapModules, ({ one, many }) => ({
  roadmap: one(roadmaps, {
    fields: [roadmapModules.roadmapId],
    references: [roadmaps.id],
  }),
  topics: many(topics),
}));

export const topicRelations = relations(topics, ({ one, many }) => ({
  module: one(roadmapModules, {
    fields: [topics.moduleId],
    references: [roadmapModules.id],
  }),
  resources: many(topicResources),
  prerequisites: many(topicPrerequisites, { relationName: "topic" }),
}));
