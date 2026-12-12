import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  articles,
  categories,
  companies,
  faqs,
  featuredCollectionResources,
  featuredCollections,
  resources,
  sponsors,
  testimonials,
} from "@/db/schema";
import type { ResourceCardData } from "./roadmaps";

export type ArticleKind = "editorial" | "comparison" | "student" | "guide";

export type ArticleSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  kind: ArticleKind;
  category: string;
  tags: string[];
  readingMinutes: number;
  coverImage: string | null;
  featured: boolean;
  publishedAt: Date;
};

function parseTags(value: string | null) {
  return value
    ? value
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];
}

export async function listArticles(options: {
  kind?: ArticleKind;
  q?: string;
  page?: number;
  perPage?: number;
  featured?: boolean;
} = {}) {
  const db = getDb();
  const page = Math.max(1, options.page ?? 1);
  const perPage = Math.min(24, Math.max(1, options.perPage ?? 9));
  const conditions = [eq(articles.published, true)];
  if (options.kind) conditions.push(eq(articles.kind, options.kind));
  if (options.featured) conditions.push(eq(articles.featured, true));
  if (options.q?.trim()) {
    const like = `%${options.q.trim().replaceAll("%", "").replaceAll("_", "")}%`;
    conditions.push(
      or(
        ilike(articles.title, like),
        ilike(articles.excerpt, like),
        ilike(articles.category, like),
      )!,
    );
  }
  const where = and(...conditions);

  const [rows, countRows] = await Promise.all([
    db
      .select({
        id: articles.id,
        slug: articles.slug,
        title: articles.title,
        excerpt: articles.excerpt,
        author: articles.author,
        kind: articles.kind,
        category: articles.category,
        tags: articles.tags,
        readingMinutes: articles.readingMinutes,
        coverImage: articles.coverImage,
        featured: articles.featured,
        publishedAt: articles.publishedAt,
      })
      .from(articles)
      .where(where)
      .orderBy(desc(articles.publishedAt), desc(articles.createdAt))
      .limit(perPage)
      .offset((page - 1) * perPage),
    db.select({ count: sql<number>`count(*)::int` }).from(articles).where(where),
  ]);

  const total = countRows[0]?.count ?? 0;
  return {
    items: rows.map((row) => ({
      ...row,
      kind: row.kind as ArticleKind,
      tags: parseTags(row.tags),
    })) satisfies ArticleSummary[],
    total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function getArticleBySlug(slug: string) {
  const db = getDb();
  const [article] = await db
    .select()
    .from(articles)
    .where(and(eq(articles.slug, slug), eq(articles.published, true)))
    .limit(1);
  if (!article) return null;
  const related = await db
    .select({
      slug: articles.slug,
      title: articles.title,
      excerpt: articles.excerpt,
      kind: articles.kind,
      readingMinutes: articles.readingMinutes,
      publishedAt: articles.publishedAt,
    })
    .from(articles)
    .where(
      and(
        eq(articles.published, true),
        eq(articles.kind, article.kind),
        sql`${articles.id} <> ${article.id}`,
      ),
    )
    .orderBy(desc(articles.publishedAt))
    .limit(3);
  return {
    article: {
      ...article,
      kind: article.kind as ArticleKind,
      tags: parseTags(article.tags),
      content: article.content,
    },
    related,
  };
}

export async function getLatestArticles(limit = 3, kind?: ArticleKind) {
  const result = await listArticles({ perPage: limit, kind });
  return result.items;
}

export async function listCompanies(options: { category?: string; q?: string } = {}) {
  const db = getDb();
  const conditions = [eq(companies.published, true)];
  if (options.category) conditions.push(eq(companies.category, options.category as never));
  if (options.q?.trim()) {
    const like = `%${options.q.trim().replaceAll("%", "").replaceAll("_", "")}%`;
    conditions.push(
      or(
        ilike(companies.name, like),
        ilike(companies.description, like),
        ilike(companies.industry, like),
        ilike(companies.notes, like),
      )!,
    );
  }
  return db
    .select()
    .from(companies)
    .where(and(...conditions))
    .orderBy(asc(companies.name));
}

export async function getCompanyCountsByCategory() {
  const db = getDb();
  return db
    .select({ category: companies.category, count: sql<number>`count(*)::int` })
    .from(companies)
    .where(eq(companies.published, true))
    .groupBy(companies.category);
}

export async function getPublishedFaqs() {
  const db = getDb();
  return db
    .select()
    .from(faqs)
    .where(eq(faqs.published, true))
    .orderBy(asc(faqs.sortOrder));
}

export type FeaturedCollectionSummary = {
  id: string;
  slug: string;
  title: string;
  description: string;
  count: number;
  cover: ResourceCardData | null;
};

export async function listFeaturedCollections(): Promise<FeaturedCollectionSummary[]> {
  const db = getDb();
  const collections = await db
    .select()
    .from(featuredCollections)
    .where(eq(featuredCollections.published, true))
    .orderBy(asc(featuredCollections.sortOrder));

  const results: FeaturedCollectionSummary[] = [];
  for (const collection of collections) {
    const items = await db
      .select({
        id: resources.id,
        slug: resources.slug,
        title: resources.title,
        description: resources.description,
        url: resources.url,
        source: resources.source,
        type: resources.type,
        difficulty: resources.difficulty,
        language: resources.language,
        featured: resources.featured,
        duration: resources.duration,
        creator: resources.creator,
        thumbnailUrl: resources.thumbnailUrl,
        githubOwner: resources.githubOwner,
        githubRepo: resources.githubRepo,
        githubStars: resources.githubStars,
        githubLanguage: resources.githubLanguage,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(featuredCollectionResources)
      .innerJoin(resources, eq(featuredCollectionResources.resourceId, resources.id))
      .leftJoin(categories, eq(resources.categoryId, categories.id))
      .where(eq(featuredCollectionResources.collectionId, collection.id))
      .orderBy(asc(featuredCollectionResources.sortOrder))
      .limit(10);
    results.push({
      id: collection.id,
      slug: collection.slug,
      title: collection.title,
      description: collection.description,
      count: items.length,
      cover: items[0] ? { ...items[0], bookmarked: false } : null,
    });
  }
  return results;
}

export async function getFeaturedCollectionBySlug(slug: string) {
  const db = getDb();
  const [collection] = await db
    .select()
    .from(featuredCollections)
    .where(
      and(
        eq(featuredCollections.slug, slug),
        eq(featuredCollections.published, true),
      ),
    )
    .limit(1);
  if (!collection) return null;
  const items = await db
    .select({
      id: resources.id,
      slug: resources.slug,
      title: resources.title,
      description: resources.description,
      url: resources.url,
      source: resources.source,
      type: resources.type,
      difficulty: resources.difficulty,
      language: resources.language,
      featured: resources.featured,
      duration: resources.duration,
      creator: resources.creator,
      thumbnailUrl: resources.thumbnailUrl,
      githubOwner: resources.githubOwner,
      githubRepo: resources.githubRepo,
      githubStars: resources.githubStars,
      githubLanguage: resources.githubLanguage,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(featuredCollectionResources)
    .innerJoin(resources, eq(featuredCollectionResources.resourceId, resources.id))
    .leftJoin(categories, eq(resources.categoryId, categories.id))
    .where(
      and(
        eq(featuredCollectionResources.collectionId, collection.id),
        eq(resources.published, true),
      ),
    )
    .orderBy(asc(featuredCollectionResources.sortOrder));
  return {
    collection,
    resources: items.map((item) => ({ ...item, bookmarked: false })),
  };
}

export async function getPublishedTestimonials() {
  const db = getDb();
  return db
    .select()
    .from(testimonials)
    .where(eq(testimonials.published, true))
    .orderBy(desc(testimonials.createdAt));
}

export async function getArchivedTestimonials() {
  const db = getDb();
  return db
    .select()
    .from(testimonials)
    .where(eq(testimonials.published, false))
    .orderBy(desc(testimonials.createdAt));
}

export async function getPublishedSponsors() {
  const db = getDb();
  return db
    .select()
    .from(sponsors)
    .where(eq(sponsors.published, true))
    .orderBy(asc(sponsors.sortOrder));
}
