"use server";

import { revalidatePath } from "next/cache";
import {
  addToCollection,
  createCollection,
  deleteCollection,
  removeFromCollection,
  toggleBookmark,
  toggleTopicBookmark,
  updateCollection,
} from "@/services/bookmarks";
import { getSession } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import { collectionSchema, idSchema } from "@/lib/validation";
import type { ActionResult } from "./types";

async function authorized() {
  const session = await getSession();
  if (!session) {
    return {
      session: null,
      error: {
        ok: false,
        message: "Sign in to save your work.",
        requiresAuth: true,
      } satisfies ActionResult,
    };
  }
  const limit = rateLimit(`write:${session.user.id}`, 60, 60_000);
  if (!limit.ok) {
    return {
      session: null,
      error: {
        ok: false,
        message: "You are doing that too quickly. Try again in a minute.",
      } satisfies ActionResult,
    };
  }
  return { session, error: null };
}

export async function toggleBookmarkAction(resourceId: string): Promise<ActionResult> {
  const { session, error } = await authorized();
  if (!session) return error;
  const parsed = idSchema.safeParse(resourceId);
  if (!parsed.success) return { ok: false, message: "Invalid resource." };
  try {
    const result = await toggleBookmark(session.user.id, parsed.data);
    revalidatePath("/library");
    revalidatePath("/bookmarks");
    revalidatePath("/dashboard");
    return {
      ok: true,
      bookmarked: result.bookmarked,
      message: result.bookmarked ? "Added to bookmarks." : "Removed from bookmarks.",
    };
  } catch (cause) {
    console.error("toggleBookmarkAction", cause);
    return { ok: false, message: "Could not update that bookmark." };
  }
}

export async function toggleTopicBookmarkAction(topicId: string): Promise<ActionResult> {
  const { session, error } = await authorized();
  if (!session) return error;
  const parsed = idSchema.safeParse(topicId);
  if (!parsed.success) return { ok: false, message: "Invalid topic." };
  try {
    const result = await toggleTopicBookmark(session.user.id, parsed.data);
    revalidatePath("/roadmaps");
    revalidatePath("/bookmarks");
    revalidatePath("/dashboard");
    return {
      ok: true,
      bookmarked: result.bookmarked,
      message: result.bookmarked ? "Topic saved." : "Topic removed from saved.",
    };
  } catch (cause) {
    console.error("toggleTopicBookmarkAction", cause);
    return { ok: false, message: "Could not update that topic." };
  }
}

export async function createCollectionAction(input: {
  title: string;
  description?: string;
}): Promise<ActionResult> {
  const { session, error } = await authorized();
  if (!session) return error;
  const parsed = collectionSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Give the collection a title between 2 and 80 characters." };
  }
  try {
    const created = await createCollection(session.user.id, parsed.data.title, parsed.data.description);
    revalidatePath("/collections");
    revalidatePath("/dashboard");
    return {
      ok: true,
      message: "Collection created.",
      collectionId: created?.id,
    };
  } catch (cause) {
    console.error("createCollectionAction", cause);
    return { ok: false, message: "Could not create that collection." };
  }
}

export async function updateCollectionAction(
  collectionId: string,
  input: { title: string; description?: string },
): Promise<ActionResult> {
  const { session, error } = await authorized();
  if (!session) return error;
  const id = idSchema.safeParse(collectionId);
  const parsed = collectionSchema.safeParse(input);
  if (!id.success || !parsed.success) {
    return { ok: false, message: "Check the collection title and description." };
  }
  try {
    await updateCollection(session.user.id, id.data, parsed.data);
    revalidatePath("/collections");
    revalidatePath(`/collections/${id.data}`);
    return { ok: true, message: "Collection updated." };
  } catch (cause) {
    console.error("updateCollectionAction", cause);
    return { ok: false, message: "Could not update that collection." };
  }
}

export async function deleteCollectionAction(collectionId: string): Promise<ActionResult> {
  const { session, error } = await authorized();
  if (!session) return error;
  const id = idSchema.safeParse(collectionId);
  if (!id.success) return { ok: false, message: "Invalid collection." };
  try {
    await deleteCollection(session.user.id, id.data);
    revalidatePath("/collections");
    revalidatePath("/dashboard");
    return { ok: true, message: "Collection deleted." };
  } catch (cause) {
    console.error("deleteCollectionAction", cause);
    return { ok: false, message: "Could not delete that collection." };
  }
}

export async function addToCollectionAction(
  collectionId: string,
  resourceId: string,
): Promise<ActionResult> {
  const { session, error } = await authorized();
  if (!session) return error;
  const collection = idSchema.safeParse(collectionId);
  const resource = idSchema.safeParse(resourceId);
  if (!collection.success || !resource.success) {
    return { ok: false, message: "Invalid collection or resource." };
  }
  try {
    await addToCollection(session.user.id, collection.data, resource.data);
    revalidatePath("/collections");
    revalidatePath(`/collections/${collection.data}`);
    return { ok: true, message: "Added to collection." };
  } catch (cause) {
    console.error("addToCollectionAction", cause);
    return { ok: false, message: "Could not add that resource." };
  }
}

export async function removeFromCollectionAction(
  collectionId: string,
  resourceId: string,
): Promise<ActionResult> {
  const { session, error } = await authorized();
  if (!session) return error;
  const collection = idSchema.safeParse(collectionId);
  const resource = idSchema.safeParse(resourceId);
  if (!collection.success || !resource.success) {
    return { ok: false, message: "Invalid collection or resource." };
  }
  try {
    await removeFromCollection(session.user.id, collection.data, resource.data);
    revalidatePath("/collections");
    revalidatePath(`/collections/${collection.data}`);
    return { ok: true, message: "Removed from collection." };
  } catch (cause) {
    console.error("removeFromCollectionAction", cause);
    return { ok: false, message: "Could not remove that resource." };
  }
}
