import type { ReactNode } from "react";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[10px] border border-dashed border-[#2d2d2d] px-6 py-14 text-center">
      {icon ? <div className="mb-4 text-[#555]">{icon}</div> : null}
      <h3 className="text-[16px] font-medium">{title}</h3>
      <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
