import { z } from "zod";

const trimmed = (schema: z.ZodString) => z.preprocess(
  (value) => (typeof value === "string" ? value.trim() : value),
  schema,
);

export const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8).max(128),
});

const usernameSchema = trimmed(z)
  .min(3)
  .max(32)
  .regex(/^[a-z0-9_]+$/i, "Use letters, numbers, and underscores");

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  username: usernameSchema,
  bio: z.string().trim().max(280),
  languagePreference: z.enum(["en", "en-hi"]),
});

export const collectionSchema = z.object({
  title: z.string().trim().min(2).max(80),
  description: z.string().trim().max(240).optional(),
});

export const searchSchema = z.object({
  q: z.string().trim().min(1).max(120),
});

export const resourceFiltersSchema = z.object({
  category: z.string().trim().max(80).optional(),
  type: z
    .enum([
      "documentation",
      "article",
      "research_paper",
      "github",
      "youtube",
      "course",
      "tutorial",
      "tool",
      "open_source",
    ])
    .optional(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  language: z.enum(["en", "hi", "all"]).optional(),
  sort: z.enum(["newest", "featured", "title", "stars"]).optional(),
  page: z.coerce.number().int().min(1).max(10000).optional(),
});

export const resourceTypeValues = [
  "documentation",
  "article",
  "research_paper",
  "github",
  "youtube",
  "course",
  "tutorial",
  "tool",
  "open_source",
] as const;

export const difficultyValues = ["beginner", "intermediate", "advanced"] as const;

export const adminResourceSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase URL slug")
    .optional()
    .or(z.literal("")),
  description: z.string().trim().min(12).max(800),
  url: z.string().url(),
  source: z.string().trim().max(120).optional(),
  type: z.enum(resourceTypeValues),
  categoryId: z.string().max(120).optional(),
  difficulty: z.enum(difficultyValues),
  language: z.enum(["en", "hi"]),
  creator: z.string().trim().max(120).optional(),
  duration: z.string().trim().max(60).optional(),
  tags: z.string().trim().max(300).optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
});

export const adminArticleSchema = z.object({
  title: z.string().trim().min(4).max(180),
  slug: z
    .string()
    .trim()
    .max(140)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase URL slug")
    .optional()
    .or(z.literal("")),
  excerpt: z.string().trim().min(12).max(400),
  content: z.string().trim().min(100),
  kind: z.enum(["editorial", "comparison", "student", "guide"]),
  category: z.string().trim().min(2).max(80),
  tags: z.string().trim().max(300).optional(),
  readingMinutes: z.coerce.number().int().min(1).max(180),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
});

export const adminCompanySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase URL slug")
    .optional()
    .or(z.literal("")),
  description: z.string().trim().min(12).max(600),
  website: z.string().url(),
  logoUrl: z.string().url().optional().or(z.literal("")),
  category: z.enum([
    "foundation_models",
    "infrastructure",
    "developer_tools",
    "agent_platforms",
    "applications",
    "research",
  ]),
  industry: z.string().trim().min(2).max(120),
  notes: z.string().trim().max(600).optional(),
  published: z.boolean().optional(),
});

export const adminFaqSchema = z.object({
  question: z.string().trim().min(6).max(240),
  answer: z.string().trim().min(12).max(1200),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
  published: z.boolean().optional(),
});

export const adminSponsorSchema = z.object({
  name: z.string().trim().min(2).max(120),
  url: z.string().url(),
  description: z.string().trim().max(280).optional(),
  logoUrl: z.string().url().optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
  published: z.boolean().optional(),
});

export const testimonialSubmissionSchema = z.object({
  displayName: z.string().trim().min(2).max(80),
  body: z.string().trim().min(20).max(600),
  sourceUrl: z.string().url().optional().or(z.literal("")),
});

export const idSchema = z.string().min(1).max(200);

export const requiredString = (max = 160) =>
  z.string().trim().min(1).max(max);

export type ProfileInput = z.infer<typeof profileSchema>;
export type AdminResourceInput = z.infer<typeof adminResourceSchema>;
export type AdminArticleInput = z.infer<typeof adminArticleSchema>;
export type AdminCompanyInput = z.infer<typeof adminCompanySchema>;
export type AdminFaqInput = z.infer<typeof adminFaqSchema>;
export type AdminSponsorInput = z.infer<typeof adminSponsorSchema>;
