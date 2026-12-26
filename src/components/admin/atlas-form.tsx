import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { createAtlasAction, updateAtlasAction } from "@/actions/admin";
import { difficulties } from "@/config/site";
import { CheckboxField, Field, FormActions } from "./form-fields";

export type AdminAtlasFileRecord = {
  path: string;
  title: string;
  summary: string;
};

export type AdminAtlasCheckpointRecord = {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type AdminAtlasRecord = {
  id: string;
  slug: string;
  title: string;
  resourceId: string;
  excerpt: string;
  architectureMarkdown: string;
  difficulty: string;
  estimatedMinutes: number;
  sortOrder: number;
  featured: boolean;
  flagship: boolean;
  published: boolean;
  missionTitle: string;
  missionBrief: string;
  missionSteps: string[];
  missionDeliverable: string;
  files: AdminAtlasFileRecord[];
  checkpoints: AdminAtlasCheckpointRecord[];
  topicSlugs: string[];
};

const EMPTY_FILE: AdminAtlasFileRecord = {
  path: "",
  title: "",
  summary: "",
};

const EMPTY_CHECKPOINT: AdminAtlasCheckpointRecord = {
  prompt: "",
  options: [],
  correctIndex: 0,
  explanation: "",
};

const FILE_SLOTS = [0, 1, 2, 3, 4] as const;
const CHECKPOINT_SLOTS = [0, 1, 2] as const;
const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;

export function AtlasForm({
  atlas,
  githubResources,
  topics,
}: {
  atlas?: AdminAtlasRecord;
  githubResources: Array<{
    id: string;
    title: string;
    owner: string | null;
    repo: string | null;
  }>;
  topics: Array<{ slug: string; title: string; roadmapTitle: string }>;
}) {
  const editing = Boolean(atlas);
  const action = atlas
    ? updateAtlasAction.bind(null, atlas.id)
    : createAtlasAction;

  return (
    <form action={action} className="space-y-6">
      <section className="card space-y-4 p-5">
        <div>
          <h2 className="h3">Overview</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            The tour title, the GitHub repository it dissects, and the summary
            shown on cards and search results.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" htmlFor="title">
            <input
              id="title"
              name="title"
              className="input"
              defaultValue={atlas?.title}
              maxLength={180}
              required
            />
          </Field>
          <Field
            label="Slug"
            htmlFor="slug"
            hint="Leave blank to derive it from the title."
          >
            <input
              id="slug"
              name="slug"
              className="input"
              defaultValue={atlas?.slug}
              maxLength={140}
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
              placeholder="lowercase-url-slug"
            />
          </Field>
        </div>

        <Field
          label="GitHub repository"
          htmlFor="resourceId"
          hint="The Atlas guide reads five files from this repository."
        >
          <select
            id="resourceId"
            name="resourceId"
            className="input"
            defaultValue={atlas?.resourceId ?? ""}
            required
          >
            <option value="" disabled>
              Choose a GitHub resource
            </option>
            {githubResources.map((resource) => (
              <option key={resource.id} value={resource.id}>
                {resource.owner && resource.repo
                  ? `${resource.owner}/${resource.repo} - ${resource.title}`
                  : resource.title}
              </option>
            ))}
          </select>
        </Field>

        <Field
          label="Excerpt"
          htmlFor="excerpt"
          hint="16-500 characters. Plain-English promise for the tour."
        >
          <textarea
            id="excerpt"
            name="excerpt"
            className="input min-h-[84px]"
            defaultValue={atlas?.excerpt}
            maxLength={500}
            required
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Difficulty" htmlFor="difficulty">
            <select
              id="difficulty"
              name="difficulty"
              className="input"
              defaultValue={atlas?.difficulty ?? "intermediate"}
            >
              {difficulties.map((difficulty) => (
                <option key={difficulty.value} value={difficulty.value}>
                  {difficulty.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Estimated minutes" htmlFor="estimatedMinutes">
            <input
              id="estimatedMinutes"
              name="estimatedMinutes"
              type="number"
              min={1}
              max={600}
              className="input"
              defaultValue={atlas?.estimatedMinutes ?? 40}
              required
            />
          </Field>
          <Field label="Sort order" htmlFor="sortOrder" hint="Lower shows first.">
            <input
              id="sortOrder"
              name="sortOrder"
              type="number"
              min={0}
              max={999}
              className="input"
              defaultValue={atlas?.sortOrder ?? 0}
            />
          </Field>
        </div>
      </section>

      <section className="card space-y-4 p-5">
        <div>
          <h2 className="h3">Architecture</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Markdown shown before the reading path. Use headings, numbered
            steps, lists, tables, blockquotes, inline code, and fenced code.
          </p>
        </div>
        <Field label="Architecture markdown" htmlFor="architectureMarkdown">
          <textarea
            id="architectureMarkdown"
            name="architectureMarkdown"
            className="input min-h-[320px] font-mono text-xs leading-relaxed"
            defaultValue={atlas?.architectureMarkdown}
            maxLength={30000}
            required
          />
        </Field>
      </section>

      <section className="card space-y-5 p-5">
        <div>
          <h2 className="h3">Reading path</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Exactly five files, in reading order. Paths are relative to the
            repository root and link to the matching GitHub blob.
          </p>
        </div>
        {FILE_SLOTS.map((index) => {
          const file = atlas?.files[index] ?? EMPTY_FILE;
          return (
            <div
              key={index}
              className="space-y-3 rounded-lg border border-line p-4"
            >
              <p className="eyebrow">
                File {String(index + 1).padStart(2, "0")}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Repository path"
                  htmlFor={`file_${index}_path`}
                >
                  <input
                    id={`file_${index}_path`}
                    name={`file_${index}_path`}
                    className="input mono text-xs"
                    defaultValue={file.path}
                    maxLength={300}
                    placeholder="src/module/file.ts"
                    required
                  />
                </Field>
                <Field label="Title" htmlFor={`file_${index}_title`}>
                  <input
                    id={`file_${index}_title`}
                    name={`file_${index}_title`}
                    className="input"
                    defaultValue={file.title}
                    maxLength={160}
                    placeholder="What this file is responsible for"
                    required
                  />
                </Field>
              </div>
              <Field
                label="Reading note"
                htmlFor={`file_${index}_summary`}
                hint="What to notice as the reader opens this file."
              >
                <textarea
                  id={`file_${index}_summary`}
                  name={`file_${index}_summary`}
                  className="input min-h-[64px]"
                  defaultValue={file.summary}
                  maxLength={800}
                  required
                />
              </Field>
            </div>
          );
        })}
      </section>

      <section className="card space-y-5 p-5">
        <div>
          <h2 className="h3">Checkpoints</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Exactly three questions. Enter one answer option per line (2-6
            options) and pick the letter of the correct line.
          </p>
        </div>
        {CHECKPOINT_SLOTS.map((index) => {
          const checkpoint =
            atlas?.checkpoints[index] ?? EMPTY_CHECKPOINT;
          return (
            <div
              key={index}
              className="space-y-3 rounded-lg border border-line p-4"
            >
              <p className="eyebrow">
                Checkpoint {String(index + 1).padStart(2, "0")}
              </p>
              <Field label="Question" htmlFor={`checkpoint_${index}_prompt`}>
                <textarea
                  id={`checkpoint_${index}_prompt`}
                  name={`checkpoint_${index}_prompt`}
                  className="input min-h-[64px]"
                  defaultValue={checkpoint.prompt}
                  maxLength={500}
                  required
                />
              </Field>
              <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px]">
                <Field
                  label="Answer options"
                  htmlFor={`checkpoint_${index}_options`}
                  hint="One option per line. Up to six options."
                >
                  <textarea
                    id={`checkpoint_${index}_options`}
                    name={`checkpoint_${index}_options`}
                    className="input min-h-[112px] text-sm"
                    defaultValue={checkpoint.options.join("\n")}
                    required
                  />
                </Field>
                <Field
                  label="Correct option"
                  htmlFor={`checkpoint_${index}_correctIndex`}
                  hint="A is the first line."
                >
                  <select
                    id={`checkpoint_${index}_correctIndex`}
                    name={`checkpoint_${index}_correctIndex`}
                    className="input"
                    defaultValue={String(checkpoint.correctIndex)}
                  >
                    {OPTION_LETTERS.map((letter, optionIndex) => (
                      <option key={letter} value={optionIndex}>
                        Option {letter}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field
                label="Explanation"
                htmlFor={`checkpoint_${index}_explanation`}
                hint="Shown after answering, whether right or wrong."
              >
                <textarea
                  id={`checkpoint_${index}_explanation`}
                  name={`checkpoint_${index}_explanation`}
                  className="input min-h-[64px]"
                  defaultValue={checkpoint.explanation}
                  maxLength={900}
                  required
                />
              </Field>
            </div>
          );
        })}
      </section>

      <section className="card space-y-4 p-5">
        <div>
          <h2 className="h3">Build mission</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            A small project that turns the reading into working code.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Mission title" htmlFor="missionTitle">
            <input
              id="missionTitle"
              name="missionTitle"
              className="input"
              defaultValue={atlas?.missionTitle}
              maxLength={180}
              required
            />
          </Field>
          <Field label="Deliverable" htmlFor="missionDeliverable">
            <input
              id="missionDeliverable"
              name="missionDeliverable"
              className="input"
              defaultValue={atlas?.missionDeliverable}
              maxLength={1000}
              placeholder="What the reader ends up with"
              required
            />
          </Field>
        </div>
        <Field label="Brief" htmlFor="missionBrief">
          <textarea
            id="missionBrief"
            name="missionBrief"
            className="input min-h-[84px]"
            defaultValue={atlas?.missionBrief}
            maxLength={1000}
            required
          />
        </Field>
        <Field
          label="Steps"
          htmlFor="missionSteps"
          hint="One step per line. Between one and ten steps."
        >
          <textarea
            id="missionSteps"
            name="missionSteps"
            className="input min-h-[120px]"
            defaultValue={atlas?.missionSteps.join("\n")}
            required
          />
        </Field>
      </section>

      <section className="card space-y-4 p-5">
        <div>
          <h2 className="h3">Linked topics</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Monarch topics that explain the concepts behind this code.
            Hold Ctrl or Cmd to select more than one.
          </p>
        </div>
        <Field label="Topics" htmlFor="topicSlugs">
          <select
            id="topicSlugs"
            name="topicSlugs"
            multiple
            size={12}
            className="input min-h-[220px] py-2"
            defaultValue={atlas?.topicSlugs ?? []}
            required
          >
            {topics.map((topic) => (
              <option key={topic.slug} value={topic.slug}>
                {topic.roadmapTitle} / {topic.title}
              </option>
            ))}
          </select>
        </Field>
      </section>

      <div className="grid gap-3 sm:grid-cols-3">
        <CheckboxField
          name="featured"
          label="Featured"
          description="Eligible for the home page, GitHub strip, and featured rows."
          defaultChecked={atlas?.featured ?? false}
        />
        <CheckboxField
          name="flagship"
          label="Flagship"
          description="One flagship at a time. Setting this clears it on other Atlas guides."
          defaultChecked={atlas?.flagship ?? false}
        />
        <CheckboxField
          name="published"
          label="Published"
          description="Visible on /atlas, search, and the sitemap."
          defaultChecked={atlas?.published ?? true}
        />
      </div>

      {atlas?.published ? (
        <Link
          href={`/atlas/${atlas.slug}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-accent"
        >
          View public Atlas guide <ExternalLink size={12} />
        </Link>
      ) : null}

      <FormActions
        cancelHref="/admin/atlas"
        submitLabel={editing ? "Save Atlas guide" : "Create Atlas guide"}
      />
    </form>
  );
}
