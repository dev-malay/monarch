import type { ReactNode } from "react";

export function AdminHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="eyebrow mb-2">Admin</p>
        <h1 className="h1">{title}</h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function AdminNotice({
  notice,
  error,
}: {
  notice?: string;
  error?: string;
}) {
  if (!notice && !error) return null;
  return (
    <div
      role={error ? "alert" : "status"}
      className={`mb-5 rounded-lg border px-3 py-2.5 text-sm ${
        error
          ? "border-[#4a2424] bg-[#150b0b] text-[#e7a5a5]"
          : "border-[#243c2a] bg-[#0b140d] text-[#a9d7b5]"
      }`}
    >
      {error ?? notice}
    </div>
  );
}
