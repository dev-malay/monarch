import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { sendEmail } from "@/lib/email";
import {
  authSecretForClient,
  getEnv,
} from "@/lib/env";

function socialProviders() {
  const env = getEnv();
  return {
    ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {}),
    ...(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET
      ? {
          github: {
            clientId: env.GITHUB_CLIENT_ID,
            clientSecret: env.GITHUB_CLIENT_SECRET,
          },
        }
      : {}),
  };
}

async function grantConfiguredAdmin(userId: string, email: string) {
  const adminEmail = getEnv().ADMIN_EMAIL;
  if (!adminEmail || adminEmail.toLowerCase() !== email.toLowerCase()) return;

  const db = getDb();
  await db.update(schema.user).set({ role: "admin" }).where(eq(schema.user.id, userId));
  await db
    .insert(schema.adminRoles)
    .values({ id: crypto.randomUUID(), userId })
    .onConflictDoNothing();
}

function createAuth() {
  const env = getEnv();
  return betterAuth({
    secret: authSecretForClient(),
    baseURL: env.BETTER_AUTH_URL ?? "http://localhost:3000",
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema,
      transaction: false,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      resetPasswordTokenExpiresIn: 60 * 60,
      sendResetPassword: async ({ user, url }) => {
        const result = await sendEmail({
          to: user.email,
          subject: "Reset your Monarch password",
          html: `<p>Hi ${user.name || "there"},</p><p>Use the link below to choose a new password. It expires in one hour.</p><p><a href="${url}">Reset password</a></p><p>If you did not request this, you can ignore the email.</p>`,
        });
        if (!result.delivered && env.NODE_ENV !== "production") {
          console.info(
            `[auth] Password reset requested for ${user.email}. Email provider is not configured. Development reset URL: ${url}`,
          );
        }
      },
    },
    socialProviders: socialProviders(),
    account: {
      accountLinking: {
        enabled: true,
        trustedProviders: ["google", "github"],
      },
    },
    user: {
      additionalFields: {
        username: { type: "string", required: false, input: true },
        bio: { type: "string", required: false, input: true },
        languagePreference: {
          type: "string",
          required: false,
          defaultValue: "en",
          input: true,
        },
        role: {
          type: "string",
          required: false,
          defaultValue: "user",
          input: false,
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
      cookieCache: {
        enabled: true,
        maxAge: 60 * 5,
      },
    },
    databaseHooks: {
      user: {
        create: {
          after: async (createdUser) => {
            await grantConfiguredAdmin(createdUser.id, createdUser.email);
          },
        },
      },
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 120,
      customRules: {
        "/sign-in/email": { window: 60, max: 10 },
        "/sign-up/email": { window: 60, max: 6 },
        "/request-password-reset": { window: 60, max: 4 },
        "/reset-password": { window: 60, max: 6 },
      },
    },
    advanced: {
      cookiePrefix: "monarch",
    },
    trustedOrigins: [env.BETTER_AUTH_URL ?? "http://localhost:3000"],
    plugins: [nextCookies()],
  });
}

type MonarchAuth = ReturnType<typeof createAuth>;

let instance: MonarchAuth | null = null;

/**
 * Auth is constructed on first request rather than at module import so builds
 * do not open a database connection or require production secrets.
 */
export function getAuth(): MonarchAuth {
  if (!instance) instance = createAuth();
  return instance;
}

export type Session = MonarchAuth["$Infer"]["Session"];
