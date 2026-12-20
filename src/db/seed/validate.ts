import { seedCategories } from "./categories";
import { seedResources } from "./resources";
import { seedRoadmaps } from "./roadmaps";
import { seedArticles } from "./articles";
import { seedCollections } from "./collections";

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
      errors.push(
        `Resource ${resource.slug} references unknown category ${resource.category}`,
      );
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

    for (const mod of roadmap.modules) {
      if (moduleSlugs.has(mod.slug)) {
        errors.push(`Duplicate module slug in ${roadmap.slug}: ${mod.slug}`);
      }
      moduleSlugs.add(mod.slug);

      for (const topic of mod.topics) {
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

    for (const mod of roadmap.modules) {
      for (const topic of mod.topics) {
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
        errors.push(
          `Collection ${collection.slug} references missing resource ${resourceSlug}`,
        );
      }
    }
  }

  return errors;
}
