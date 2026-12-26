import { describe, expect, it } from "vitest";
import { validateSeedContent } from "./validate";
import { seedCategories } from "./categories";
import { seedResources } from "./resources";
import { seedRoadmaps } from "./roadmaps";
import { seedCollections } from "./collections";
import { seedAtlas } from "./atlas";

describe("seed content", () => {
  it("passes all integrity checks", () => {
    expect(validateSeedContent()).toEqual([]);
  });

  it("contains the expected catalogue of roadmaps and categories", () => {
    expect(seedRoadmaps).toHaveLength(7);
    expect(seedCategories).toHaveLength(19);
    expect(seedRoadmaps.map((roadmap) => roadmap.slug)).not.toContain(
      "data-science",
    );
    expect(seedResources.map((resource) => resource.slug)).not.toContain(
      "ai-for-everyone",
    );
  });

  it("covers the foundation-to-production arc for every roadmap", () => {
    for (const roadmap of seedRoadmaps) {
      const stages = roadmap.modules.map((module) => module.stage);
      for (const stage of ["foundations", "core", "production"] as const) {
        expect(stages, `${roadmap.slug} is missing ${stage}`).toContain(stage);
      }
      expect(
        stages.some((stage) => stage === "intermediate" || stage === "advanced"),
        `${roadmap.slug} needs an intermediate or advanced stage`,
      ).toBe(true);
    }
  });

  it("provides resources, objectives, and exercises for every topic", () => {
    for (const roadmap of seedRoadmaps) {
      for (const roadmapModule of roadmap.modules) {
        for (const topic of roadmapModule.topics) {
          expect(topic.resourceSlugs.length).toBeGreaterThanOrEqual(2);
          expect(topic.objectives.length).toBeGreaterThanOrEqual(2);
          expect(topic.estimatedMinutes).toBeGreaterThanOrEqual(10);
          expect(topic.explanation.length).toBeGreaterThan(100);
          expect(topic.introduction.length).toBeGreaterThan(30);
        }
      }
    }
  });

  it("uses unique resource slugs and valid collection references", () => {
    const slugs = seedResources.map((resource) => resource.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    const resourceSet = new Set(slugs);
    for (const collection of seedCollections) {
      expect(collection.resourceSlugs.length).toBeGreaterThanOrEqual(3);
      for (const slug of collection.resourceSlugs) {
        expect(resourceSet.has(slug), `${collection.slug}: ${slug}`).toBe(true);
      }
    }
  });

  it("uses absolute https URLs for every resource", () => {
    for (const resource of seedResources) {
      expect(resource.url, resource.slug).toMatch(/^https:\/\//);
    }
  });

  it("ships 10 to 15 Atlas guides with a featured flagship RAG eval guide", () => {
    expect(seedAtlas.length).toBeGreaterThanOrEqual(10);
    expect(seedAtlas.length).toBeLessThanOrEqual(15);
    const slugs = seedAtlas.map((atlas) => atlas.slug);
    expect(new Set(slugs).size).toBe(slugs.length);

    const flagship = seedAtlas.filter((atlas) => atlas.flagship);
    expect(flagship).toHaveLength(1);
    expect(flagship[0]).toMatchObject({
      slug: "production-rag-eval-harness",
      title: "How a production RAG eval harness works",
      resourceSlug: "deepeval",
      featured: true,
    });

    const resources = new Map(
      seedResources.map((resource) => [resource.slug, resource]),
    );
    for (const atlas of seedAtlas) {
      expect(resources.get(atlas.resourceSlug)?.type, atlas.slug).toBe(
        "github",
      );
    }
  });

  it("gives every Atlas guide 5 ordered files, 3 checkpoints, and valid topics", () => {
    const topicSlugs = new Set(
      seedRoadmaps.flatMap((roadmap) =>
        roadmap.modules.flatMap((module) =>
          module.topics.map((topic) => topic.slug),
        ),
      ),
    );

    for (const atlas of seedAtlas) {
      expect(atlas.files, atlas.slug).toHaveLength(5);
      expect(
        new Set(atlas.files.map((file) => file.path)).size,
        atlas.slug,
      ).toBe(5);
      expect(atlas.checkpoints, atlas.slug).toHaveLength(3);
      for (const checkpoint of atlas.checkpoints) {
        expect(checkpoint.options.length).toBeGreaterThanOrEqual(2);
        expect(checkpoint.options.length).toBeLessThanOrEqual(6);
        expect(checkpoint.correctIndex).toBeGreaterThanOrEqual(0);
        expect(checkpoint.correctIndex).toBeLessThan(checkpoint.options.length);
      }
      expect(atlas.topicSlugs.length, atlas.slug).toBeGreaterThan(0);
      for (const topicSlug of atlas.topicSlugs) {
        expect(topicSlugs.has(topicSlug), `${atlas.slug}: ${topicSlug}`).toBe(
          true,
        );
      }
      expect(atlas.mission.title.length).toBeGreaterThan(5);
      expect(atlas.mission.steps.length).toBeGreaterThan(0);
      expect(atlas.architectureMarkdown.length).toBeGreaterThan(400);
    }
  });

  it("uses ASCII punctuation only in Atlas copy", () => {
    const serialized = JSON.stringify(seedAtlas);
    expect(serialized).not.toMatch(/[\u2013\u2014\u2018\u2019\u201c\u201d]/);
  });
});
