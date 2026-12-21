import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { createResourceAction, updateResourceAction } from "@/actions/admin";
import { difficulties, resourceTypes } from "@/config/site";
import { CheckboxField, Field, FormActions } from "./form-fields";

export type AdminResourceRecord = {
  id: string;
  title: string;
  slug: string;
  description: string;
  url: string;
  source: string | null;
  type: string;
  categoryId: string | null;
  difficulty: string;
  language: string;
  creator: string | null;
  duration: string | null;
  featured: boolean;
  published: boolean;
};

export function ResourceForm({
  resource,
  categories,
  tags = "",
}: {
  resource?: AdminResourceRecord;
  categories: Array<{ id: string; name: string }>;
  tags?: string;
}) {
  const editing = Boolean(resource);
  const action = resource
    ? updateResourceAction.bind(null, resource.id)
    : createResourceAction;

  return (
    <form action={action} className="space-y-6">
      <div className="card space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" htmlFor="title">
            <input
              id="title"
              name="title"
              className="input"
              defaultValue={resource?.title}
              maxLength={160}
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
              defaultValue={resource?.slug}
              maxLength={120}
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
              placeholder="lowercase-url-slug"
            />
          </Field>
        </div>

        <Field
          label="Description"
          htmlFor="description"
          hint="12–800 characters. Explain why this source is worth a reader's time."
        >
          <textarea
            id="description"
            name="description"
            className="input min-h-[96px]"
            defaultValue={resource?.description}
            maxLength={800}
            required
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-[1fr_130px]">
          <Field label="URL" htmlFor="url" hint="The original source, opened in a new tab.">
            <input
              id="url"
              name="url"
              type="url"
              className="input"
              defaultValue={resource?.url}
              placeholder="https://…"
              required
            />
          </Field>
          <Field label="Source label" htmlFor="source">
            <input
              id="source"
              name="source"
              className="input"
              defaultValue={resource?.source ?? ""}
              maxLength={120}
              placeholder="OpenAI"
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Type" htmlFor="type">
            <select id="type" name="type" className="input" defaultValue={resource?.type ?? "documentation"}>
              {resourceTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Difficulty" htmlFor="difficulty">
            <select
              id="difficulty"
              name="difficulty"
              className="input"
              defaultValue={resource?.difficulty ?? "beginner"}
            >
              {difficulties.map((difficulty) => (
                <option key={difficulty.value} value={difficulty.value}>
                  {difficulty.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Language" htmlFor="language">
            <select
              id="language"
              name="language"
              className="input"
              defaultValue={resource?.language ?? "en"}
            >
              <option value="en">English</option>
              <option value="hi">Hindi</option>
            </select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category" htmlFor="categoryId">
            <select
              id="categoryId"
              name="categoryId"
              className="input"
              defaultValue={resource?.categoryId ?? ""}
            >
              <option value="">No category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Tags" htmlFor="tags" hint="Comma separated. Up to 12.">
            <input id="tags" name="tags" className="input" defaultValue={tags} maxLength={300} />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Creator" htmlFor="creator">
            <input
              id="creator"
              name="creator"
              className="input"
              defaultValue={resource?.creator ?? ""}
              maxLength={120}
              placeholder="Author or organization"
            />
          </Field>
          <Field label="Duration" htmlFor="duration">
            <input
              id="duration"
              name="duration"
              className="input"
              defaultValue={resource?.duration ?? ""}
              maxLength={60}
              placeholder="e.g. 45 min"
            />
          </Field>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <CheckboxField
          name="featured"
          label="Featured"
          description="Eligible for the home page and featured library rows."
          defaultChecked={resource?.featured ?? false}
        />
        <CheckboxField
          name="published"
          label="Published"
          description="Visible on the public site, search, and filters."
          defaultChecked={resource?.published ?? true}
        />
      </div>

      {resource?.type === "github" && resource.url ? (
        <Link
          href={resource.url}
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-accent"
        >
          Check the repository <ArrowUpRight size={12} />
        </Link>
      ) : null}

      <FormActions
        cancelHref="/admin/resources"
        submitLabel={editing ? "Save resource" : "Create resource"}
      />
    </form>
  );
}
