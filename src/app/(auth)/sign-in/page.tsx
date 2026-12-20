import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/auth/auth-forms";
import { getSession } from "@/lib/auth/session";
import { isGithubOAuthConfigured } from "@/lib/env";
import { safeRedirectPath } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Monarch to track roadmaps, save resources, and build collections.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const next = safeRedirectPath(first(params.next) ?? "/dashboard");
  const session = await getSession();
  if (session) redirect(next);

  const notice =
    first(params.reset) === "1"
      ? "Password updated. Sign in with your new password."
      : undefined;

  return (
    <SignInForm
      githubEnabled={isGithubOAuthConfigured()}
      next={next}
      notice={notice}
    />
  );
}
