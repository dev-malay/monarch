import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignUpForm } from "@/components/auth/auth-forms";
import { getSession } from "@/lib/auth/session";
import { isGithubOAuthConfigured, isGoogleOAuthConfigured } from "@/lib/env";
import { safeRedirectPath } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a free Monarch account to save progress, bookmarks, and collections.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const next = safeRedirectPath(first(params.next) ?? "/dashboard");
  const session = await getSession();
  if (session) redirect(next);

  const notice = first(params.error)
    ? "We could not complete that sign-up. Please try again or create an account with email."
    : undefined;

  return (
    <SignUpForm
      googleEnabled={isGoogleOAuthConfigured()}
      githubEnabled={isGithubOAuthConfigured()}
      next={next}
      notice={notice}
    />
  );
}
