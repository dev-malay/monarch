import { eq, inArray } from "drizzle-orm";
import { createDatabaseClient, type Database } from "@/db";
import {
  articles,
  atlasCheckpoints,
  atlasFiles,
  atlas as atlasTable,
  atlasTopics,
  categories,
  faqs,
  featuredCollectionResources,
  featuredCollections,
  resourceTags,
  resources,
  roadmapModules,
  roadmaps,
  tags,
  topicPrerequisites,
  topicResources,
  topics,
} from "@/db/schema";
import { searchDocument, slugify } from "@/lib/utils";
import { validateSeedContent } from "./validate";
import { seedCategories } from "./categories";
import { seedResources } from "./resources";
import { seedRoadmaps } from "./roadmaps";
import { seedArticles } from "./articles";
import { seedAtlas } from "./atlas";
import { seedFaqs } from "./faqs";
import { seedCollections } from "./collections";

/** Retired seed entries removed from active catalogues. */
const REMOVED_ROADMAP_SLUGS = ["data-science"];
const REMOVED_RESOURCE_SLUGS = ["ai-for-everyone"];

function id(prefix: string, slug: string) {
  return `${prefix}_${slug}`;
}

/**
 * Idempotently writes all authoritative seed content. Accepts an existing
 * database so integration tests can seed an isolated PGlite instance.
 */
