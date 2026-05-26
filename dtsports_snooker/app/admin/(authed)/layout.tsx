import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AppShell,
  AppMain,
  Sidebar,
  SidebarBody,
  SidebarFooter,
  SidebarHeader,
  SidebarItem,
  SidebarSection,
  ThemeToggle,
  TopBar,
} from "@dtsports/design-system";
import {
  Calendar,
  Home,
  LogOut,
  Trophy,
  Users,
} from "lucide-react";
import { getAdminEmail } from "@/lib/supabase/admin-guard";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const email = await getAdminEmail();
  if (!email) redirect("/admin/login");

  return (
    <AppShell>
      <Sidebar>
        <SidebarHeader>
          <Link href="/admin" className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-sm bg-brand-forest text-brand-forest-foreground grid place-items-center text-xs font-bold">
              DT
            </div>
            <span className="font-display text-sm font-semibold">
              Snooker Admin
            </span>
          </Link>
        </SidebarHeader>
        <SidebarBody>
          <SidebarSection label="Manage">
            <SidebarItem asChild>
              <Link href="/admin">
                <Home className="h-4 w-4" strokeWidth={1.75} />
                <span className="flex-1 truncate">Tournaments</span>
              </Link>
            </SidebarItem>
            <SidebarItem asChild>
              <Link href="/admin/players">
                <Users className="h-4 w-4" strokeWidth={1.75} />
                <span className="flex-1 truncate">Player pool</span>
              </Link>
            </SidebarItem>
          </SidebarSection>
          <SidebarSection label="Public">
            <SidebarItem asChild>
              <Link href="/live" target="_blank">
                <Calendar className="h-4 w-4" strokeWidth={1.75} />
                <span className="flex-1 truncate">Live scores</span>
              </Link>
            </SidebarItem>
            <SidebarItem asChild>
              <Link href="/scoreboard" target="_blank">
                <Trophy className="h-4 w-4" strokeWidth={1.75} />
                <span className="flex-1 truncate">OBS overlays</span>
              </Link>
            </SidebarItem>
          </SidebarSection>
        </SidebarBody>
        <SidebarFooter>
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/admin/me"
              className="min-w-0 flex-1 rounded-sm px-1.5 py-1 text-xs text-text-muted hover:text-foreground hover:bg-bg-subtle transition-colors"
              aria-label="Your account"
            >
              <div className="truncate">{email}</div>
            </Link>
            <form action="/admin/logout" method="post">
              <button
                type="submit"
                aria-label="Sign out"
                className="rounded-sm p-1 hover:bg-bg-subtle text-text-muted"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </form>
          </div>
        </SidebarFooter>
      </Sidebar>
      <AppMain>
        <TopBar>
          <div className="text-sm font-medium">DT Sports Snooker</div>
          <div className="flex-1" />
          <ThemeToggle />
        </TopBar>
        <div id="main" className="flex-1 min-h-0">
          {children}
        </div>
      </AppMain>
    </AppShell>
  );
}
