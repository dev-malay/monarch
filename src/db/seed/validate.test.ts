import { describe, expect, it } from "vitest";
import { validateSeedContent } from "./validate";
import { seedCategories } from "./categories";
import { seedResources } from "./resources";
import { seedRoadmaps } from "./roadmaps";
import { seedCollections } from "./collections";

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
});
