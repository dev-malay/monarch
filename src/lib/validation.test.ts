import { describe, expect, it } from "vitest";
import {
  adminArticleSchema,
  adminFaqSchema,
  adminResourceSchema,
  adminSponsorSchema,
  collectionSchema,
  forgotPasswordSchema,
  idSchema,
  profileSchema,
  resetPasswordSchema,
  resourceFiltersSchema,
  searchSchema,
  signInSchema,
  signUpSchema,
  testimonialSubmissionSchema,
} from "./validation";

describe("auth schemas", () => {
  it("accepts valid credentials", () => {
    expect(
      signInSchema.safeParse({ email: "user@example.com", password: "secret123" })
        .success,
    ).toBe(true);
    expect(
      signUpSchema.safeParse({
        name: "Ada Lovelace",
        email: "ada@example.com",
        password: "secret123",
      }).success,
    ).toBe(true);
  });

  it("rejects invalid emails and short passwords", () => {
    expect(
      signInSchema.safeParse({ email: "not-an-email", password: "secret123" })
        .success,
    ).toBe(false);
    expect(
      signInSchema.safeParse({ email: "user@example.com", password: "short" })
        .success,
    ).toBe(false);
  });

  it("requires a token for password reset", () => {
    expect(
      resetPasswordSchema.safeParse({ token: "", password: "secret123" }).success,
    ).toBe(false);
    expect(forgotPasswordSchema.safeParse({ email: "user@example.com" }).success).toBe(
      true,
    );
  });
});

describe("profileSchema", () => {
  it("accepts a valid profile", () => {
    const result = profileSchema.safeParse({
      name: "Ada Lovelace",
      username: "ada_l",
      bio: "Working through the AI engineer roadmap.",
      languagePreference: "en",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid usernames and languages", () => {
    const base = {
      name: "Ada Lovelace",
      bio: "",
      languagePreference: "en" as const,
    };
    expect(profileSchema.safeParse({ ...base, username: "ab" }).success).toBe(false);
    expect(
      profileSchema.safeParse({ ...base, username: "has space" }).success,
    ).toBe(false);
    expect(
      profileSchema.safeParse({
        ...base,
        username: "ada_l",
        languagePreference: "fr",
      }).success,
    ).toBe(false);
  });
});

describe("collectionSchema", () => {
  it("accepts titles and optional descriptions", () => {
    expect(
      collectionSchema.safeParse({ title: "Evaluation reading" }).success,
    ).toBe(true);
    expect(
      collectionSchema.safeParse({
        title: "Evaluation reading",
        description: "Papers and guides on evals.",
      }).success,
    ).toBe(true);
  });

  it("rejects a one-character title", () => {
    expect(collectionSchema.safeParse({ title: "x" }).success).toBe(false);
  });
});

describe("search and filter schemas", () => {
  it("requires a non-empty query", () => {
    expect(searchSchema.safeParse({ q: "   " }).success).toBe(false);
    expect(searchSchema.safeParse({ q: "transformers" }).success).toBe(true);
  });

  it("coerces pagination and validates filter enums", () => {
    const parsed = resourceFiltersSchema.safeParse({
      type: "github",
      difficulty: "advanced",
      language: "en",
      sort: "stars",
      page: "3",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.page).toBe(3);

    expect(
      resourceFiltersSchema.safeParse({ type: "podcast", page: "0" }).success,
    ).toBe(false);
  });
});

describe("admin schemas", () => {
  it("validates a resource and applies an optional slug", () => {
    const result = adminResourceSchema.safeParse({
      title: "Attention Is All You Need",
      description: "The transformer paper that introduced self-attention.",
      url: "https://arxiv.org/abs/1706.03762",
      type: "research_paper",
      difficulty: "advanced",
      language: "en",
      featured: true,
      published: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects malformed URLs and bad slugs", () => {
    expect(
      adminResourceSchema.safeParse({
        title: "Resource",
        description: "A sufficiently long description.",
        url: "not-a-url",
        type: "article",
        difficulty: "beginner",
        language: "en",
      }).success,
    ).toBe(false);

    expect(
      adminResourceSchema.safeParse({
        title: "Resource",
        slug: "Not A Slug",
        description: "A sufficiently long description.",
        url: "https://example.com",
        type: "article",
        difficulty: "beginner",
        language: "en",
      }).success,
    ).toBe(false);
  });

  it("requires substantive article content", () => {
    expect(
      adminArticleSchema.safeParse({
        title: "A useful essay",
        excerpt: "A short but sufficient excerpt.",
        content: "too short",
        kind: "editorial",
        category: "Engineering",
        readingMinutes: "6",
      }).success,
    ).toBe(false);
  });

  it("validates FAQ, sponsor, and testimonial submissions", () => {
    expect(
      adminFaqSchema.safeParse({
        question: "Is Monarch free?",
        answer: "Yes, every public resource is free to browse.",
        sortOrder: "1",
      }).success,
    ).toBe(true);

    expect(
      adminSponsorSchema.safeParse({
        name: "Sponsor",
        url: "https://example.com",
      }).success,
    ).toBe(true);

    expect(
      testimonialSubmissionSchema.safeParse({
        displayName: "A Learner",
        body: "This roadmap helped me structure my study plan.",
        sourceUrl: "",
      }).success,
    ).toBe(true);

    expect(
      testimonialSubmissionSchema.safeParse({
        displayName: "A Learner",
        body: "Too short",
      }).success,
    ).toBe(false);
  });
});

describe("idSchema", () => {
  it("accepts identifiers and rejects empty or oversized values", () => {
    expect(idSchema.safeParse("res_transformer").success).toBe(true);
    expect(idSchema.safeParse("").success).toBe(false);
    expect(idSchema.safeParse("x".repeat(201)).success).toBe(false);
  });
});
