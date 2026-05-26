import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Badge,
  Container,
} from "@dtsports/design-system";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { Tournament } from "@/lib/snooker/types";
import { TournamentTabs } from "./_components/TournamentTabs";

export default async function PublicTournamentLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from("tournaments")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  const t = data as Tournament | null;
  if (!t) notFound();

  return (
    <main className="min-h-screen bg-background">
      <Container className="py-6 md:py-10 max-w-6xl">
        <Link
          href="/"
          className="inline-flex items-center text-text-muted text-sm hover:text-foreground mb-4"
        >
          ← DT Sports Snooker
        </Link>
        <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-semibold leading-tight">
              {t.name}
            </h1>
            <p className="text-sm text-text-muted mt-1">
              {t.venue ? t.venue : "No venue set"}
              {t.start_date && (
                <>
                  {" · "}
                  {new Date(t.start_date).toLocaleDateString()}
                  {t.end_date
                    ? ` – ${new Date(t.end_date).toLocaleDateString()}`
                    : ""}
                </>
              )}
            </p>
          </div>
          <Badge variant="muted-outline" shape="pill">
            {t.status.replace("_", " ")}
          </Badge>
        </div>

        <TournamentTabs slug={t.slug} />

        <div className="mt-6">{children}</div>
      </Container>
    </main>
  );
}
