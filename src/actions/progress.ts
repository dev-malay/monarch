"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { topics, user, userTopicProgress } from "@/db/schema";
import { getSession } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import { profileSchema } from "@/lib/validation";
import { toggleTopicCompletion } from "@/services/progress";
import type { ActionResult } from "./types";

export async function toggleTopicCompletionAction(
  topicId: string,
  completed: boolean,
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    return {
      ok: false,
      message: "Sign in to track your progress.",
      requiresAuth: true,
    };
  }
  const limit = rateLimit(`progress:${session.user.id}`, 90, 60_000);
  if (!limit.ok) {
    return { ok: false, message: "Too many updates. Try again shortly." };
  }
  const [topic] = await getDb()
    .select({ id: topics.id })
    .from(topics)
    .where(eq(topics.id, topicId))
    .limit(1);
  if (!topic) return { ok: false, message: "Topic not found." };
  try {
    await toggleTopicCompletion(session.user.id, topicId, completed);
    revalidatePath("/dashboard");
    revalidatePath("/roadmaps");
    revalidatePath("/bookmarks");
    return {
      ok: true,
      completed,
      message: completed ? "Topic completed." : "Topic marked incomplete.",
    };
  } catch (cause) {
    console.error("toggleTopicCompletionAction", cause);
    return { ok: false, message: "Could not update your progress." };
  }
}

export async function updateProfileAction(input: {
  name: string;
  username: string;
  bio: string;
  languagePreference: "en" | "en-hi";
}): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, message: "Sign in to update your profile.", requiresAuth: true };
  }
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted profile fields." };
  }
  const db = getDb();
  const username = parsed.data.username.toLowerCase();
  const reserved = new Set(["admin", "api", "settings", "u", "sign-in", "sign-up"]);
  if (reserved.has(username)) {
    return { ok: false, message: "That username is reserved." };
  }
  const [existing] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.username, username))
    .limit(1);
  if (existing && existing.id !== session.user.id) {
    return { ok: false, message: "That username is already taken." };
  }
  try {
    await db
      .update(user)
      .set({
        name: parsed.data.name,
        username,
        bio: parsed.data.bio || null,
        languagePreference: parsed.data.languagePreference,
        updatedAt: new Date(),
      })
      .where(eq(user.id, session.user.id));
    revalidatePath("/settings");
    revalidatePath("/profile");
    revalidatePath(`/u/${username}`);
    return { ok: true, message: "Profile updated." };
  } catch (cause) {
    console.error("updateProfileAction", cause);
    return { ok: false, message: "Could not update your profile." };
  }
}

export async function resetTopicProgressAction(): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, message: "Sign in to manage your progress.", requiresAuth: true };
  }
  try {
    const db = getDb();
    await db
      .delete(userTopicProgress)
      .where(
        and(
          eq(userTopicProgress.userId, session.user.id),
          eq(userTopicProgress.completed, true),
        ),
      );
    revalidatePath("/dashboard");
    revalidatePath("/settings");
    return { ok: true, message: "Topic progress cleared." };
  } catch (cause) {
    console.error("resetTopicProgressAction", cause);
    return { ok: false, message: "Could not reset progress." };
  }
}