export async function seedDatabase(existingDb?: Database) {
  const errors = validateSeedContent();
  if (errors.length > 0) {
    throw new Error(`Seed content validation failed:\n${errors.join("\n")}`);
  }

  const client = existingDb ? null : await createDatabaseClient();
  const db = existingDb ?? client!.db;
  const now = new Date();

  try {
    console.log("Seeding categories…");
    for (const [index, category] of seedCategories.entries()) {
      await db
        .insert(categories)
        .values({
          id: id("cat", category.slug),
          slug: category.slug,
          name: category.name,
          description: category.description,
          sortOrder: index,
        })
        .onConflictDoUpdate({
          target: categories.id,
          set: {
            slug: category.slug,
            name: category.name,
            description: category.description,
            sortOrder: index,
          },
        });
    }

    const categoryIds = new Map(
      seedCategories.map((category) => [category.slug, id("cat", category.slug)]),
    );

    console.log("Seeding tags…");
    const tagSlugs = new Set<string>();
    for (const resource of seedResources) {
      for (const tag of resource.tags ?? []) {
        tagSlugs.add(tag);
      }
    }
    for (const tag of tagSlugs) {
      const tagSlug = slugify(tag);
      await db
        .insert(tags)
        .values({ id: id("tag", tagSlug), slug: tagSlug, name: tag })
        .onConflictDoUpdate({
          target: tags.id,
          set: { slug: tagSlug, name: tag },
        });
    }

    console.log(`Seeding ${seedResources.length} resources…`);
    for (const resource of seedResources) {
      const resourceId = id("res", resource.slug);
      const categoryId = categoryIds.get(resource.category) ?? null;
      await db
        .insert(resources)
        .values({
          id: resourceId,
          slug: resource.slug,
          title: resource.title,
          description: resource.description,
          url: resource.url,
          source: resource.source,
          type: resource.type,
          categoryId,
          difficulty: resource.difficulty,
          language: resource.language ?? "en",
          featured: resource.featured ?? false,
          published: true,
          creator: resource.creator ?? null,
          duration: resource.duration ?? null,
          githubOwner: resource.github?.owner ?? null,
          githubRepo: resource.github?.repo ?? null,
          githubLanguage: resource.github?.language ?? null,
          githubTopics: resource.github?.topics?.join(",") ?? null,
          githubWhyUseful: resource.github?.whyUseful ?? null,
          searchText: searchDocument(
            resource.title,
            resource.description,
            resource.source,
            resource.creator,
            resource.type.replaceAll("_", " "),
            ...(resource.tags ?? []),
          ),
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: resources.id,
          set: {
            slug: resource.slug,
            title: resource.title,
            description: resource.description,
            url: resource.url,
            source: resource.source,
            type: resource.type,
            categoryId,
            difficulty: resource.difficulty,
            language: resource.language ?? "en",
            featured: resource.featured ?? false,
            published: true,
            creator: resource.creator ?? null,
            duration: resource.duration ?? null,
            githubOwner: resource.github?.owner ?? null,
            githubRepo: resource.github?.repo ?? null,
            githubLanguage: resource.github?.language ?? null,
            githubTopics: resource.github?.topics?.join(",") ?? null,
            githubWhyUseful: resource.github?.whyUseful ?? null,
            searchText: searchDocument(
              resource.title,
              resource.description,
              resource.source,
              resource.creator,
              resource.type.replaceAll("_", " "),
              ...(resource.tags ?? []),
            ),
            updatedAt: now,
          },
        });

      await db
        .delete(resourceTags)
        .where(eq(resourceTags.resourceId, resourceId));
      for (const tag of resource.tags ?? []) {
        await db
          .insert(resourceTags)
          .values({
            resourceId,
            tagId: id("tag", slugify(tag)),
          })
          .onConflictDoNothing();
      }
    }

    // Columns on pre-existing installs may have been seeded before this
    // migration; refresh GitHub URLs from canonical resource records.
    for (const resource of seedResources) {
      if (resource.type === "github" && !resource.github) {
        console.warn(`GitHub resource ${resource.slug} has no repository metadata`);
      }
    }

    console.log(`Seeding ${seedRoadmaps.length} roadmaps…`);
    for (const [roadmapIndex, roadmap] of seedRoadmaps.entries()) {
      const roadmapId = id("roadmap", roadmap.slug);
      await db
        .insert(roadmaps)
        .values({
          id: roadmapId,
          slug: roadmap.slug,
          title: roadmap.title,
          description: roadmap.description,
          audience: roadmap.audience,
          difficulty: roadmap.difficulty,
          estimatedDuration: roadmap.estimatedDuration,
          published: true,
          sortOrder: roadmapIndex,
          searchText: searchDocument(
            roadmap.title,
            roadmap.description,
            roadmap.audience,
            ...roadmap.modules.flatMap((module) => [
              module.title,
              module.description,
              ...module.topics.map((topic) => topic.title),
            ]),
          ),
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: roadmaps.id,
          set: {
            slug: roadmap.slug,
            title: roadmap.title,
            description: roadmap.description,
            audience: roadmap.audience,
            difficulty: roadmap.difficulty,
            estimatedDuration: roadmap.estimatedDuration,
            published: true,
            sortOrder: roadmapIndex,
            searchText: searchDocument(
              roadmap.title,
              roadmap.description,
              roadmap.audience,
              ...roadmap.modules.flatMap((module) => [
                module.title,
                module.description,
                ...module.topics.map((topic) => topic.title),
              ]),
            ),
            updatedAt: now,
          },
        });

      for (const [moduleIndex, module] of roadmap.modules.entries()) {
        const moduleId = id("module", `${roadmap.slug}-${module.slug}`);
        await db
          .insert(roadmapModules)
          .values({
            id: moduleId,
            roadmapId,
            slug: module.slug,
            title: module.title,
            description: module.description,
            stage: module.stage,
            sortOrder: moduleIndex,
            searchText: searchDocument(
              module.title,
              module.description,
              ...module.topics.map((topic) => topic.title),
            ),
          })
          .onConflictDoUpdate({
            target: roadmapModules.id,
            set: {
              roadmapId,
              slug: module.slug,
              title: module.title,
              description: module.description,
              stage: module.stage,
              sortOrder: moduleIndex,
              searchText: searchDocument(
                module.title,
                module.description,
                ...module.topics.map((topic) => topic.title),
              ),
            },
          });

        for (const [topicIndex, topic] of module.topics.entries()) {
          const topicId = id("topic", topic.slug);
          await db
            .insert(topics)
            .values({
              id: topicId,
              moduleId,
              slug: topic.slug,
              title: topic.title,
              introduction: topic.introduction,
              explanation: topic.explanation,
              objectives: JSON.stringify(topic.objectives),
              estimatedMinutes: topic.estimatedMinutes,
              sortOrder: topicIndex,
              exercise: topic.exercise ?? null,
              project: topic.project ?? null,
              searchText: searchDocument(
                topic.title,
                topic.introduction,
                topic.explanation,
                topic.objectives.join(" "),
                module.title,
                roadmap.title,
              ),
            })
            .onConflictDoUpdate({
              target: topics.id,
              set: {
                moduleId,
                slug: topic.slug,
                title: topic.title,
                introduction: topic.introduction,
                explanation: topic.explanation,
                objectives: JSON.stringify(topic.objectives),
                estimatedMinutes: topic.estimatedMinutes,
                sortOrder: topicIndex,
                exercise: topic.exercise ?? null,
                project: topic.project ?? null,
                searchText: searchDocument(
                  topic.title,
                  topic.introduction,
                  topic.explanation,
                  topic.objectives.join(" "),
                  module.title,
                  roadmap.title,
                ),
              },
            });

          await db.delete(topicResources).where(eq(topicResources.topicId, topicId));
          for (const [resourceIndex, resourceSlug] of topic.resourceSlugs.entries()) {
            await db
              .insert(topicResources)
              .values({
                topicId,
                resourceId: id("res", resourceSlug),
                sortOrder: resourceIndex,
              })
              .onConflictDoNothing();
          }
        }
      }

      // Prerequisites are written after all topics in the roadmap exist.
      for (const mod of roadmap.modules) {
        for (const topic of mod.topics) {
          const topicId = id("topic", topic.slug);
          await db
            .delete(topicPrerequisites)
            .where(eq(topicPrerequisites.topicId, topicId));
          for (const prerequisite of topic.prerequisites ?? []) {
            await db
              .insert(topicPrerequisites)
              .values({
                topicId,
                prerequisiteId: id("topic", prerequisite),
              })
              .onConflictDoNothing();
          }
        }
      }
    }

    console.log(`Seeding ${seedArticles.length} articles…`);
    for (const article of seedArticles) {
      const values = {
        slug: article.slug,
        title: article.title,
        excerpt: article.excerpt,
        content: article.content,
        author: article.author,
        kind: article.kind,
        category: article.category,
        tags: article.tags.join(","),
        readingMinutes: article.readingMinutes,
        coverImage: article.coverImage ?? null,
        featured: article.featured ?? false,
        published: true,
        publishedAt: article.publishedAt ? new Date(article.publishedAt) : now,
        searchText: searchDocument(
          article.title,
          article.excerpt,
          article.content,
          article.category,
          ...article.tags,
        ),
        updatedAt: now,
      };
      await db
        .insert(articles)
        .values({ id: id("article", article.slug), ...values })
        .onConflictDoUpdate({
          target: articles.id,
          set: values,
        });
    }

    console.log(`Seeding ${seedFaqs.length} FAQs…`);
    for (const [index, faq] of seedFaqs.entries()) {
      const faqId = `faq_${index + 1}`;
      await db
        .insert(faqs)
        .values({
          id: faqId,
          question: faq.question,
          answer: faq.answer,
          sortOrder: index,
          published: true,
        })
        .onConflictDoUpdate({
          target: faqs.id,
          set: {
            question: faq.question,
            answer: faq.answer,
            sortOrder: index,
            published: true,
          },
        });
    }

    console.log(`Seeding ${seedAtlas.length} Atlas guides…`);
    const topicTitlesBySlug = new Map(
      seedRoadmaps.flatMap((roadmap) =>
        roadmap.modules.flatMap((module) =>
          module.topics.map((topic) => [topic.slug, topic.title] as const),
        ),
      ),
    );
    for (const atlas of seedAtlas) {
      const atlasId = id("atlas", atlas.slug);
      const atlasValues = {
        slug: atlas.slug,
        title: atlas.title,
        resourceId: id("res", atlas.resourceSlug),
        excerpt: atlas.excerpt,
        architectureMarkdown: atlas.architectureMarkdown,
        difficulty: atlas.difficulty,
        estimatedMinutes: atlas.estimatedMinutes,
        featured: atlas.featured ?? false,
        flagship: atlas.flagship ?? false,
        published: true,
        sortOrder: atlas.sortOrder ?? 0,
        missionTitle: atlas.mission.title,
        missionBrief: atlas.mission.brief,
        missionSteps: JSON.stringify(atlas.mission.steps),
        missionDeliverable: atlas.mission.deliverable,
        searchText: searchDocument(
          atlas.title,
          atlas.excerpt,
          atlas.architectureMarkdown,
          atlas.mission.title,
          atlas.mission.brief,
          atlas.mission.steps.join(" "),
          atlas.mission.deliverable,
          ...atlas.files.flatMap((file) => [
            file.path,
            file.title,
            file.summary,
          ]),
          ...atlas.checkpoints.flatMap((checkpoint) => [
            checkpoint.prompt,
            checkpoint.explanation,
            ...checkpoint.options,
          ]),
          ...atlas.topicSlugs.flatMap((topicSlug) => [
            topicSlug,
            topicTitlesBySlug.get(topicSlug) ?? "",
          ]),
        ),
        updatedAt: now,
      };
      await db
        .insert(atlasTable)
        .values({ id: atlasId, ...atlasValues })
        .onConflictDoUpdate({
          target: atlasTable.id,
          set: atlasValues,
        });

      await db
        .delete(atlasFiles)
        .where(eq(atlasFiles.atlasId, atlasId));
      for (const [fileIndex, file] of atlas.files.entries()) {
        await db.insert(atlasFiles).values({
          id: `atlasfile_${atlas.slug}_${fileIndex}`,
          atlasId,
          path: file.path,
          title: file.title,
          summary: file.summary,
          sortOrder: fileIndex,
        });
      }

      await db
        .delete(atlasCheckpoints)
        .where(eq(atlasCheckpoints.atlasId, atlasId));
      for (const [checkpointIndex, checkpoint] of atlas.checkpoints.entries()) {
        await db.insert(atlasCheckpoints).values({
          id: `atlascheckpoint_${atlas.slug}_${checkpointIndex}`,
          atlasId,
          prompt: checkpoint.prompt,
          options: JSON.stringify(checkpoint.options),
          correctIndex: checkpoint.correctIndex,
          explanation: checkpoint.explanation,
          sortOrder: checkpointIndex,
        });
      }

      await db
        .delete(atlasTopics)
        .where(eq(atlasTopics.atlasId, atlasId));
      for (const [topicIndex, topicSlug] of atlas.topicSlugs.entries()) {
        await db
          .insert(atlasTopics)
          .values({
            atlasId,
            topicId: id("topic", topicSlug),
            sortOrder: topicIndex,
          })
          .onConflictDoNothing();
      }
    }

    console.log(`Seeding ${seedCollections.length} featured collections…`);
    for (const [index, collection] of seedCollections.entries()) {
      const collectionId = id("featured", collection.slug);
      await db
        .insert(featuredCollections)
        .values({
          id: collectionId,
          slug: collection.slug,
          title: collection.title,
          description: collection.description,
          published: true,
          sortOrder: index,
        })
        .onConflictDoUpdate({
          target: featuredCollections.id,
          set: {
            slug: collection.slug,
            title: collection.title,
            description: collection.description,
            published: true,
            sortOrder: index,
          },
        });

      await db
        .delete(featuredCollectionResources)
        .where(eq(featuredCollectionResources.collectionId, collectionId));
      for (const [resourceIndex, resourceSlug] of collection.resourceSlugs.entries()) {
        await db
          .insert(featuredCollectionResources)
          .values({
            collectionId,
            resourceId: id("res", resourceSlug),
            sortOrder: resourceIndex,
          })
          .onConflictDoNothing();
      }
    }

    // Remove retired catalogue entries from databases seeded by earlier
    // versions so re-seeding converges to the current source of truth.
    console.log("Cleaning up retired catalogue entries…");
    const removedRoadmaps = await db
      .delete(roadmaps)
      .where(inArray(roadmaps.slug, REMOVED_ROADMAP_SLUGS))
      .returning({ slug: roadmaps.slug });
    const removedResources = await db
      .delete(resources)
      .where(inArray(resources.slug, REMOVED_RESOURCE_SLUGS))
      .returning({ slug: resources.slug });
    const removed = [
      ...removedRoadmaps.map((row) => `roadmap:${row.slug}`),
      ...removedResources.map((row) => `resource:${row.slug}`),
    ];
    if (removed.length > 0) {
      console.log(`Removed retired entries: ${removed.join(", ")}`);
    }

    console.log("Seed complete.");
  } finally {
    if (client) await client.close();
  }
}

if (import.meta.main) {
  seedDatabase().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
