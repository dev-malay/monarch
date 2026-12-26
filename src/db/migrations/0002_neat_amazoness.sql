CREATE TABLE "atlas" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"resource_id" text NOT NULL,
	"excerpt" text NOT NULL,
	"architecture_markdown" text NOT NULL,
	"difficulty" "difficulty" DEFAULT 'intermediate' NOT NULL,
	"estimated_minutes" integer NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"flagship" boolean DEFAULT false NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"mission_title" text NOT NULL,
	"mission_brief" text NOT NULL,
	"mission_steps" text NOT NULL,
	"mission_deliverable" text NOT NULL,
	"search_text" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "atlas_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "atlas_checkpoints" (
	"id" text PRIMARY KEY NOT NULL,
	"atlas_id" text NOT NULL,
	"prompt" text NOT NULL,
	"options" text NOT NULL,
	"correct_index" integer NOT NULL,
	"explanation" text NOT NULL,
	"sort_order" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "atlas_files" (
	"id" text PRIMARY KEY NOT NULL,
	"atlas_id" text NOT NULL,
	"path" text NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"sort_order" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "atlas_topics" (
	"atlas_id" text NOT NULL,
	"topic_id" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_atlas_checkpoint_progress" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"atlas_id" text NOT NULL,
	"checkpoint_id" text NOT NULL,
	"selected_index" integer NOT NULL,
	"correct" boolean DEFAULT false NOT NULL,
	"answered_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_atlas_file_progress" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"atlas_id" text NOT NULL,
	"file_id" text NOT NULL,
	"checked_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_atlas_progress" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"atlas_id" text NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "atlas" ADD CONSTRAINT "atlas_resource_id_resources_id_fk" FOREIGN KEY ("resource_id") REFERENCES "public"."resources"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "atlas_checkpoints" ADD CONSTRAINT "atlas_checkpoints_atlas_id_atlas_id_fk" FOREIGN KEY ("atlas_id") REFERENCES "public"."atlas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "atlas_files" ADD CONSTRAINT "atlas_files_atlas_id_atlas_id_fk" FOREIGN KEY ("atlas_id") REFERENCES "public"."atlas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "atlas_topics" ADD CONSTRAINT "atlas_topics_atlas_id_atlas_id_fk" FOREIGN KEY ("atlas_id") REFERENCES "public"."atlas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "atlas_topics" ADD CONSTRAINT "atlas_topics_topic_id_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "public"."topics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_atlas_checkpoint_progress" ADD CONSTRAINT "user_atlas_checkpoint_progress_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_atlas_checkpoint_progress" ADD CONSTRAINT "user_atlas_checkpoint_progress_atlas_id_atlas_id_fk" FOREIGN KEY ("atlas_id") REFERENCES "public"."atlas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_atlas_checkpoint_progress" ADD CONSTRAINT "user_atlas_checkpoint_progress_checkpoint_id_atlas_checkpoints_id_fk" FOREIGN KEY ("checkpoint_id") REFERENCES "public"."atlas_checkpoints"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_atlas_file_progress" ADD CONSTRAINT "user_atlas_file_progress_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_atlas_file_progress" ADD CONSTRAINT "user_atlas_file_progress_atlas_id_atlas_id_fk" FOREIGN KEY ("atlas_id") REFERENCES "public"."atlas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_atlas_file_progress" ADD CONSTRAINT "user_atlas_file_progress_file_id_atlas_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."atlas_files"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_atlas_progress" ADD CONSTRAINT "user_atlas_progress_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_atlas_progress" ADD CONSTRAINT "user_atlas_progress_atlas_id_atlas_id_fk" FOREIGN KEY ("atlas_id") REFERENCES "public"."atlas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "atlas_resource_idx" ON "atlas" USING btree ("resource_id");--> statement-breakpoint
CREATE INDEX "atlas_published_idx" ON "atlas" USING btree ("published");--> statement-breakpoint
CREATE INDEX "atlas_featured_idx" ON "atlas" USING btree ("featured");--> statement-breakpoint
CREATE INDEX "atlas_flagship_idx" ON "atlas" USING btree ("flagship");--> statement-breakpoint
CREATE INDEX "atlas_sort_idx" ON "atlas" USING btree ("sort_order");--> statement-breakpoint
CREATE INDEX "atlas_search_idx" ON "atlas" USING gin (to_tsvector('english', "search_text"));--> statement-breakpoint
CREATE UNIQUE INDEX "atlas_checkpoints_order_unique" ON "atlas_checkpoints" USING btree ("atlas_id","sort_order");--> statement-breakpoint
CREATE INDEX "atlas_checkpoints_atlas_idx" ON "atlas_checkpoints" USING btree ("atlas_id");--> statement-breakpoint
CREATE UNIQUE INDEX "atlas_files_order_unique" ON "atlas_files" USING btree ("atlas_id","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "atlas_files_path_unique" ON "atlas_files" USING btree ("atlas_id","path");--> statement-breakpoint
CREATE INDEX "atlas_files_atlas_idx" ON "atlas_files" USING btree ("atlas_id");--> statement-breakpoint
CREATE UNIQUE INDEX "atlas_topics_unique" ON "atlas_topics" USING btree ("atlas_id","topic_id");--> statement-breakpoint
CREATE INDEX "atlas_topics_topic_idx" ON "atlas_topics" USING btree ("topic_id");--> statement-breakpoint
CREATE UNIQUE INDEX "user_atlas_checkpoint_progress_unique" ON "user_atlas_checkpoint_progress" USING btree ("user_id","checkpoint_id");--> statement-breakpoint
CREATE INDEX "user_atlas_checkpoint_progress_scope_idx" ON "user_atlas_checkpoint_progress" USING btree ("user_id","atlas_id");--> statement-breakpoint
CREATE UNIQUE INDEX "user_atlas_file_progress_unique" ON "user_atlas_file_progress" USING btree ("user_id","file_id");--> statement-breakpoint
CREATE INDEX "user_atlas_file_progress_scope_idx" ON "user_atlas_file_progress" USING btree ("user_id","atlas_id");--> statement-breakpoint
CREATE UNIQUE INDEX "user_atlas_progress_unique" ON "user_atlas_progress" USING btree ("user_id","atlas_id");--> statement-breakpoint
CREATE INDEX "user_atlas_progress_user_idx" ON "user_atlas_progress" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_atlas_progress_atlas_idx" ON "user_atlas_progress" USING btree ("atlas_id");