import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/admin-nav";
import { getSession, isAdminUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/sign-in?next=/admin");
  const allowed = await isAdminUser(session.user.id);
  if (!allowed) notFound();

  return (
    <div className="shell-wide grid gap-8 py-8 md:py-10 lg:grid-cols-[190px_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <AdminNav />
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
