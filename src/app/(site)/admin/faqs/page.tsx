import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import { ChevronDown, HelpCircle, Plus } from "lucide-react";
import { deleteFaqAction, saveFaqAction } from "@/actions/admin";
import { AdminHeader, AdminNotice } from "@/components/admin/admin-header";
import { DeleteButton } from "@/components/admin/delete-button";
import { CheckboxField, Field } from "@/components/admin/form-fields";
import { getDb } from "@/db";
import { faqs } from "@/db/schema";

export const metadata: Metadata = {
  title: "FAQs · Admin",
  robots: { index: false, follow: false },
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminFaqsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const rows = await getDb().select().from(faqs).orderBy(asc(faqs.sortOrder));

  return (
    <div>
      <AdminHeader
        title="FAQs"
        description={`${rows.length} questions. These appear on /faq and in support surfaces. Drafts stay hidden from the public page.`}
      />
      <AdminNotice notice={first(params.notice)} error={first(params.error)} />

      <details className="card mb-5 p-4" open>
        <summary className="flex cursor-pointer list-none items-center justify-between">
          <span className="inline-flex items-center gap-2 text-sm font-medium">
            <Plus size={14} /> Add a question
          </span>
          <ChevronDown size={15} className="text-muted" />
        </summary>
        <form action={saveFaqAction} className="mt-4 space-y-3 border-t border-line pt-4">
          <Field label="Question" htmlFor="new-question">
            <input
              id="new-question"
              name="question"
              className="input"
              maxLength={240}
              required
            />
          </Field>
          <Field label="Answer" htmlFor="new-answer">
            <textarea
              id="new-answer"
              name="answer"
              className="input min-h-[88px]"
              maxLength={1200}
              required
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
            <Field label="Sort order" htmlFor="new-sort">
              <input
                id="new-sort"
                name="sortOrder"
                type="number"
                min={0}
                max={999}
                defaultValue={(rows.at(-1)?.sortOrder ?? 0) + 10}
                className="input"
              />
            </Field>
            <div className="flex items-end">
              <CheckboxField
                name="published"
                label="Published"
                description="Visible on the FAQ page."
                defaultChecked
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">
            Create FAQ
          </button>
        </form>
      </details>

      <div className="space-y-3">
        {rows.map((row) => (
          <details key={row.id} className="card p-4">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3">
              <span className="flex min-w-0 items-start gap-2.5">
                <HelpCircle size={14} className="mt-0.5 shrink-0 text-muted" />
                <span>
                  <span className="block text-sm font-medium">{row.question}</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    Order {row.sortOrder} · {row.published ? "Published" : "Draft"}
                  </span>
                </span>
              </span>
              <ChevronDown size={15} className="mt-0.5 shrink-0 text-muted" />
            </summary>
            <form action={saveFaqAction} className="mt-4 space-y-3 border-t border-line pt-4">
              <input type="hidden" name="id" value={row.id} />
              <Field label="Question" htmlFor={`question-${row.id}`}>
                <input
                  id={`question-${row.id}`}
                  name="question"
                  className="input"
                  defaultValue={row.question}
                  maxLength={240}
                  required
                />
              </Field>
              <Field label="Answer" htmlFor={`answer-${row.id}`}>
                <textarea
                  id={`answer-${row.id}`}
                  name="answer"
                  className="input min-h-[88px]"
                  defaultValue={row.answer}
                  maxLength={1200}
                  required
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
                <Field label="Sort order" htmlFor={`sort-${row.id}`}>
                  <input
                    id={`sort-${row.id}`}
                    name="sortOrder"
                    type="number"
                    min={0}
                    max={999}
                    defaultValue={row.sortOrder}
                    className="input"
                  />
                </Field>
                <div className="flex items-end">
                  <CheckboxField
                    name="published"
                    label="Published"
                    description="Visible on the FAQ page."
                    defaultChecked={row.published}
                  />
                </div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <button type="submit" className="btn btn-primary btn-sm">
                  Save FAQ
                </button>
              </div>
            </form>
            <form action={deleteFaqAction} className="mt-3 flex justify-end border-t border-line pt-3">
              <input type="hidden" name="id" value={row.id} />
              <DeleteButton label="Delete question" />
            </form>
          </details>
        ))}
        {rows.length === 0 ? (
          <p className="rounded-[10px] border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
            No FAQs yet. Add the first question above.
          </p>
        ) : null}
      </div>
    </div>
  );
}
