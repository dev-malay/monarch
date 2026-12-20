"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import { searchSchema } from "@/lib/validation";
import { clearSearchHistory, recordSearch } from "@/services/search";
import type { ActionResult } from "./types";

export async function recordSearchAction(query: string): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return { ok: true };
  const parsed = searchSchema.safeParse({ q: query });
  if (!parsed.success) return { ok: false, message: "Invalid search." };
  const limit = rateLimit(`search:${session.user.id}`, 30, 60_000);
  if (!limit.ok) return { ok: false, message: "Too many searches. Try again shortly." };
  try {
    await recordSearch(session.user.id, parsed.data.q);
    return { ok: true };
  } catch (cause) {
    console.error("recordSearchAction", cause);
    return { ok: false, message: "Could not save search history." };
  }
}

export async function clearSearchHistoryAction(): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    return { ok: false, message: "Sign in to manage search history.", requiresAuth: true };
  }
  try {
    await clearSearchHistory(session.user.id);
    revalidatePath("/search");
    return { ok: true, message: "Search history cleared." };
  } catch (cause) {
    console.error("clearSearchHistoryAction", cause);
    return { ok: false, message: "Could not clear search history." };
  }
}
