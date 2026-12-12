import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { resources } from "@/db/schema";
import { getEnv } from "@/lib/env";

type GithubRepoPayload = {
  stargazers_count: number;
  language: string | null;
  topics?: string[];
  description: string | null;
};

const CACHE_MS = 1000 * 60 * 60 * 12;

export async function refreshGithubResource(resourceId: string) {
  const db = getDb();
  const [resource] = await db
    .select()
    .from(resources)
    .where(eq(resources.id, resourceId))
    .limit(1);
  if (!resource?.githubOwner || !resource.githubRepo) return null;
  if (
    resource.githubFetchedAt &&
    Date.now() - resource.githubFetchedAt.getTime() < CACHE_MS
  ) {
    return resource;
  }

  const env = getEnv();
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "monarch-platform",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  }

  const response = await fetch(
    `https://api.github.com/repos/${resource.githubOwner}/${resource.githubRepo}`,
    { headers, next: { revalidate: 60 * 60 * 12 } },
  );

  if (response.status === 403 || response.status === 429) {
    return resource;
  }
  if (!response.ok) {
    return resource;
  }

  const payload = (await response.json()) as GithubRepoPayload;
  const [updated] = await db
    .update(resources)
    .set({
      githubStars: payload.stargazers_count,
      githubLanguage: payload.language,
      githubTopics: payload.topics?.join(",") ?? null,
      githubFetchedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(resources.id, resource.id))
    .returning();
  return updated ?? resource;
}

export async function refreshStaleGithubResources(limit = 8) {
  const db = getDb();
  const stale = await db
    .select()
    .from(resources)
    .where(eq(resources.type, "github"));
  const due = stale
    .filter((item) => {
      if (!item.githubOwner || !item.githubRepo) return false;
      if (!item.githubFetchedAt) return true;
      return Date.now() - item.githubFetchedAt.getTime() >= CACHE_MS;
    })
    .slice(0, limit);

  for (const item of due) {
    await refreshGithubResource(item.id);
  }
}
