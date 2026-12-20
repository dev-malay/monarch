import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Settings, UserRound } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Your profile",
  description: "Your public Monarch profile.",
};

export default async function OwnProfilePage() {
  const session = await getSession();
  if (!session) redirect("/sign-in?next=/profile");

  const username = (session.user as { username?: string | null }).username;
  if (username) redirect(`/u/${username}`);

  return (
    <>
      <PageHeader
        eyebrow="Your account"
        title="Choose a public handle."
        description="Your profile URL and public learning record need a username. Pick one in settings; it takes less than a minute."
        actions={
          <Link href="/settings" className="btn btn-primary">
            <Settings size={14} /> Open settings
          </Link>
        }
      />
      <div className="shell-wide py-10 md:py-12">
        <div className="flex flex-col items-center rounded-[10px] border border-dashed border-[#2d2d2d] px-6 py-16 text-center">
          <UserRound size={26} className="text-muted" />
          <h2 className="h2 mt-4">No username yet</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
            Your email stays private. A username lets you share completed topics
            and gives your account a stable URL at /u/handle.
          </p>
          <Link href="/settings" className="btn btn-primary mt-5">
            Set a username <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </>
  );
}
