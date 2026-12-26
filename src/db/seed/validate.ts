import { seedCategories } from "./categories";
import { seedResources } from "./resources";
import { seedRoadmaps } from "./roadmaps";
import { seedArticles } from "./articles";
import { seedAtlas } from "./atlas";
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

  const atlasSlugs = new Set<string>();
  const flagshipAtlas = seedAtlas.filter((atlas) => atlas.flagship);
  if (seedAtlas.length < 10 || seedAtlas.length > 15) {
    errors.push(
      `Expected between 10 and 15 Atlas guides, found ${seedAtlas.length}`,
    );
  }
  if (flagshipAtlas.length !== 1) {
    errors.push(
      `Expected exactly one flagship Atlas guide, found ${flagshipAtlas.length}`,
    );
  }
  for (const atlas of seedAtlas) {
    if (atlasSlugs.has(atlas.slug)) {
      errors.push(`Duplicate Atlas slug: ${atlas.slug}`);
    }
    atlasSlugs.add(atlas.slug);

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(atlas.slug)) {
      errors.push(`Atlas ${atlas.slug} has an invalid slug`);
    }
    if (atlas.excerpt.length < 40) {
      errors.push(`Atlas ${atlas.slug} has an implausible excerpt`);
    }
    if (atlas.architectureMarkdown.length < 400) {
      errors.push(`Atlas ${atlas.slug} has an implausible architecture write-up`);
    }
    if (atlas.estimatedMinutes < 10) {
      errors.push(`Atlas ${atlas.slug} has an implausible duration`);
    }
    if (atlas.flagship && !atlas.featured) {
      errors.push(`Flagship Atlas guide ${atlas.slug} must also be featured`);
    }

    const resource = seedResources.find(
      (candidate) => candidate.slug === atlas.resourceSlug,
    );
    if (!resource) {
      errors.push(
        `Atlas ${atlas.slug} references missing resource ${atlas.resourceSlug}`,
      );
    } else if (resource.type !== "github") {
      errors.push(
        `Atlas ${atlas.slug} must reference a GitHub resource, got ${resource.type}`,
      );
    }

    if (atlas.files.length !== 5) {
      errors.push(
        `Atlas ${atlas.slug} must have exactly 5 files, found ${atlas.files.length}`,
      );
    }
    const atlasFilePaths = new Set<string>();
    for (const file of atlas.files) {
      if (atlasFilePaths.has(file.path)) {
        errors.push(`Atlas ${atlas.slug} repeats file path ${file.path}`);
      }
      atlasFilePaths.add(file.path);
      if (
        !file.path ||
        file.path.startsWith("/") ||
        file.path.includes("\\") ||
        file.path.trim() !== file.path
      ) {
        errors.push(
          `Atlas ${atlas.slug} has an invalid repository path: ${file.path}`,
        );
      }
      if (!file.title.trim() || !file.summary.trim()) {
        errors.push(
          `Atlas ${atlas.slug} file ${file.path} needs a title and summary`,
        );
      }
    }

    if (atlas.checkpoints.length !== 3) {
      errors.push(
        `Atlas ${atlas.slug} must have exactly 3 checkpoints, found ${atlas.checkpoints.length}`,
      );
    }
    for (const [checkpointIndex, checkpoint] of atlas.checkpoints.entries()) {
      const label = `Atlas ${atlas.slug} checkpoint ${checkpointIndex + 1}`;
      if (!checkpoint.prompt.trim()) {
        errors.push(`${label} has no prompt`);
      }
      if (!checkpoint.explanation.trim()) {
        errors.push(`${label} has no explanation`);
      }
      if (checkpoint.options.length < 2 || checkpoint.options.length > 6) {
        errors.push(
          `${label} must have between 2 and 6 options, found ${checkpoint.options.length}`,
        );
      }
      if (
        checkpoint.options.some((option) => !option.trim()) ||
        new Set(checkpoint.options).size !== checkpoint.options.length
      ) {
        errors.push(`${label} has empty or duplicate options`);
      }
      if (
        !Number.isInteger(checkpoint.correctIndex) ||
        checkpoint.correctIndex < 0 ||
        checkpoint.correctIndex >= checkpoint.options.length
      ) {
        errors.push(`${label} has an out-of-range correctIndex`);
      }
    }

    if (atlas.topicSlugs.length === 0) {
      errors.push(`Atlas ${atlas.slug} has no linked topics`);
    }
    if (new Set(atlas.topicSlugs).size !== atlas.topicSlugs.length) {
      errors.push(`Atlas ${atlas.slug} repeats linked topics`);
    }
    for (const topicSlug of atlas.topicSlugs) {
      if (!topicSlugs.has(topicSlug)) {
        errors.push(
          `Atlas ${atlas.slug} references missing topic ${topicSlug}`,
        );
      }
    }

    const { mission } = atlas;
    if (
      !mission.title.trim() ||
      !mission.brief.trim() ||
      !mission.deliverable.trim()
    ) {
      errors.push(`Atlas ${atlas.slug} has an incomplete mission`);
    }
    if (
      mission.steps.length === 0 ||
      mission.steps.some((step) => !step.trim())
    ) {
      errors.push(`Atlas ${atlas.slug} mission steps must be non-empty`);
    }
  }

  return errors;
}
