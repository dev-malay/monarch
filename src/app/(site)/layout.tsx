import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getSession } from "@/lib/auth/session";
import { getEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const session = await getSession();
  const env = getEnv();
  const sessionUser = session?.user as
    | {
        name?: string;
        email?: string;
        username?: string | null;
        role?: string;
      }
    | undefined;

  const isAdmin = Boolean(
    sessionUser &&
      (sessionUser.role === "admin" ||
        (env.ADMIN_EMAIL &&
          sessionUser.email?.toLowerCase() === env.ADMIN_EMAIL.toLowerCase())),
  );

  const headerUser =
    sessionUser?.email
      ? {
          name: sessionUser.name ?? "Member",
          email: sessionUser.email,
          username: sessionUser.username ?? null,
          isAdmin,
        }
      : null;

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader user={headerUser} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
