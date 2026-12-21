import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { createArticleAction, updateArticleAction } from "@/actions/admin";
import { CheckboxField, Field, FormActions } from "./form-fields";

export type AdminArticleRecord = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  kind: string;
  category: string;
  tags: string | null;
  readingMinutes: number;
  featured: boolean;
  published: boolean;
};

export function ArticleForm({ article }: { article?: AdminArticleRecord }) {
  const editing = Boolean(article);
  const action = article
    ? updateArticleAction.bind(null, article.id)
    : createArticleAction;

  return (
    <form action={action} className="space-y-6">
      <div className="card space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" htmlFor="title">
            <input
              id="title"
              name="title"
              className="input"
              defaultValue={article?.title}
              maxLength={180}
              required
            />
          </Field>
          <Field label="Slug" htmlFor="slug" hint="Leave blank to derive it from the title.">
            <input
              id="slug"
              name="slug"
              className="input"
              defaultValue={article?.slug}
              maxLength={140}
              placeholder="lowercase-url-slug"
            />
          </Field>
        </div>

        <Field
          label="Excerpt"
          htmlFor="excerpt"
          hint="Shown on index cards and in search results."
        >
          <textarea
            id="excerpt"
            name="excerpt"
            className="input min-h-[72px]"
            defaultValue={article?.excerpt}
            maxLength={400}
            required
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Kind" htmlFor="kind">
            <select id="kind" name="kind" className="input" defaultValue={article?.kind ?? "editorial"}>
              <option value="editorial">Field note</option>
              <option value="comparison">Comparison</option>
              <option value="student">Student guide</option>
              <option value="guide">Guide</option>
            </select>
          </Field>
          <Field label="Category" htmlFor="category">
            <input
              id="category"
              name="category"
              className="input"
              defaultValue={article?.category}
              maxLength={80}
              placeholder="Evaluation"
              required
            />
          </Field>
          <Field label="Reading minutes" htmlFor="readingMinutes">
            <input
              id="readingMinutes"
              name="readingMinutes"
              type="number"
              min={1}
              max={180}
              className="input"
              defaultValue={article?.readingMinutes ?? 6}
              required
            />
          </Field>
        </div>

        <Field label="Tags" htmlFor="tags" hint="Comma separated. Used for related reading.">
          <input
            id="tags"
            name="tags"
            className="input"
            defaultValue={article?.tags ?? ""}
            maxLength={300}
          />
        </Field>

        <Field
          label="Content"
          htmlFor="content"
          hint="Markdown. Use ## and ### headings, paragraphs, lists, blockquotes, and links."
        >
          <textarea
            id="content"
            name="content"
            className="input min-h-[460px] font-mono text-sm"
            defaultValue={article?.content}
            required
          />
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <CheckboxField
          name="featured"
          label="Featured"
          description="Pinned to the field notes index and home page when space allows."
          defaultChecked={article?.featured ?? false}
        />
        <CheckboxField
          name="published"
          label="Published"
          description="Visible at /blog, /compare, and /students."
          defaultChecked={article?.published ?? true}
        />
      </div>

      {article?.published ? (
        <Link
          href={`/blog/${article.slug}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-accent"
        >
          Open public article <ArrowUpRight size={12} />
        </Link>
      ) : null}

      <FormActions
        cancelHref="/admin/articles"
        submitLabel={editing ? "Save article" : "Create article"}
      />
    </form>
  );
}
