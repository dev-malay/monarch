import { headers } from "next/headers";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { adminRoles, user } from "@/db/schema";
import { getEnv } from "@/lib/env";
import { getAuth } from "./auth";

export const getSession = cache(async () => {
  return getAuth().api.getSession({
    headers: await headers(),
  });
});

export async function requireSession() {
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function isAdminUser(userId: string) {
  const db = getDb();
  const [record] = await db
    .select({ role: user.role, email: user.email })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  if (!record) return false;
  if (record.role === "admin") return true;
  const adminEmail = getEnv().ADMIN_EMAIL;
  return Boolean(adminEmail && record.email === adminEmail);
}

export async function requireAdmin() {
  const session = await requireSession();
  const allowed = await isAdminUser(session.user.id);
  if (!allowed) {
    throw new Error("Forbidden");
  }
  return session;
}

export async function ensureAdminGrant(userId: string) {
  const db = getDb();
  await db
    .insert(adminRoles)
    .values({ id: crypto.randomUUID(), userId })
    .onConflictDoNothing();
  await db.update(user).set({ role: "admin" }).where(eq(user.id, userId));
}
