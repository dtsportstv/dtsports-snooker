import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Badge,
  Card,
  CardContent,
  Container,
  EmptyState,
  LivePill,
} from "@dtsports/design-system";
import { ChevronLeft, Radio } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type {
  Frame,
  Match,
  MatchEvent,
  Player,
  TableRow as TableRowT,
  Tournament,
} from "@/lib/snooker/types";
import { youtubeEmbedUrl } from "@/lib/youtube";
import { LiveScoreView } from "./_components/LiveScoreView";

export const dynamic = "force-dynamic";

export default async function LivePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sb = getSupabaseAdmin();
  const { data: tableData } = await sb.from("tables").select("*").eq("id", id).maybeSingle();
  if (!tableData) notFound();
  const table = tableData as TableRowT;
  const { data: tournamentData } = await sb
    .from("tournaments")
    .select("*")
    .eq("id", table.tournament_id)
    .maybeSingle();
  const tournament = tournamentData as Tournament | null;

  const { data: liveM } = await sb
    .from("matches")
    .select("*")
    .eq("table_id", id)
    .eq("status", "live")
    .maybeSingle();
  const { data: pendingM } = liveM
    ? { data: null }
    : await sb
        .from("matches")
        .select("*")
        .eq("table_id", id)
        .eq("status", "pending")
        .order("queue_position", { ascending: true })
        .limit(1)
        .maybeSingle();
  const match = (liveM ?? pendingM) as Match | null;

  const embed = youtubeEmbedUrl(table.youtube_url ?? null);

  if (!match) {
    return (
      <main className="min-h-screen bg-background">
        <Container className="py-6 max-w-4xl">
          <BackLink />
          <Card>
            <CardContent>
              <EmptyState
                icon={<Radio className="h-6 w-6" strokeWidth={1.5} />}
                title={`${table.label} — no live match`}
                description={
                  tournament
                    ? `No match assigned in ${tournament.name}.`
                    : "No match assigned right now."
                }
              />
            </CardContent>
          </Card>
        </Container>
      </main>
    );
  }

  const [{ data: p1 }, { data: p2 }, { data: frames }, { data: events }] = await Promise.all([
    sb.from("players").select("*").eq("id", match.player1_id).maybeSingle(),
    sb.from("players").select("*").eq("id", match.player2_id).maybeSingle(),
    sb
      .from("frames")
      .select("*")
      .eq("match_id", match.id)
      .order("frame_number"),
    sb
      .from("events")
      .select("*")
      .eq("match_id", match.id)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return (
    <main className="min-h-screen bg-background">
      <Container className="py-6 max-w-5xl">
        <BackLink />
        <LiveScoreView
          table={table}
          tournament={tournament}
          match={match}
          player1={p1 as Player}
          player2={p2 as Player}
          initialFrames={(frames ?? []) as Frame[]}
          initialEvents={(events ?? []) as MatchEvent[]}
          embedUrl={embed}
        />
      </Container>
    </main>
  );
}

function BackLink() {
  return (
    <Link
      href="/live"
      className="inline-flex items-center text-text-muted text-sm hover:text-foreground mb-4"
    >
      <ChevronLeft className="h-4 w-4" /> All tables
    </Link>
  );
}
