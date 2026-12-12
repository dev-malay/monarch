"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { testimonials } from "@/db/schema";
import { getSession } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import { testimonialSubmissionSchema } from "@/lib/validation";

export async function submitTestimonialAction(formData: FormData) {
  const session = await getSession();
  if (!session) {
    redirect("/sign-in?next=/testimonials");
  }

  const limit = rateLimit(`testimonial:${session.user.id}`, 3, 60 * 60 * 1000);
  if (!limit.ok) {
    redirect(
      `/testimonials?error=${encodeURIComponent("You have already sent a few notes. Try again later.")}`,
    );
  }

  const parsed = testimonialSubmissionSchema.safeParse({
    displayName: formData.get("displayName"),
    body: formData.get("body"),
    sourceUrl: formData.get("sourceUrl"),
  });
  if (!parsed.success) {
    redirect(
      `/testimonials?error=${encodeURIComponent("Add a name and a note between 20 and 600 characters.")}`,
    );
  }

  try {
    await getDb()
      .insert(testimonials)
      .values({
        id: crypto.randomUUID(),
        userId: session.user.id,
        displayName: parsed.data.displayName,
        body: parsed.data.body,
        sourceUrl: parsed.data.sourceUrl || null,
        published: false,
      });
  } catch (cause) {
    console.error("submitTestimonialAction", cause);
    redirect(
      `/testimonials?error=${encodeURIComponent("Could not save that note. Try again shortly.")}`,
    );
  }

  revalidatePath("/testimonials");
  redirect("/testimonials?submitted=1");
}

export async function withdrawTestimonialAction(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/sign-in?next=/testimonials");
  const id = formData.get("id");
  if (typeof id !== "string" || !id) {
    redirect(`/testimonials?error=${encodeURIComponent("Invalid note.")}`);
  }
  try {
    const db = getDb();
    await db
      .delete(testimonials)
      .where(and(eq(testimonials.id, id), eq(testimonials.userId, session.user.id)));
  } catch (cause) {
    console.error("withdrawTestimonialAction", cause);
    redirect(
      `/testimonials?error=${encodeURIComponent("Could not withdraw that note.")}`,
    );
  }
  revalidatePath("/testimonials");
  redirect("/testimonials?submitted=withdrawn");
}
