import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ResetPasswordForm } from "@/components/auth/auth-forms";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Choose a new password",
  description: "Choose a new password for your Monarch account.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const session = await getSession();
  if (session) redirect("/dashboard");

  const params = await searchParams;
  const token = first(params.token)?.slice(0, 512) ?? "";

  if (!token) {
    return (
      <div>
        <p className="eyebrow mb-3">Account recovery</p>
        <h1 className="h1">This reset link is incomplete</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          The link is missing its token. Request a new one and use the full link
          from the email.
        </p>
        <Link href="/forgot-password" className="btn btn-primary mt-6 w-full">
          Request a new link
        </Link>
      </div>
    );
  }

  return <ResetPasswordForm token={token} />;
}
