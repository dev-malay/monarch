import { z } from "zod";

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

const usernameSchema = z
  .string()
  .trim()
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
  kind: z.enum(["editorial", "comparison", "guide"]),
  category: z.string().trim().min(2).max(80),
  tags: z.string().trim().max(300).optional(),
  readingMinutes: z.coerce.number().int().min(1).max(180),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
});

export const adminAtlasFileSchema = z.object({
  path: z.string().trim().min(3).max(300),
  title: z.string().trim().min(3).max(160),
  summary: z.string().trim().min(12).max(800),
});

export const adminAtlasCheckpointSchema = z
  .object({
    prompt: z.string().trim().min(10).max(500),
    options: z.array(z.string().trim().min(1).max(260)).min(2).max(6),
    correctIndex: z.coerce.number().int().min(0).max(5),
    explanation: z.string().trim().min(12).max(900),
  })
  .superRefine((checkpoint, ctx) => {
    if (checkpoint.correctIndex >= checkpoint.options.length) {
      ctx.addIssue({
        code: "custom",
        message: "Correct answer must match one of the listed options.",
        path: ["correctIndex"],
      });
    }
  });

export const adminAtlasSchema = z
  .object({
    title: z.string().trim().min(4).max(180),
    slug: z
      .string()
      .trim()
      .max(140)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase URL slug")
      .optional()
      .or(z.literal("")),
    resourceId: z.string().trim().min(1).max(200),
    excerpt: z.string().trim().min(16).max(500),
    architectureMarkdown: z.string().trim().min(100).max(30000),
    difficulty: z.enum(difficultyValues),
    estimatedMinutes: z.coerce.number().int().min(1).max(600),
    sortOrder: z.coerce.number().int().min(0).max(999).optional(),
    featured: z.boolean().optional(),
    flagship: z.boolean().optional(),
    published: z.boolean().optional(),
    missionTitle: z.string().trim().min(4).max(180),
    missionBrief: z.string().trim().min(16).max(1000),
    missionSteps: z.array(z.string().trim().min(4).max(500)).min(1).max(10),
    missionDeliverable: z.string().trim().min(8).max(1000),
    files: z.array(adminAtlasFileSchema).length(5, "Provide exactly five ordered files."),
    checkpoints: z
      .array(adminAtlasCheckpointSchema)
      .length(3, "Provide exactly three checkpoints."),
    topicSlugs: z.array(z.string().trim().min(1).max(140)).min(1).max(12),
  })
  .superRefine((data, ctx) => {
    const paths = new Set<string>();
    data.files.forEach((file, index) => {
      if (paths.has(file.path)) {
        ctx.addIssue({
          code: "custom",
          message: "Each reading path file needs a unique path.",
          path: ["files", index, "path"],
        });
      }
      paths.add(file.path);
    });
    const topics = new Set<string>();
    data.topicSlugs.forEach((slug, index) => {
      if (topics.has(slug)) {
        ctx.addIssue({
          code: "custom",
          message: "Each linked topic can only appear once.",
          path: ["topicSlugs", index],
        });
      }
      topics.add(slug);
    });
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
export type AdminAtlasInput = z.infer<typeof adminAtlasSchema>;
export type AdminFaqInput = z.infer<typeof adminFaqSchema>;
export type AdminSponsorInput = z.infer<typeof adminSponsorSchema>;
