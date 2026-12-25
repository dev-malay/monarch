import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowUpRight, KeyRound, ShieldCheck, UserRound } from "lucide-react";
import { ChangePasswordForm } from "@/components/account/change-password-form";
import { ProfileForm } from "@/components/account/profile-form";
import { ResetProgressButton } from "@/components/account/reset-progress-button";
import { PageHeader } from "@/components/ui/page-header";
import { ScrollToButton } from "@/components/ui/scroll-to-button";
import { getDb } from "@/db";
import { account, user } from "@/db/schema";
import { getSession } from "@/lib/auth/session";
import { formatDate } from "@/lib/format";
import { isGithubOAuthConfigured, isGoogleOAuthConfigured } from "@/lib/env";
import type { LanguagePreference } from "@/config/site";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your Monarch profile, account, and learning progress.",
};

const sections = [
  { targetId: "profile", label: "Profile", icon: UserRound },
  { targetId: "account", label: "Account", icon: ShieldCheck },
  { targetId: "progress", label: "Progress", icon: KeyRound },
];

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) redirect("/sign-in?next=/settings");

  const db = getDb();
  const [[record], accounts] = await Promise.all([
    db.select().from(user).where(eq(user.id, session.user.id)).limit(1),
    db
      .select({ providerId: account.providerId })
      .from(account)
      .where(eq(account.userId, session.user.id)),
  ]);
  if (!record) redirect("/sign-in?next=/settings");

  const providers = Array.from(new Set(accounts.map((item) => item.providerId)));
  const hasPassword = providers.includes("credential");
  const googleConnected = providers.includes("google");
  const githubConnected = providers.includes("github");
  const connectedSocialProviders = [
    googleConnected ? "Google" : null,
    githubConnected ? "GitHub" : null,
  ].filter((provider): provider is string => Boolean(provider));
  const passwordHelp = hasPassword
    ? "Updating your password signs out other active sessions."
    : connectedSocialProviders.length > 0
      ? `This account signs in with ${connectedSocialProviders.join(" and ")}, so there is no password to change here.`
      : "This account does not have a password to change here.";

  return (
    <>
      <PageHeader
        eyebrow="Your account"
        title="Settings."
        description="Profile details, sign-in methods, and the data attached to your learning record."
        actions={
          record.username ? (
            <Link href={`/u/${record.username}`} className="btn">
              View public profile <ArrowUpRight size={14} />
            </Link>
          ) : undefined
        }
      />

      <div className="shell-wide grid gap-8 py-10 md:py-12 lg:grid-cols-[200px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <nav aria-label="Settings sections" className="space-y-0.5">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <ScrollToButton
                  key={section.targetId}
                  targetId={section.targetId}
                  className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-muted transition-colors hover:bg-card-hover hover:text-accent"
                >
                  <Icon size={14} className="text-muted" />
                  {section.label}
                </ScrollToButton>
              );
            })}
          </nav>
          <div className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-muted">
            Member since {formatDate(record.createdAt)}.
          </div>
        </aside>

        <div className="space-y-10">
          <section id="profile" className="scroll-mt-24">
            <div className="mb-4 border-b border-line pb-3">
              <h2 className="h2">Profile</h2>
              <p className="mt-1 text-sm text-muted">
                Shown on your public profile and next to any testimonial you publish.
              </p>
            </div>
            <div className="card p-5">
              <ProfileForm
                initial={{
                  name: record.name,
                  username: record.username ?? "",
                  bio: record.bio ?? "",
                  languagePreference: record.languagePreference as LanguagePreference,
                }}
              />
            </div>
          </section>

          <section id="account" className="scroll-mt-24">
            <div className="mb-4 border-b border-line pb-3">
              <h2 className="h2">Account</h2>
              <p className="mt-1 text-sm text-muted">
                Email and sign-in methods. Monarch never shows your email publicly.
              </p>
            </div>
            <div className="card divide-y divide-line">
              <div className="grid gap-3 p-5 sm:grid-cols-[160px_1fr]">
                <span className="text-xs text-muted">Email</span>
                <div>
                  <p className="text-sm">{record.email}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {record.emailVerified ? "Verified" : "Verification pending"}
                  </p>
                </div>
              </div>
              <div className="grid gap-3 p-5 sm:grid-cols-[160px_1fr]">
                <span className="text-xs text-muted">Sign-in methods</span>
                <div className="flex flex-wrap gap-2">
                  {hasPassword ? (
                    <span className="rounded border border-line px-2 py-1 text-xs text-muted">
                      Email and password
                    </span>
                  ) : null}
                  {googleConnected ? (
                    <span className="rounded border border-line px-2 py-1 text-xs text-muted">
                      Google
                    </span>
                  ) : (
                    <span className="rounded border border-dashed border-line px-2 py-1 text-xs text-muted">
                      {isGoogleOAuthConfigured()
                        ? "Google not connected. Sign in with Google once to connect it"
                        : "Google OAuth is not configured on this deployment"}
                    </span>
                  )}
                  {githubConnected ? (
                    <span className="rounded border border-line px-2 py-1 text-xs text-muted">
                      GitHub
                    </span>
                  ) : (
                    <span className="rounded border border-dashed border-line px-2 py-1 text-xs text-muted">
                      {isGithubOAuthConfigured()
                        ? "GitHub not connected. Sign in with GitHub once to connect it"
                        : "GitHub OAuth is not configured on this deployment"}
                    </span>
                  )}
                </div>
              </div>
              <div className="p-5">
                <h3 className="h3">Change password</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {passwordHelp}
                </p>
                {hasPassword ? (
                  <div className="mt-4 max-w-xl">
                    <ChangePasswordForm />
                  </div>
                ) : null}
              </div>
            </div>
          </section>

          <section id="progress" className="scroll-mt-24">
            <div className="mb-4 border-b border-line pb-3">
              <h2 className="h2">Learning record</h2>
              <p className="mt-1 text-sm text-muted">
                Your topic completions power the dashboard and roadmap progress.
              </p>
            </div>
            <div className="card p-5">
              <p className="max-w-2xl text-sm leading-relaxed text-muted">
                Clearing progress cannot be undone. Bookmarks, saved topics,
                collections, and search history stay in place. If you want a copy
                of your data first, use the public profile and collections pages.
              </p>
              <div className="mt-4">
                <ResetProgressButton />
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
