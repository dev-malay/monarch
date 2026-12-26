import type { MetadataRoute } from "next";
import { eq, asc, isNotNull } from "drizzle-orm";
import { getDb } from "@/db";
import { articles, atlas, resources, roadmaps, topics, user } from "@/db/schema";
import { roadmapGroups } from "@/config/roadmaps";
import { site } from "@/config/site";
import { seedCollections } from "@/db/seed/collections";

export const dynamic = "force-dynamic";

const staticRoutes = [
  "",
  "/roadmaps",
  "/library",
  "/github",
  "/atlas",
  "/videos",
  "/blog",
  "/compare",
  "/faq",
  "/support",
  "/testimonials",
  "/stats",
  "/search",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = getDb();
  const [
    roadmapRows,
    topicRows,
    resourceRows,
    articleRows,
    atlasRows,
    profileRows,
  ] = await Promise.all([
    db
      .select({ slug: roadmaps.slug, updatedAt: roadmaps.updatedAt })
      .from(roadmaps)
      .where(eq(roadmaps.published, true))
      .orderBy(asc(roadmaps.sortOrder)),
    db.select({ slug: topics.slug }).from(topics),
    db
      .select({ slug: resources.slug, type: resources.type, updatedAt: resources.updatedAt })
      .from(resources)
      .where(eq(resources.published, true)),
    db
      .select({ slug: articles.slug, updatedAt: articles.updatedAt })
      .from(articles)
      .where(eq(articles.published, true)),
    db
      .select({ slug: atlas.slug, updatedAt: atlas.updatedAt })
      .from(atlas)
      .where(eq(atlas.published, true)),
    db
      .select({ username: user.username })
      .from(user)
      .where(isNotNull(user.username)),
  ]);

  const entries: MetadataRoute.Sitemap = staticRoutes.map((path) => ({
    url: `${site.url}${path}`,
    changeFrequency:
      path === "" || path === "/library" || path === "/atlas"
        ? "weekly"
        : "monthly",
    priority:
      path === ""
        ? 1
        : path === "/roadmaps" || path === "/library" || path === "/atlas"
          ? 0.9
          : 0.6,
  }));

  for (const roadmap of roadmapRows) {
    entries.push({
      url: `${site.url}/roadmaps/${roadmap.slug}`,
      lastModified: roadmap.updatedAt,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }
  for (const group of roadmapGroups) {
    const groupRoadmaps = roadmapRows.filter((roadmap) =>
      group.tracks.includes(roadmap.slug),
    );
    if (groupRoadmaps.length === 0) continue;
    const lastModified = new Date(
      Math.max(...groupRoadmaps.map((roadmap) => roadmap.updatedAt.getTime())),
    );
    entries.push({
      url: `${site.url}/roadmaps/${group.slug}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }
  for (const topic of topicRows) {
    entries.push({
      url: `${site.url}/topics/${topic.slug}`,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }
  for (const resource of resourceRows) {
    const base = resource.type === "github" ? "/github" : "/library";
    entries.push({
      url: `${site.url}${base}/${resource.slug}`,
      lastModified: resource.updatedAt,
      changeFrequency: "monthly",
      priority: 0.5,
    });
  }
  for (const article of articleRows) {
    entries.push({
      url: `${site.url}/blog/${article.slug}`,
      lastModified: article.updatedAt,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }
  for (const atlas of atlasRows) {
    entries.push({
      url: `${site.url}/atlas/${atlas.slug}`,
      lastModified: atlas.updatedAt,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }
  for (const profile of profileRows) {
    if (!profile.username) continue;
    entries.push({
      url: `${site.url}/u/${profile.username}`,
      changeFrequency: "monthly",
      priority: 0.3,
    });
  }
  for (const collection of seedCollections) {
    entries.push({
      url: `${site.url}/library/collections/${collection.slug}`,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  return entries;
}
