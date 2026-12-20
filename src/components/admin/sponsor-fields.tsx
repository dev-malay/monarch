import { CheckboxField, Field } from "./form-fields";

export type AdminSponsorRecord = {
  id: string;
  name: string;
  url: string;
  description: string | null;
  logoUrl: string | null;
  sortOrder: number;
  published: boolean;
};

export function SponsorFields({ sponsor }: { sponsor?: AdminSponsorRecord }) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Name" htmlFor={`sponsor-name-${sponsor?.id ?? "new"}`}>
          <input
            id={`sponsor-name-${sponsor?.id ?? "new"}`}
            name="name"
            className="input"
            defaultValue={sponsor?.name}
            maxLength={120}
            required
          />
        </Field>
        <Field label="URL" htmlFor={`sponsor-url-${sponsor?.id ?? "new"}`}>
          <input
            id={`sponsor-url-${sponsor?.id ?? "new"}`}
            name="url"
            type="url"
            className="input"
            defaultValue={sponsor?.url}
            placeholder="https://…"
            required
          />
        </Field>
      </div>
      <Field
        label="Description"
        htmlFor={`sponsor-description-${sponsor?.id ?? "new"}`}
      >
        <input
          id={`sponsor-description-${sponsor?.id ?? "new"}`}
          name="description"
          className="input"
          defaultValue={sponsor?.description ?? ""}
          maxLength={280}
        />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label="Logo URL"
          htmlFor={`sponsor-logo-${sponsor?.id ?? "new"}`}
          hint="Optional. Falls back to the site favicon."
        >
          <input
            id={`sponsor-logo-${sponsor?.id ?? "new"}`}
            name="logoUrl"
            type="url"
            className="input"
            defaultValue={sponsor?.logoUrl ?? ""}
          />
        </Field>
        <Field label="Sort order" htmlFor={`sponsor-sort-${sponsor?.id ?? "new"}`}>
          <input
            id={`sponsor-sort-${sponsor?.id ?? "new"}`}
            name="sortOrder"
            type="number"
            min={0}
            max={999}
            className="input"
            defaultValue={sponsor?.sortOrder ?? 0}
          />
        </Field>
      </div>
      <CheckboxField
        name="published"
        label="Published"
        description="Shown in the site footer and support surfaces."
        defaultChecked={sponsor?.published ?? true}
      />
    </>
  );
}
