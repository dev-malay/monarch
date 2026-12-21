import type { ReactNode } from "react";
import Link from "next/link";

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="label">
        {label}
      </label>
      {children}
      {hint ? <p className="hint mt-1">{hint}</p> : null}
    </div>
  );
}

export function CheckboxField({
  name,
  label,
  description,
  defaultChecked = false,
}: {
  name: string;
  label: string;
  description?: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-start gap-2.5 rounded-lg border border-line px-3 py-2.5">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="mt-0.5 h-3.5 w-3.5 accent-[#93a5f5]"
      />
      <span>
        <span className="block text-sm text-white">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-xs leading-relaxed text-muted">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}

export function FormActions({
  cancelHref,
  submitLabel,
  pendingLabel,
}: {
  cancelHref: string;
  submitLabel: string;
  pendingLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
      <Link href={cancelHref} className="btn">
        Cancel
      </Link>
      <button type="submit" className="btn btn-primary">
        {submitLabel}
        {pendingLabel ? <span className="sr-only"> {pendingLabel}</span> : null}
      </button>
    </div>
  );
}
