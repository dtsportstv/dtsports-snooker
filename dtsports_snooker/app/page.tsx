import Link from "next/link";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Container,
  LivePill,
} from "@dtsports/design-system";
import { LayoutDashboard, ListChecks, Radio, Trophy, Tv, Users } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { Tournament } from "@/lib/snooker/types";

export const dynamic = "force-dynamic";

const sections = [
  {
    href: "/admin",
    title: "Admin",
    description:
      "Organizers set up tournaments, groups, knockout brackets, and assign matches to tables.",
    icon: LayoutDashboard,
    cta: "Open admin",
  },
  {
    href: "/table",
    title: "Table scoring",
    description:
      "Players or referees enter a 6-digit PIN to score the match assigned to that table.",
    icon: ListChecks,
    cta: "Find your table",
  },
  {
    href: "/live",
    title: "Live score",
    description:
      "Public live scoreboard for every table, with embedded YouTube streams.",
    icon: Radio,
    cta: "Watch live",
  },
  {
    href: "/scoreboard",
    title: "OBS overlay",
    description:
      "Per-table broadcast scoreboard URL for OBS browser sources — transparent lower-third.",
    icon: Tv,
    cta: "Pick a table",
  },
  {
    href: "/players",
    title: "Player pool",
    description:
      "Every player on the platform — profile, lifetime record, and match history.",
    icon: Users,
    cta: "Browse players",
  },
];

export default async function HomePage() {
  const sb = getSupabaseAdmin();
  const { data: tData } = await sb
    .from("tournaments")
    .select("*")
    .order("start_date", { ascending: false, nullsFirst: false })
    .limit(6);
  const tournaments = (tData ?? []) as Tournament[];
  return (
    <main id="main" className="min-h-screen bg-background">
      <Container className="py-10 md:py-16">
        <div className="flex items-center justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-text-subtle">
                DT Sports
              </span>
              <LivePill label="Snooker" />
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight">
              DT Sports Snooker
            </h1>
            <p className="mt-2 text-text-muted max-w-2xl">
              The tournament platform for snooker organizers — group stage,
              knockout brackets, per-table scoring, public live score, and
              broadcast-ready OBS overlays.
            </p>
          </div>
          <Button asChild variant="accent" size="lg" className="hidden sm:inline-flex">
            <Link href="/admin">Open admin</Link>
          </Button>
        </div>

        {tournaments.length > 0 && (
          <section className="mb-10">
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="h-4 w-4 text-brand-forest" strokeWidth={1.75} />
              <h2 className="font-display text-lg font-semibold">Tournaments</h2>
            </div>
            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
              {tournaments.map((t) => (
                <Link key={t.id} href={`/t/${t.slug}`} className="block">
                  <Card className="hover:border-border-strong transition-colors">
                    <CardHeader>
                      <CardTitle>{t.name}</CardTitle>
                      <CardDescription>
                        {t.venue ? `${t.venue} · ` : ""}
                        {t.start_date
                          ? new Date(t.start_date).toLocaleDateString()
                          : ""}
                        {t.end_date
                          ? ` – ${new Date(t.end_date).toLocaleDateString()}`
                          : ""}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <span className="text-xs text-text-muted uppercase tracking-[0.06em]">
                        {t.status.replace("_", " ")}
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
          {sections.map((s) => {
            const Icon = s.icon;
            return (
              <Card
                key={s.href}
                className="flex flex-col hover:border-border-strong transition-colors"
              >
                <CardHeader className="flex-col items-start">
                  <div className="flex items-center gap-2">
                    <Icon
                      className="h-5 w-5 text-brand-forest"
                      strokeWidth={1.75}
                    />
                    <CardTitle>{s.title}</CardTitle>
                  </div>
                  <CardDescription>{s.description}</CardDescription>
                </CardHeader>
                <CardContent className="mt-auto">
                  <Button asChild variant="secondary" size="sm">
                    <Link href={s.href}>{s.cta} &rarr;</Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </Container>
    </main>
  );
}
