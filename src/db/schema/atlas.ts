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
import { difficultyEnum } from "./enums";
import { resources, topics } from "./content";
import { user } from "./auth";

export const atlas = pgTable(
  "atlas",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    resourceId: text("resource_id")
      .notNull()
      .references(() => resources.id, { onDelete: "cascade" }),
    excerpt: text("excerpt").notNull(),
    architectureMarkdown: text("architecture_markdown").notNull(),
    difficulty: difficultyEnum("difficulty").default("intermediate").notNull(),
    estimatedMinutes: integer("estimated_minutes").notNull(),
    featured: boolean("featured").default(false).notNull(),
    flagship: boolean("flagship").default(false).notNull(),
    published: boolean("published").default(true).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    missionTitle: text("mission_title").notNull(),
    missionBrief: text("mission_brief").notNull(),
    missionSteps: text("mission_steps").notNull(),
    missionDeliverable: text("mission_deliverable").notNull(),
    searchText: text("search_text").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("atlas_resource_idx").on(table.resourceId),
    index("atlas_published_idx").on(table.published),
    index("atlas_featured_idx").on(table.featured),
    index("atlas_flagship_idx").on(table.flagship),
    index("atlas_sort_idx").on(table.sortOrder),
    index("atlas_search_idx").using(
      "gin",
      sql`to_tsvector('english', ${table.searchText})`,
    ),
  ],
);

export const atlasFiles = pgTable(
  "atlas_files",
  {
    id: text("id").primaryKey(),
    atlasId: text("atlas_id")
      .notNull()
      .references(() => atlas.id, { onDelete: "cascade" }),
    path: text("path").notNull(),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    sortOrder: integer("sort_order").notNull(),
  },
  (table) => [
    uniqueIndex("atlas_files_order_unique").on(
      table.atlasId,
      table.sortOrder,
    ),
    uniqueIndex("atlas_files_path_unique").on(table.atlasId, table.path),
    index("atlas_files_atlas_idx").on(table.atlasId),
  ],
);

export const atlasCheckpoints = pgTable(
  "atlas_checkpoints",
  {
    id: text("id").primaryKey(),
    atlasId: text("atlas_id")
      .notNull()
      .references(() => atlas.id, { onDelete: "cascade" }),
    prompt: text("prompt").notNull(),
    options: text("options").notNull(),
    correctIndex: integer("correct_index").notNull(),
    explanation: text("explanation").notNull(),
    sortOrder: integer("sort_order").notNull(),
  },
  (table) => [
    uniqueIndex("atlas_checkpoints_order_unique").on(
      table.atlasId,
      table.sortOrder,
    ),
    index("atlas_checkpoints_atlas_idx").on(table.atlasId),
  ],
);

export const atlasTopics = pgTable(
  "atlas_topics",
  {
    atlasId: text("atlas_id")
      .notNull()
      .references(() => atlas.id, { onDelete: "cascade" }),
    topicId: text("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").default(0).notNull(),
  },
  (table) => [
    uniqueIndex("atlas_topics_unique").on(table.atlasId, table.topicId),
    index("atlas_topics_topic_idx").on(table.topicId),
  ],
);

export const userAtlasProgress = pgTable(
  "user_atlas_progress",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    atlasId: text("atlas_id")
      .notNull()
      .references(() => atlas.id, { onDelete: "cascade" }),
    startedAt: timestamp("started_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("user_atlas_progress_unique").on(
      table.userId,
      table.atlasId,
    ),
    index("user_atlas_progress_user_idx").on(table.userId),
    index("user_atlas_progress_atlas_idx").on(table.atlasId),
  ],
);

export const userAtlasFileProgress = pgTable(
  "user_atlas_file_progress",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    atlasId: text("atlas_id")
      .notNull()
      .references(() => atlas.id, { onDelete: "cascade" }),
    fileId: text("file_id")
      .notNull()
      .references(() => atlasFiles.id, { onDelete: "cascade" }),
    checkedAt: timestamp("checked_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("user_atlas_file_progress_unique").on(
      table.userId,
      table.fileId,
    ),
    index("user_atlas_file_progress_scope_idx").on(
      table.userId,
      table.atlasId,
    ),
  ],
);

export const userAtlasCheckpointProgress = pgTable(
  "user_atlas_checkpoint_progress",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    atlasId: text("atlas_id")
      .notNull()
      .references(() => atlas.id, { onDelete: "cascade" }),
    checkpointId: text("checkpoint_id")
      .notNull()
      .references(() => atlasCheckpoints.id, { onDelete: "cascade" }),
    selectedIndex: integer("selected_index").notNull(),
    correct: boolean("correct").default(false).notNull(),
    answeredAt: timestamp("answered_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("user_atlas_checkpoint_progress_unique").on(
      table.userId,
      table.checkpointId,
    ),
    index("user_atlas_checkpoint_progress_scope_idx").on(
      table.userId,
      table.atlasId,
    ),
  ],
);

export const atlasRelations = relations(atlas, ({ one, many }) => ({
  resource: one(resources, {
    fields: [atlas.resourceId],
    references: [resources.id],
  }),
  files: many(atlasFiles),
  checkpoints: many(atlasCheckpoints),
  topics: many(atlasTopics),
}));

export const atlasFileRelations = relations(atlasFiles, ({ one }) => ({
  atlas: one(atlas, {
    fields: [atlasFiles.atlasId],
    references: [atlas.id],
  }),
}));

export const atlasCheckpointRelations = relations(
  atlasCheckpoints,
  ({ one }) => ({
    atlas: one(atlas, {
      fields: [atlasCheckpoints.atlasId],
      references: [atlas.id],
    }),
  }),
);

export const atlasTopicRelations = relations(atlasTopics, ({ one }) => ({
  atlas: one(atlas, {
    fields: [atlasTopics.atlasId],
    references: [atlas.id],
  }),
  topic: one(topics, {
    fields: [atlasTopics.topicId],
    references: [topics.id],
  }),
}));

export const userAtlasProgressRelations = relations(
  userAtlasProgress,
  ({ one }) => ({
    user: one(user, {
      fields: [userAtlasProgress.userId],
      references: [user.id],
    }),
    atlas: one(atlas, {
      fields: [userAtlasProgress.atlasId],
      references: [atlas.id],
    }),
  }),
);
