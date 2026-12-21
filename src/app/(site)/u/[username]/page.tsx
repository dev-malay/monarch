import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, CheckCircle2, Settings, UserRound } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { getSession } from "@/lib/auth/session";
import { formatDate, initials } from "@/lib/format";
import { getProfileByUsername } from "@/services/progress";

type Params = { username: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { username } = await params;
  const data = await getProfileByUsername(username);
  return data
    ? {
        title: `${data.profile.name} (@${data.profile.username})`,
        description: data.profile.bio ?? `Monarch learning profile for ${data.profile.name}.`,
      }
    : { title: "Profile not found" };
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { username } = await params;
  const [data, session] = await Promise.all([
    getProfileByUsername(username),
    getSession(),
  ]);
  if (!data) notFound();

  const isSelf = session?.user.id === data.profile.id;

  return (
    <>
      <PageHeader
        eyebrow={`Member since ${formatDate(data.profile.createdAt)}`}
        title={data.profile.name}
        description={
          <span>
            @{data.profile.username}
            {data.profile.bio ? <span className="mt-2 block">{data.profile.bio}</span> : null}
          </span>
        }
        actions={
          isSelf ? (
            <>
              <Link href="/dashboard" className="btn">
                Dashboard
              </Link>
              <Link href="/settings" className="btn btn-ghost">
                <Settings size={14} /> Edit
              </Link>
            </>
          ) : undefined
        }
      />

      <div className="shell-wide grid gap-8 py-10 md:py-12 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
            <h2 className="h2">Recent completions</h2>
            <span className="text-xs text-muted">Public learning record</span>
          </div>
          {data.recentCompleted.length === 0 ? (
            <EmptyState
              icon={<UserRound size={24} />}
              title="No completed topics yet"
              description={
                isSelf
                  ? "Open a roadmap and mark your first topic complete. Your public profile will update automatically."
                  : "This member has not completed a topic yet."
              }
              action={
                isSelf ? (
                  <Link href="/roadmaps" className="btn btn-primary">
                    Open roadmaps <ArrowRight size={14} />
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <ul className="divide-y divide-line border-y border-line">
              {data.recentCompleted.map((item) => (
                <li key={`${item.slug}-${item.completedAt.toISOString()}`}>
                  <Link
                    href={`/topics/${item.slug}`}
                    className="group flex items-center justify-between gap-4 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium group-hover:text-muted">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {item.roadmapTitle} · {formatDate(item.completedAt)}
                      </p>
                    </div>
                    <ArrowUpRight size={14} className="shrink-0 text-muted group-hover:text-accent" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="card flex flex-col items-center p-6 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full border border-line bg-accent-deepest text-xl font-medium text-accent-soft">
              {initials(data.profile.name)}
            </span>
            <p className="mt-3 text-base font-medium">{data.profile.name}</p>
            <p className="text-xs text-muted">@{data.profile.username}</p>
            <div className="mt-5 grid w-full grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line">
              <div className="bg-card px-3 py-3">
                <p className="text-xl font-medium">{data.stats.completedTopics}</p>
                <p className="text-xs uppercase tracking-[0.12em] text-muted">Topics</p>
              </div>
              <div className="bg-card px-3 py-3">
                <p className="text-xl font-medium">{data.stats.roadmapsStarted}</p>
                <p className="text-xs uppercase tracking-[0.12em] text-muted">Roadmaps</p>
              </div>
            </div>
          </div>

          <div className="rounded-[10px] border border-line p-4">
            <p className="eyebrow mb-2">About this record</p>
            <p className="text-xs leading-relaxed text-muted">
              Monk profiles show completed topics only. Bookmarks, collections,
              and search history are private by design.
            </p>
          </div>

          {!isSelf ? (
            <Link href="/sign-up" className="btn w-full justify-center">
              <CheckCircle2 size={14} /> Start your own record
            </Link>
          ) : null}
        </aside>
      </div>
    </>
  );
}
