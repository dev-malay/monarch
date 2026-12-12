import { eq } from "drizzle-orm";
import { createDatabaseClient } from "@/db";
import {
  articles,
  categories,
  companies,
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
import { seedCategories } from "./categories";
import { seedResources } from "./resources";
import { seedRoadmaps } from "./roadmaps";
import { seedCompanies } from "./companies";
import { seedArticles } from "./articles";
import { seedFaqs } from "./faqs";
import { seedCollections } from "./collections";

function id(prefix: string, slug: string) {
  return `${prefix}_${slug}`;
}

function domainOrigin(url: string) {
  try {
    return new URL(url).origin;
  } catch {
    return undefined;
  }
}

function favicon(url: string) {
  const origin = domainOrigin(url);
  if (!origin) return undefined;
  const host = new URL(origin).hostname;
  return `https://www.google.com/s2/favicons?domain=${host}&sz=128`;
}

/**
 * Static integrity checks over all seed modules. Kept independent of the
 * database so it can run in unit tests and fail fast during seeding.
 */
export function validateSeedContent() {
  const errors: string[] = [];
  const resourceSlugs = new Set<string>();
  const categorySlugs = new Set(seedCategories.map((category) => category.slug));

  for (const resource of seedResources) {
    if (resourceSlugs.has(resource.slug)) {
      errors.push(`Duplicate resource slug: ${resource.slug}`);
    }
    resourceSlugs.add(resource.slug);
    if (!categorySlugs.has(resource.category)) {
      errors.push(`Resource ${resource.slug} references unknown category ${resource.category}`);
    }
    if (!/^https?:\/\//.test(resource.url)) {
      errors.push(`Resource ${resource.slug} has a non-http URL`);
    }
  }

  const roadmapSlugs = new Set<string>();
  const topicSlugs = new Set<string>();

  for (const roadmap of seedRoadmaps) {
    if (roadmapSlugs.has(roadmap.slug)) {
      errors.push(`Duplicate roadmap slug: ${roadmap.slug}`);
    }
    roadmapSlugs.add(roadmap.slug);

    const moduleSlugs = new Set<string>();
    const roadmapTopicSlugs = new Set<string>();

    for (const module of roadmap.modules) {
      if (moduleSlugs.has(module.slug)) {
        errors.push(`Duplicate module slug in ${roadmap.slug}: ${module.slug}`);
      }
      moduleSlugs.add(module.slug);

      for (const topic of module.topics) {
        if (topicSlugs.has(topic.slug)) {
          errors.push(`Duplicate topic slug across roadmaps: ${topic.slug}`);
        }
        topicSlugs.add(topic.slug);
        roadmapTopicSlugs.add(topic.slug);

        if (topic.resourceSlugs.length === 0) {
          errors.push(`Topic ${topic.slug} has no resources`);
        }
        for (const resourceSlug of topic.resourceSlugs) {
          if (!resourceSlugs.has(resourceSlug)) {
            errors.push(`Topic ${topic.slug} references missing resource ${resourceSlug}`);
          }
        }
        if (topic.estimatedMinutes < 10) {
          errors.push(`Topic ${topic.slug} has an implausible duration`);
        }
      }
    }

    for (const module of roadmap.modules) {
      for (const topic of module.topics) {
        for (const prerequisite of topic.prerequisites ?? []) {
          if (!roadmapTopicSlugs.has(prerequisite)) {
            errors.push(
              `Topic ${topic.slug} has prerequisite ${prerequisite} outside its roadmap`,
            );
          }
          if (prerequisite === topic.slug) {
            errors.push(`Topic ${topic.slug} lists itself as a prerequisite`);
          }
        }
      }
    }
  }

  const companySlugs = new Set<string>();
  for (const company of seedCompanies) {
    if (companySlugs.has(company.slug)) {
      errors.push(`Duplicate company slug: ${company.slug}`);
    }
    companySlugs.add(company.slug);
    if (!/^https?:\/\//.test(company.website)) {
      errors.push(`Company ${company.slug} has a non-http website`);
    }
  }

  const articleSlugs = new Set<string>();
  for (const article of seedArticles) {
    if (articleSlugs.has(article.slug)) {
      errors.push(`Duplicate article slug: ${article.slug}`);
    }
    articleSlugs.add(article.slug);
  }

  const collectionSlugs = new Set<string>();
  for (const collection of seedCollections) {
    if (collectionSlugs.has(collection.slug)) {
      errors.push(`Duplicate collection slug: ${collection.slug}`);
    }
    collectionSlugs.add(collection.slug);
    for (const resourceSlug of collection.resourceSlugs) {
      if (!resourceSlugs.has(resourceSlug)) {
        errors.push(`Collection ${collection.slug} references missing resource ${resourceSlug}`);
      }
    }
  }

  return errors;
}

async function seed() {
  const errors = validateSeedContent();
  if (errors.length > 0) {
    console.error("Seed content validation failed:");
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }

  const { db, close } = await createDatabaseClient();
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
      for (const module of roadmap.modules) {
        for (const topic of module.topics) {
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

    console.log(`Seeding ${seedCompanies.length} companies…`);
    for (const company of seedCompanies) {
      const values = {
        slug: company.slug,
        name: company.name,
        description: company.description,
        website: company.website,
        logoUrl: company.logoUrl ?? favicon(company.website) ?? null,
        category: company.category,
        industry: company.industry,
        notes: company.notes ?? null,
        published: true,
        searchText: searchDocument(
          company.name,
          company.description,
          company.industry,
          company.notes,
          company.category.replaceAll("_", " "),
        ),
      };
      await db
        .insert(companies)
        .values({ id: id("company", company.slug), ...values })
        .onConflictDoUpdate({
          target: companies.id,
          set: values,
        });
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

    console.log("Seed complete.");
  } finally {
    await close();
  }
}

seed().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
