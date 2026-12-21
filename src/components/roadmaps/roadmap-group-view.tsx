import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock3, Layers3 } from "lucide-react";
import type { RoadmapGroup } from "@/config/roadmaps";
import type { RoadmapSummary } from "@/services/roadmaps";
import { RoadmapCard } from "@/components/roadmaps/roadmap-card";
import { ScrollToButton } from "@/components/ui/scroll-to-button";
import { formatMinutes } from "@/lib/format";

type Progress = { completed: number; total: number; percent: number };

export function RoadmapGroupView({
  group,
  tracks,
  progressBySlug,
  signedIn,
}: {
  group: RoadmapGroup;
  tracks: RoadmapSummary[];
  progressBySlug: Map<string, Progress>;
  signedIn: boolean;
}) {
  const moduleCount = tracks.reduce((sum, track) => sum + track.moduleCount, 0);
  const topicCount = tracks.reduce((sum, track) => sum + track.topicCount, 0);
  const totalMinutes = tracks.reduce((sum, track) => sum + track.totalMinutes, 0);

  return (
    <>
      <div className="border-b border-line">
        <div className="shell-wide py-3 text-xs text-muted">
          <Link href="/roadmaps" className="transition-colors hover:text-accent">
            Roadmaps
          </Link>
          <span className="mx-2 text-muted">/</span>
          <span>{group.title}</span>
        </div>
      </div>

      <header className="border-b border-line">
        <div className="shell-wide py-10 md:py-14">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.12em] text-muted">
                <span>Track group</span>
                <span aria-hidden>·</span>
                <span>{tracks.length} tracks</span>
                <span aria-hidden>·</span>
                <span>{topicCount} topics</span>
              </div>
              <h1 className="h1 mt-4 max-w-3xl">{group.title}</h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">
                {group.description}
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                The tracks are independent and self-paced. Pick the one that
                matches your background; each keeps its own progress.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-2">
                <Link href="/roadmaps" className="btn btn-lg">
                  <ArrowLeft size={14} /> All roadmaps
                </Link>
                {!signedIn ? (
                  <Link
                    href={`/sign-in?next=/roadmaps/${group.slug}`}
                    className="btn btn-lg"
                  >
                    Sign in to track progress
                  </Link>
                ) : null}
              </div>
            </div>

            <div className="rounded-[10px] border border-line bg-card p-4">
              <p className="eyebrow">At a glance</p>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-muted">Tracks</dt>
                  <dd className="mono text-base text-white">{tracks.length}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-muted">
                    <Layers3 size={12} /> Modules
                  </dt>
                  <dd className="mono text-base text-white">{moduleCount}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-muted">Topics</dt>
                  <dd className="mono text-base text-white">{topicCount}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="flex items-center gap-1.5 text-muted">
                    <Clock3 size={12} /> Reading
                  </dt>
                  <dd className="mono text-base text-white">
                    {formatMinutes(totalMinutes)}
                  </dd>
                </div>
              </dl>
              <div className="mt-4 border-t border-line pt-4">
                <p className="eyebrow mb-3">Tracks in this group</p>
                <ul className="space-y-1.5">
                  {tracks.map((track) => (
                    <li key={track.id}>
                      <ScrollToButton
                        targetId={`track-${track.slug}`}
                        className="flex w-full items-center justify-between gap-3 text-left text-sm text-muted transition-colors hover:text-accent"
                      >
                        <span className="truncate">{track.title}</span>
                        <ArrowRight size={13} className="shrink-0" />
                      </ScrollToButton>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-muted">
                {signedIn
                  ? "Progress is tracked separately for each track."
                  : "Sign in to keep progress separately for each track."}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="shell-wide py-10 md:py-14">
        <div className="mb-6 border-b border-line pb-4">
          <p className="eyebrow">Choose your track</p>
          <h2 className="h2 mt-2">Pick the path that fits your starting point.</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            Each track opens into its own roadmap with modules, topics,
            exercises, and primary resources.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {tracks.map((track) => (
            <div
              key={track.id}
              id={`track-${track.slug}`}
              className="h-full scroll-mt-24"
            >
              <RoadmapCard
                roadmap={track}
                progress={progressBySlug.get(track.slug) ?? null}
                ctaLabel="Explore this track"
                showAudience
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
