import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/db";
import * as schema from "@/db/schema";
import { arrangeRoadmapsForDisplay } from "@/config/roadmaps";
import { seedDatabase } from "@/db/seed";
import { seedRoadmaps } from "@/db/seed/roadmaps";
import {
  addToCollection,
  createCollection,
  deleteCollection,
  getCollection,
  getCollectionPickerData,
  isBookmarked,
  isTopicBookmarked,
  listBookmarks,
  listCollections,
  listTopicBookmarks,
  removeFromCollection,
  toggleBookmark,
  toggleTopicBookmark,
  updateCollection,
} from "@/services/bookmarks";
import {
  getDashboardData,
  getProfileByUsername,
  getRoadmapProgress,
  getRoadmapProgressMap,
  toggleTopicCompletion,
} from "@/services/progress";
import {
  getCategoriesWithCounts,
  getGithubLanguages,
  getResourceBySlug,
  getResourceCounts,
  listResources,
} from "@/services/resources";
import { getRoadmapBySlug, getTopicBySlug, listRoadmaps } from "@/services/roadmaps";
import {
  clearSearchHistory,
  recentSearches,
  recordSearch,
  unifiedSearch,
} from "@/services/search";

const globals = globalThis as typeof globalThis & { __monarchDb?: Database };

const FIRST_ROADMAP = seedRoadmaps[0]!;
const FIRST_MODULE = FIRST_ROADMAP.modules[0]!;
const FIRST_TOPIC = FIRST_MODULE.topics[0]!;
const PRIMARY_RESOURCE = FIRST_TOPIC.resourceSlugs[0]!;
const SECOND_RESOURCE = FIRST_TOPIC.resourceSlugs[1]!;

const userA = "user_integration_a";
const userB = "user_integration_b";

let client: PGlite;
let db: Database;

beforeAll(async () => {
  client = new PGlite();
  await client.waitReady;
  db = drizzle(client, { schema }) as unknown as Database;
  globals.__monarchDb = db;

  await migrate(db as Parameters<typeof migrate>[0], {
    migrationsFolder: path.resolve(process.cwd(), "src/db/migrations"),
  });
  await seedDatabase(db);

  await db.insert(schema.user).values([
    {
      id: userA,
      name: "Integration Learner",
      email: "learner-a@monarch.test",
      emailVerified: true,
      username: "integration_learner_a",
      languagePreference: "en",
      role: "user",
    },
    {
      id: userB,
      name: "Second Learner",
      email: "learner-b@monarch.test",
      emailVerified: true,
      username: "integration_learner_b",
      languagePreference: "en",
      role: "user",
    },
  ]);
}, 240_000);

afterAll(async () => {
  delete globals.__monarchDb;
  await client.close();
});

