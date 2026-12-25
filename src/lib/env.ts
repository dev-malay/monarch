import { z } from "zod";

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optionalString = z.preprocess(emptyToUndefined, z.string().optional());
const optionalUrl = z.preprocess(emptyToUndefined, z.string().url().optional());
const optionalEmail = z.preprocess(
  emptyToUndefined,
  z.string().email().optional(),
);

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: optionalString,
  PGLITE_DATA_DIR: optionalString,
  BETTER_AUTH_SECRET: z.preprocess(
    emptyToUndefined,
    z.string().min(32).optional(),
  ),
  BETTER_AUTH_URL: optionalUrl,
  GOOGLE_CLIENT_ID: optionalString,
  GOOGLE_CLIENT_SECRET: optionalString,
  GITHUB_CLIENT_ID: optionalString,
  GITHUB_CLIENT_SECRET: optionalString,
  GITHUB_TOKEN: optionalString,
  RESEND_API_KEY: optionalString,
  EMAIL_FROM: optionalString,
  ADMIN_EMAIL: optionalEmail,
  GITHUB_SPONSORS_URL: optionalUrl,
  BUY_ME_A_COFFEE_URL: optionalUrl,
  SUPPORT_EMAIL: optionalEmail,
});

export type AppEnv = z.infer<typeof envSchema>;

let cached: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
  }
  cached = parsed.data;
  return cached;
}

export function hasDatabase() {
  return Boolean(getEnv().DATABASE_URL);
}

export function databaseUrl(): string | null {
  return getEnv().DATABASE_URL ?? null;
}

/**
 * Kept for scripts that must communicate a clear setup error. Local
 * development intentionally returns null and uses embedded PGlite instead.
 */
export function requireDatabaseUrl(): string | null {
  const env = getEnv();
  if (env.DATABASE_URL) return env.DATABASE_URL;
  if (env.NODE_ENV === "production") {
    throw new Error(
      "DATABASE_URL is not set. Create a Neon project and add its pooled connection string.",
    );
  }
  return null;
}

export function requireAuthSecret(): string {
  const secret = getEnv().BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error(
      "BETTER_AUTH_SECRET is not set. Generate one with: openssl rand -base64 32",
    );
  }
  return secret;
}

export function authSecretForClient() {
  const env = getEnv();
  if (env.BETTER_AUTH_SECRET) return env.BETTER_AUTH_SECRET;
  if (env.NODE_ENV === "production") {
    throw new Error("BETTER_AUTH_SECRET is required in production.");
  }
  return "monarch-local-development-secret-change-before-deploying";
}

export function isGoogleOAuthConfigured() {
  const env = getEnv();
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

export function isGithubOAuthConfigured() {
  const env = getEnv();
  return Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET);
}

export function isEmailConfigured() {
  return Boolean(getEnv().RESEND_API_KEY);
}

export function supportLinks() {
  const env = getEnv();
  return {
    githubSponsors: env.GITHUB_SPONSORS_URL ?? null,
    buyMeACoffee: env.BUY_ME_A_COFFEE_URL ?? null,
    email: env.SUPPORT_EMAIL ?? null,
  };
}
