"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import {
  articles,
  categories,
  companies,
  faqs,
  resourceTags,
  resources,
  sponsors,
  tags,
  testimonials,
} from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";
import { parseGithubUrl, searchDocument, slugify } from "@/lib/utils";
import {
  adminArticleSchema,
  adminCompanySchema,
  adminFaqSchema,
  adminResourceSchema,
  adminSponsorSchema,
} from "@/lib/validation";

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function checked(formData: FormData, key: string) {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function favicon(url: string) {
  try {
    const host = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${host}&sz=128`;
  } catch {
    return null;
  }
}

async function slugTaken(
  kind: "resource" | "article" | "company",
  slug: string,
  currentId?: string,
) {
  const db = getDb();
  const table = kind === "resource" ? resources : kind === "article" ? articles : companies;
  const [row] = await db
    .select({ id: table.id })
    .from(table)
    .where(eq(table.slug, slug))
    .limit(1);
  return Boolean(row && row.id !== currentId);
}

async function syncResourceTags(resourceId: string, raw: string) {
  const db = getDb();
  await db.delete(resourceTags).where(eq(resourceTags.resourceId, resourceId));
  const names = Array.from(
    new Set(
      raw
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 12),
    ),
  );
  for (const name of names) {
    const tagSlug = slugify(name);
    if (!tagSlug) continue;
    await db
      .insert(tags)
      .values({ id: `tag_${tagSlug}`, slug: tagSlug, name })
      .onConflictDoNothing();
    await db
      .insert(resourceTags)
      .values({ resourceId, tagId: `tag_${tagSlug}` })
      .onConflictDoNothing();
  }
}

export async function createResourceAction(formData: FormData) {
  await requireAdmin();
  const parsed = adminResourceSchema.safeParse({
    title: text(formData, "title"),
    slug: text(formData, "slug"),
    description: text(formData, "description"),
    url: text(formData, "url"),
    source: text(formData, "source"),
    type: text(formData, "type"),
    categoryId: text(formData, "categoryId"),
    difficulty: text(formData, "difficulty"),
    language: text(formData, "language"),
    creator: text(formData, "creator"),
    duration: text(formData, "duration"),
    tags: text(formData, "tags"),
  });
  if (!parsed.success) {
    fail("/admin/resources/new", parsed.error.issues[0]?.message ?? "Check the form.");
  }
  const slug = slugify(parsed.data.slug || parsed.data.title);
  if (!slug) fail("/admin/resources/new", "Could not derive a URL slug.");
  if (await slugTaken("resource", slug)) {
    fail("/admin/resources/new", "That slug is already used.");
  }
  const categoryId = parsed.data.categoryId || null;
  if (categoryId) {
    const [category] = await getDb()
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1);
    if (!category) fail("/admin/resources/new", "Choose a valid category.");
  }
  const github = parsed.data.type === "github" ? parseGithubUrl(parsed.data.url) : null;
  const evalPublished = checked(formData, "published");
  const now = new Date();

  try {
    const [created] = await getDb()
      .insert(resources)
      .values({
        id: crypto.randomUUID(),
        slug,
        title: parsed.data.title,
        description: parsed.data.description,
        url: parsed.data.url,
        source: parsed.data.source || null,
        type: parsed.data.type,
        categoryId,
        difficulty: parsed.data.difficulty,
        language: parsed.data.language,
        featured: checked(formData, "featured"),
        published: evalPublished,
        creator: parsed.data.creator || null,
        duration: parsed.data.duration || null,
        githubOwner: github?.owner ?? null,
        githubRepo: github?.repo ?? null,
        searchText: searchDocument(
          parsed.data.title,
          parsed.data.description,
          parsed.data.source,
          parsed.data.creator,
          parsed.data.type.replaceAll("_", " "),
          parsed.data.tags,
        ),
        updatedAt: now,
      })
      .returning({ id: resources.id });
    if (!created) throw new Error("Resource insert returned no row");
    await syncResourceTags(created.id, parsed.data.tags ?? "");
  } catch (cause) {
    console.error("createResourceAction", cause);
    fail("/admin/resources/new", "Could not create that resource.");
  }

  revalidatePath("/", "layout");
  redirect("/admin/resources?notice=Resource created.");
}

export async function updateResourceAction(id: string, formData: FormData) {
  await requireAdmin();
  const db = getDb();
  const [existing] = await db
    .select({ id: resources.id })
    .from(resources)
    .where(eq(resources.id, id))
    .limit(1);
  if (!existing) fail("/admin/resources", "Resource not found.");

  const parsed = adminResourceSchema.safeParse({
    title: text(formData, "title"),
    slug: text(formData, "slug"),
    description: text(formData, "description"),
    url: text(formData, "url"),
    source: text(formData, "source"),
    type: text(formData, "type"),
    categoryId: text(formData, "categoryId"),
    difficulty: text(formData, "difficulty"),
    language: text(formData, "language"),
    creator: text(formData, "creator"),
    duration: text(formData, "duration"),
    tags: text(formData, "tags"),
  });
  if (!parsed.success) {
    fail(
      `/admin/resources/${id}`,
      parsed.error.issues[0]?.message ?? "Check the form.",
    );
  }
  const slug = slugify(parsed.data.slug || parsed.data.title);
  if (!slug) fail(`/admin/resources/${id}`, "Could not derive a URL slug.");
  if (await slugTaken("resource", slug, id)) {
    fail(`/admin/resources/${id}`, "That slug is already used.");
  }
  const categoryId = parsed.data.categoryId || null;
  const github = parsed.data.type === "github" ? parseGithubUrl(parsed.data.url) : null;

  try {
    await db
      .update(resources)
      .set({
        slug,
        title: parsed.data.title,
        description: parsed.data.description,
        url: parsed.data.url,
        source: parsed.data.source || null,
        type: parsed.data.type,
        categoryId,
        difficulty: parsed.data.difficulty,
        language: parsed.data.language,
        featured: checked(formData, "featured"),
        published: checked(formData, "published"),
        creator: parsed.data.creator || null,
        duration: parsed.data.duration || null,
        githubOwner: github?.owner ?? null,
        githubRepo: github?.repo ?? null,
        searchText: searchDocument(
          parsed.data.title,
          parsed.data.description,
          parsed.data.source,
          parsed.data.creator,
          parsed.data.type.replaceAll("_", " "),
          parsed.data.tags,
        ),
        updatedAt: new Date(),
      })
      .where(eq(resources.id, id));
    await syncResourceTags(id, parsed.data.tags ?? "");
  } catch (cause) {
    console.error("updateResourceAction", cause);
    fail(`/admin/resources/${id}`, "Could not update that resource.");
  }
  revalidatePath("/", "layout");
  redirect("/admin/resources?notice=Resource updated.");
}

export async function deleteResourceAction(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id");
  if (!id) redirect("/admin/resources");
  await getDb().delete(resources).where(eq(resources.id, id));
  revalidatePath("/", "layout");
  redirect("/admin/resources?notice=Resource deleted.");
}

export async function createArticleAction(formData: FormData) {
  await requireAdmin();
  const parsed = adminArticleSchema.safeParse({
    title: text(formData, "title"),
    slug: text(formData, "slug"),
    excerpt: text(formData, "excerpt"),
    content: text(formData, "content"),
    kind: text(formData, "kind"),
    category: text(formData, "category"),
    tags: text(formData, "tags"),
    readingMinutes: text(formData, "readingMinutes"),
  });
  if (!parsed.success) {
    fail("/admin/articles/new", parsed.error.issues[0]?.message ?? "Check the form.");
  }
  const slug = slugify(parsed.data.slug || parsed.data.title);
  if (!slug) fail("/admin/articles/new", "Could not derive a URL slug.");
  if (await slugTaken("article", slug)) {
    fail("/admin/articles/new", "That slug is already used.");
  }
  const now = new Date();
  try {
    await getDb().insert(articles).values({
      id: crypto.randomUUID(),
      slug,
      title: parsed.data.title,
      excerpt: parsed.data.excerpt,
      content: parsed.data.content,
      author: "Monarch Editorial",
      kind: parsed.data.kind,
      category: parsed.data.category,
      tags: parsed.data.tags || null,
      readingMinutes: parsed.data.readingMinutes,
      featured: checked(formData, "featured"),
      published: checked(formData, "published"),
      publishedAt: now,
      searchText: searchDocument(
        parsed.data.title,
        parsed.data.excerpt,
        parsed.data.content,
        parsed.data.category,
        parsed.data.tags,
      ),
      updatedAt: now,
    });
  } catch (cause) {
    console.error("createArticleAction", cause);
    fail("/admin/articles/new", "Could not create that article.");
  }
  revalidatePath("/", "layout");
  redirect("/admin/articles?notice=Article created.");
}

export async function updateArticleAction(id: string, formData: FormData) {
  await requireAdmin();
  const db = getDb();
  const [existing] = await db
    .select({ id: articles.id })
    .from(articles)
    .where(eq(articles.id, id))
    .limit(1);
  if (!existing) fail("/admin/articles", "Article not found.");
  const parsed = adminArticleSchema.safeParse({
    title: text(formData, "title"),
    slug: text(formData, "slug"),
    excerpt: text(formData, "excerpt"),
    content: text(formData, "content"),
    kind: text(formData, "kind"),
    category: text(formData, "category"),
    tags: text(formData, "tags"),
    readingMinutes: text(formData, "readingMinutes"),
  });
  if (!parsed.success) {
    fail(
      `/admin/articles/${id}`,
      parsed.error.issues[0]?.message ?? "Check the form.",
    );
  }
  const slug = slugify(parsed.data.slug || parsed.data.title);
  if (!slug) fail(`/admin/articles/${id}`, "Could not derive a URL slug.");
  if (await slugTaken("article", slug, id)) {
    fail(`/admin/articles/${id}`, "That slug is already used.");
  }
  try {
    await db
      .update(articles)
      .set({
        slug,
        title: parsed.data.title,
        excerpt: parsed.data.excerpt,
        content: parsed.data.content,
        kind: parsed.data.kind,
        category: parsed.data.category,
        tags: parsed.data.tags || null,
        readingMinutes: parsed.data.readingMinutes,
        featured: checked(formData, "featured"),
        published: checked(formData, "published"),
        searchText: searchDocument(
          parsed.data.title,
          parsed.data.excerpt,
          parsed.data.content,
          parsed.data.category,
          parsed.data.tags,
        ),
        updatedAt: new Date(),
      })
      .where(eq(articles.id, id));
  } catch (cause) {
    console.error("updateArticleAction", cause);
    fail(`/admin/articles/${id}`, "Could not update that article.");
  }
  revalidatePath("/", "layout");
  redirect("/admin/articles?notice=Article updated.");
}

export async function deleteArticleAction(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id");
  if (!id) redirect("/admin/articles");
  await getDb().delete(articles).where(eq(articles.id, id));
  revalidatePath("/", "layout");
  redirect("/admin/articles?notice=Article deleted.");
}

export async function createCompanyAction(formData: FormData) {
  await requireAdmin();
  const parsed = adminCompanySchema.safeParse({
    name: text(formData, "name"),
    slug: text(formData, "slug"),
    description: text(formData, "description"),
    website: text(formData, "website"),
    logoUrl: text(formData, "logoUrl"),
    category: text(formData, "category"),
    industry: text(formData, "industry"),
    notes: text(formData, "notes"),
  });
  if (!parsed.success) {
    fail("/admin/companies/new", parsed.error.issues[0]?.message ?? "Check the form.");
  }
  const slug = slugify(parsed.data.slug || parsed.data.name);
  if (!slug) fail("/admin/companies/new", "Could not derive a URL slug.");
  if (await slugTaken("company", slug)) {
    fail("/admin/companies/new", "That slug is already used.");
  }
  try {
    await getDb().insert(companies).values({
      id: crypto.randomUUID(),
      slug,
      name: parsed.data.name,
      description: parsed.data.description,
      website: parsed.data.website,
      logoUrl: parsed.data.logoUrl || favicon(parsed.data.website),
      category: parsed.data.category,
      industry: parsed.data.industry,
      notes: parsed.data.notes || null,
      published: checked(formData, "published"),
      searchText: searchDocument(
        parsed.data.name,
        parsed.data.description,
        parsed.data.industry,
        parsed.data.notes,
        parsed.data.category.replaceAll("_", " "),
      ),
    });
  } catch (cause) {
    console.error("createCompanyAction", cause);
    fail("/admin/companies/new", "Could not create that company.");
  }
  revalidatePath("/", "layout");
  redirect("/admin/companies?notice=Company created.");
}

export async function updateCompanyAction(id: string, formData: FormData) {
  await requireAdmin();
  const db = getDb();
  const [existing] = await db
    .select({ id: companies.id })
    .from(companies)
    .where(eq(companies.id, id))
    .limit(1);
  if (!existing) fail("/admin/companies", "Company not found.");
  const parsed = adminCompanySchema.safeParse({
    name: text(formData, "name"),
    slug: text(formData, "slug"),
    description: text(formData, "description"),
    website: text(formData, "website"),
    logoUrl: text(formData, "logoUrl"),
    category: text(formData, "category"),
    industry: text(formData, "industry"),
    notes: text(formData, "notes"),
  });
  if (!parsed.success) {
    fail(`/admin/companies/${id}`, parsed.error.issues[0]?.message ?? "Check the form.");
  }
  const slug = slugify(parsed.data.slug || parsed.data.name);
  if (!slug) fail(`/admin/companies/${id}`, "Could not derive a URL slug.");
  if (await slugTaken("company", slug, id)) {
    fail(`/admin/companies/${id}`, "That slug is already used.");
  }
  try {
    await db
      .update(companies)
      .set({
        slug,
        name: parsed.data.name,
        description: parsed.data.description,
        website: parsed.data.website,
        logoUrl: parsed.data.logoUrl || favicon(parsed.data.website),
        category: parsed.data.category,
        industry: parsed.data.industry,
        notes: parsed.data.notes || null,
        published: checked(formData, "published"),
        searchText: searchDocument(
          parsed.data.name,
          parsed.data.description,
          parsed.data.industry,
          parsed.data.notes,
          parsed.data.category.replaceAll("_", " "),
        ),
      })
      .where(eq(companies.id, id));
  } catch (cause) {
    console.error("updateCompanyAction", cause);
    fail(`/admin/companies/${id}`, "Could not update that company.");
  }
  revalidatePath("/", "layout");
  redirect("/admin/companies?notice=Company updated.");
}

export async function deleteCompanyAction(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id");
  if (!id) redirect("/admin/companies");
  await getDb().delete(companies).where(eq(companies.id, id));
  revalidatePath("/", "layout");
  redirect("/admin/companies?notice=Company deleted.");
}

export async function saveFaqAction(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id");
  const parsed = adminFaqSchema.safeParse({
    question: text(formData, "question"),
    answer: text(formData, "answer"),
    sortOrder: text(formData, "sortOrder") || undefined,
  });
  if (!parsed.success) {
    fail("/admin/faqs", parsed.error.issues[0]?.message ?? "Check the FAQ.");
  }
  const values = {
    question: parsed.data.question,
    answer: parsed.data.answer,
    sortOrder: parsed.data.sortOrder ?? 0,
    published: checked(formData, "published"),
  };
  try {
    if (id) {
      await getDb().update(faqs).set(values).where(eq(faqs.id, id));
    } else {
      await getDb()
        .insert(faqs)
        .values({ id: crypto.randomUUID(), ...values });
    }
  } catch (cause) {
    console.error("saveFaqAction", cause);
    fail("/admin/faqs", "Could not save that FAQ.");
  }
  revalidatePath("/faq");
  redirect("/admin/faqs?notice=FAQ saved.");
}

export async function deleteFaqAction(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id");
  if (!id) redirect("/admin/faqs");
  await getDb().delete(faqs).where(eq(faqs.id, id));
  revalidatePath("/faq");
  redirect("/admin/faqs?notice=FAQ deleted.");
}

export async function saveSponsorAction(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id");
  const parsed = adminSponsorSchema.safeParse({
    name: text(formData, "name"),
    url: text(formData, "url"),
    description: text(formData, "description"),
    logoUrl: text(formData, "logoUrl"),
    sortOrder: text(formData, "sortOrder") || undefined,
  });
  if (!parsed.success) {
    fail("/admin/testimonials", parsed.error.issues[0]?.message ?? "Check the sponsor.");
  }
  const values = {
    name: parsed.data.name,
    url: parsed.data.url,
    description: parsed.data.description || null,
    logoUrl: parsed.data.logoUrl || favicon(parsed.data.url),
    sortOrder: parsed.data.sortOrder ?? 0,
    published: checked(formData, "published"),
  };
  try {
    if (id) {
      await getDb().update(sponsors).set(values).where(eq(sponsors.id, id));
    } else {
      await getDb()
        .insert(sponsors)
        .values({ id: crypto.randomUUID(), ...values });
    }
  } catch (cause) {
    console.error("saveSponsorAction", cause);
    fail("/admin/testimonials", "Could not save that sponsor.");
  }
  revalidatePath("/", "layout");
  redirect("/admin/testimonials?notice=Sponsor saved.");
}

export async function deleteSponsorAction(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id");
  if (!id) redirect("/admin/testimonials");
  await getDb().delete(sponsors).where(eq(sponsors.id, id));
  revalidatePath("/", "layout");
  redirect("/admin/testimonials?notice=Sponsor deleted.");
}

export async function moderateTestimonialAction(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id");
  const action = text(formData, "action");
  if (!id) redirect("/admin/testimonials");
  if (action === "approve") {
    await getDb()
      .update(testimonials)
      .set({ published: true })
      .where(and(eq(testimonials.id, id), eq(testimonials.published, false)));
  } else if (action === "unpublish") {
    await getDb()
      .update(testimonials)
      .set({ published: false })
      .where(eq(testimonials.id, id));
  } else if (action === "delete") {
    await getDb().delete(testimonials).where(eq(testimonials.id, id));
  }
  revalidatePath("/testimonials");
  redirect("/admin/testimonials?notice=Testimonial updated.");
}