describe("seeded catalogue", () => {
  it("loads all roadmaps with accurate module and topic counts", async () => {
    const roadmaps = await listRoadmaps();
    expect(roadmaps).toHaveLength(7);
    for (const summary of roadmaps) {
      const seed = seedRoadmaps.find((item) => item.slug === summary.slug);
      expect(seed).toBeDefined();
      expect(summary.moduleCount).toBe(seed!.modules.length);
      expect(summary.topicCount).toBe(
        seed!.modules.reduce((sum, module) => sum + module.topics.length, 0),
      );
      expect(summary.totalMinutes).toBeGreaterThan(0);
    }
  });

  it("returns category counts that sum to the published catalogue", async () => {
    const [categories, counts] = await Promise.all([
      getCategoriesWithCounts(),
      getResourceCounts(),
    ]);
    expect(categories).toHaveLength(19);
    expect(categories.reduce((sum, category) => sum + category.count, 0)).toBe(
      counts.resources,
    );
    expect(counts.roadmaps).toBe(7);
    expect(counts.github).toBeGreaterThan(0);
  });

  it("groups related roadmaps into the configured homepage picks", async () => {
    const roadmaps = await listRoadmaps();
    const items = arrangeRoadmapsForDisplay(roadmaps);
    expect(
      items.map((item) =>
        item.kind === "group" ? item.group.slug : item.roadmap.slug,
      ),
    ).toEqual([
      "ai-engineering",
      "machine-learning",
      "llm-engineer",
      "agents-and-infrastructure",
    ]);

    const groups = items.filter((item) => item.kind === "group");
    expect(
      groups.map((item) => item.roadmaps.map((roadmap) => roadmap.slug)),
    ).toEqual([
      ["ai-engineer", "applied-ai-engineer"],
      ["ml-engineer", "deep-learning"],
      ["ai-agent-engineer", "ai-infrastructure-engineer"],
    ]);

    const placed = items.flatMap((item) =>
      item.kind === "group"
        ? item.roadmaps.map((roadmap) => roadmap.slug)
        : [item.roadmap.slug],
    );
    expect(placed.sort()).toEqual(roadmaps.map((roadmap) => roadmap.slug).sort());
  });

  it("lists GitHub languages from seeded repositories", async () => {
    const languages = await getGithubLanguages();
    expect(languages.length).toBeGreaterThan(0);
    expect([...languages].sort()).toEqual(languages);
  });

  it("loads roadmap detail with ordered modules and resources", async () => {
    const detail = await getRoadmapBySlug(FIRST_ROADMAP.slug);
    expect(detail).not.toBeNull();
    expect(detail!.modules.length).toBe(FIRST_ROADMAP.modules.length);
    expect(detail!.progress).toEqual({
      total: detail!.roadmap.topicCount,
      completed: 0,
      percent: 0,
    });
    const firstTopic = detail!.modules[0]!.topics[0]!;
    expect(firstTopic.slug).toBe(FIRST_TOPIC.slug);
    expect(firstTopic.resources.length).toBeGreaterThan(0);
    expect(firstTopic.resources[0]!.url).toMatch(/^https:\/\//);
  });

  it("returns null for unknown and retired roadmaps and topics", async () => {
    expect(await getRoadmapBySlug("does-not-exist")).toBeNull();
    expect(await getRoadmapBySlug("data-science")).toBeNull();
    expect(await getTopicBySlug("does-not-exist")).toBeNull();
  });
});

describe("resource discovery", () => {
  it("paginates and filters the library", async () => {
    const page = await listResources({ perPage: 5, page: 2 });
    expect(page.items).toHaveLength(5);
    expect(page.page).toBe(2);
    expect(page.totalPages).toBeGreaterThan(1);

    const github = await listResources({ type: "github", perPage: 50 });
    expect(github.items.length).toBeGreaterThan(0);
    expect(github.items.every((item) => item.type === "github")).toBe(true);

    const category = await listResources({ category: "llms", perPage: 50 });
    expect(category.items.length).toBeGreaterThan(0);
    expect(category.items.every((item) => item.categorySlug === "llms")).toBe(true);

    const hindi = await listResources({ language: "hi" });
    expect(hindi.total).toBe(0);
  });

  it("sorts repositories by stars with nulls last", async () => {
    const result = await listResources({ type: "github", sort: "stars", perPage: 48 });
    const stars = result.items
      .map((item) => item.githubStars)
      .filter((value): value is number => value !== null);
    expect(stars).toEqual([...stars].sort((a, b) => b - a));
  });

  it("searches resources case-insensitively", async () => {
    const result = await listResources({ q: "transformer", perPage: 50 });
    expect(result.total).toBeGreaterThan(0);
    expect(
      result.items.every((item) =>
        `${item.title} ${item.description}`.toLowerCase().includes("transformer"),
      ),
    ).toBe(true);
  });

  it("loads resource detail with related topics and category peers", async () => {
    const detail = await getResourceBySlug(PRIMARY_RESOURCE);
    expect(detail).not.toBeNull();
    expect(detail!.resource.slug).toBe(PRIMARY_RESOURCE);
    expect(detail!.relatedTopics.length).toBeGreaterThan(0);
    expect(detail!.relatedTopics[0]!.slug).not.toBe("");
    expect(detail!.tags.length).toBeGreaterThan(0);
    expect(detail!.relatedResources.length).toBeGreaterThan(0);
    expect(detail!.relatedResources.every((item) => item.slug !== PRIMARY_RESOURCE)).toBe(
      true,
    );
  });
});

describe("unified search", () => {
  it("finds matches across content types", async () => {
    const result = await unifiedSearch("transformer");
    expect(result.total).toBeGreaterThan(0);
    expect(
      result.resources.length +
        result.topics.length +
        result.modules.length +
        result.roadmaps.length +
        result.articles.length,
    ).toBe(result.total);
  });

  it("returns an empty result for a blank query", async () => {
    const result = await unifiedSearch("   ");
    expect(result.total).toBe(0);
  });

  it("records, deduplicates, and clears search history", async () => {
    await recordSearch(userA, "retrieval");
    await recordSearch(userA, "agents");
    await recordSearch(userA, "retrieval");
    const history = await recentSearches(userA);
    expect(history.map((item) => item.query)).toEqual(["retrieval", "agents"]);

    await clearSearchHistory(userA);
    expect(await recentSearches(userA)).toEqual([]);
  });
});

describe("bookmarks and collections", () => {
  it("toggles resource bookmarks and reports saved state", async () => {
    const resourceId = `res_${PRIMARY_RESOURCE}`;
    expect(await isBookmarked(userA, resourceId)).toBe(false);
    expect(await toggleBookmark(userA, resourceId)).toEqual({ bookmarked: true });
    expect(await isBookmarked(userA, resourceId)).toBe(true);

    const saved = await listBookmarks(userA);
    expect(saved.some((item) => item.slug === PRIMARY_RESOURCE)).toBe(true);

    expect(await toggleBookmark(userA, resourceId)).toEqual({ bookmarked: false });
    expect(await isBookmarked(userA, resourceId)).toBe(false);
  });

  it("rejects bookmarking an unknown resource", async () => {
    await expect(toggleBookmark(userA, "res_missing")).rejects.toThrow(
      "Resource not found",
    );
  });

  it("toggles topic bookmarks", async () => {
    const topicId = `topic_${FIRST_TOPIC.slug}`;
    expect(await isTopicBookmarked(userA, topicId)).toBe(false);
    expect(await toggleTopicBookmark(userA, topicId)).toEqual({ bookmarked: true });
    expect(await isTopicBookmarked(userA, topicId)).toBe(true);
    const saved = await listTopicBookmarks(userA);
    expect(saved.some((item) => item.topic.slug === FIRST_TOPIC.slug)).toBe(true);
    await toggleTopicBookmark(userA, topicId);
  });

  it("creates, updates, populates, and deletes a collection", async () => {
    const collection = await createCollection(userA, "Evaluation reading", "Evals");
    expect(collection).toBeDefined();

    const resourceId = `res_${PRIMARY_RESOURCE}`;
    await addToCollection(userA, collection!.id, resourceId);
    await addToCollection(userA, collection!.id, resourceId);

    const detail = await getCollection(userA, collection!.id);
    expect(detail).not.toBeNull();
    expect(detail!.resources.map((item) => item.slug)).toEqual([PRIMARY_RESOURCE]);

    const picker = await getCollectionPickerData(userA, resourceId);
    expect(picker.find((item) => item.id === collection!.id)?.contains).toBe(true);

    const summaries = await listCollections(userA);
    expect(summaries.find((item) => item.id === collection!.id)?.count).toBe(1);

    await updateCollection(userA, collection!.id, {
      title: "Evaluation reading list",
      description: "",
    });
    const updated = await getCollection(userA, collection!.id);
    expect(updated!.collection.title).toBe("Evaluation reading list");
    expect(updated!.collection.description).toBeNull();

    await removeFromCollection(userA, collection!.id, resourceId);
    const emptied = await getCollection(userA, collection!.id);
    expect(emptied!.resources).toHaveLength(0);

    await expect(
      updateCollection(userB, collection!.id, { title: "Not mine" }),
    ).rejects.toThrow("Collection not found");

    await deleteCollection(userA, collection!.id);
    expect(await getCollection(userA, collection!.id)).toBeNull();
  });

  it("refuses collection operations across users", async () => {
    const collection = await createCollection(userB, "Private list");
    const resourceId = `res_${SECOND_RESOURCE}`;
    await expect(
      addToCollection(userA, collection!.id, resourceId),
    ).rejects.toThrow("Collection not found");
    await deleteCollection(userB, collection!.id);
  });
});

describe("learning progress", () => {
  it("tracks topic completion and roadmap progress", async () => {
    const topicId = `topic_${FIRST_TOPIC.slug}`;
    const roadmapId = `roadmap_${FIRST_ROADMAP.slug}`;
    const roadmaps = await listRoadmaps();

    expect((await getRoadmapProgressMap(userB, roadmaps)).size).toBe(0);

    const initial = await getRoadmapProgress(userA, roadmapId);
    expect(initial.completed).toBe(0);
    expect(initial.percent).toBe(0);

    const after = await toggleTopicCompletion(userA, topicId, true);
    expect(after.completed).toBe(1);
    expect(after.percent).toBe(Math.round((1 / after.total) * 100));

    const progressMap = await getRoadmapProgressMap(userA, roadmaps);
    expect(progressMap.size).toBe(1);
    expect(progressMap.get(FIRST_ROADMAP.slug)).toEqual({
      completed: 1,
      total: after.total,
      percent: after.percent,
    });

    const detail = await getRoadmapBySlug(FIRST_ROADMAP.slug, userA);
    expect(detail!.progress.completed).toBe(1);
    expect(detail!.lastTopicSlug).toBe(FIRST_TOPIC.slug);
    expect(detail!.modules[0]!.topics[0]!.completed).toBe(true);

    const topic = await getTopicBySlug(FIRST_TOPIC.slug, userA);
    expect(topic!.completed).toBe(true);

    const dashboard = await getDashboardData(userA);
    expect(dashboard.stats.completedTopics).toBe(1);
    expect(dashboard.stats.startedRoadmaps).toBe(1);
    expect(dashboard.activeRoadmaps[0]!.slug).toBe(FIRST_ROADMAP.slug);
    expect(dashboard.streak).toBeGreaterThanOrEqual(1);
    expect(dashboard.activity).toHaveLength(7);

    // Starting a second topic does not inflate the completed count.
    const secondTopic = FIRST_MODULE.topics[1]!;
    await toggleTopicCompletion(userA, `topic_${secondTopic.slug}`, false);
    await toggleTopicCompletion(userA, `topic_${FIRST_TOPIC.slug}`, false);
    const reset = await getRoadmapProgress(userA, roadmapId);
    expect(reset.completed).toBe(0);
    const resetMap = await getRoadmapProgressMap(userA, roadmaps);
    expect(resetMap.get(FIRST_ROADMAP.slug)).toEqual({
      completed: 0,
      total: after.total,
      percent: 0,
    });
  });

  it("rejects progress for an unknown topic", async () => {
    await expect(
      toggleTopicCompletion(userA, "topic_missing", true),
    ).rejects.toThrow("Topic not found");
  });

  it("loads a public profile with real progress statistics", async () => {
    const profile = await getProfileByUsername("integration_learner_a");
    expect(profile).not.toBeNull();
    expect(profile!.profile.name).toBe("Integration Learner");
    expect(profile!.stats.completedTopics).toBe(0);
    expect(profile!.stats.roadmapsStarted).toBe(1);
    expect(await getProfileByUsername("missing_user")).toBeNull();
  });
});
