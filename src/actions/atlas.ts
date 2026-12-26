"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import {
  submitAtlasCheckpoint,
  toggleAtlasFile,
} from "@/services/atlas";
import type { ActionResult } from "./types";

function validId(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 200;
}

export async function toggleAtlasFileAction(
  fileId: string,
  checked: boolean,
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    return {
      ok: false,
      message: "Sign in to track your Atlas progress.",
      requiresAuth: true,
    };
  }
  const limit = rateLimit(`atlas-progress:${session.user.id}`, 120, 60_000);
  if (!limit.ok) {
    return { ok: false, message: "Too many updates. Try again shortly." };
  }
  if (!validId(fileId)) {
    return { ok: false, message: "Atlas file not found." };
  }
  try {
    const result = await toggleAtlasFile(
      session.user.id,
      fileId,
      Boolean(checked),
    );
    revalidatePath("/atlas");
    revalidatePath(`/atlas/${result.atlasSlug}`);
    revalidatePath("/dashboard");
    return {
      ok: true,
      completed: result.progress.completed,
      progress: result.progress,
      message: result.progress.completed
        ? "Atlas complete. Every file and checkpoint is done."
        : checked
          ? "File checked off."
          : "File unchecked.",
    };
  } catch (cause) {
    console.error("toggleAtlasFileAction", cause);
    return { ok: false, message: "Could not update your progress." };
  }
}

export async function submitAtlasCheckpointAction(
  checkpointId: string,
  selectedIndex: number,
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) {
    return {
      ok: false,
      message: "Sign in to save your checkpoint answers.",
      requiresAuth: true,
    };
  }
  const limit = rateLimit(`atlas-progress:${session.user.id}`, 120, 60_000);
  if (!limit.ok) {
    return { ok: false, message: "Too many updates. Try again shortly." };
  }
  if (!validId(checkpointId)) {
    return { ok: false, message: "Atlas checkpoint not found." };
  }
  if (
    !Number.isInteger(selectedIndex) ||
    selectedIndex < 0 ||
    selectedIndex > 5
  ) {
    return { ok: false, message: "Choose one of the listed answers." };
  }
  try {
    const result = await submitAtlasCheckpoint(
      session.user.id,
      checkpointId,
      selectedIndex,
    );
    revalidatePath("/atlas");
    revalidatePath(`/atlas/${result.atlasSlug}`);
    revalidatePath("/dashboard");
    return {
      ok: true,
      correct: result.correct,
      explanation: result.explanation,
      completed: result.progress.completed,
      progress: result.progress,
      message: result.correct
        ? result.progress.completed
          ? "Atlas complete. Every file and checkpoint is done."
          : "Correct answer."
        : "Not quite. Read the explanation and try again.",
    };
  } catch (cause) {
    console.error("submitAtlasCheckpointAction", cause);
    return { ok: false, message: "Could not save that answer." };
  }
}
