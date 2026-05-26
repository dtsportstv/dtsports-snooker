import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  EmptyState,
} from "@dtsports/design-system";
import { ChevronLeft, Lock } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type {
  Frame,
  Match,
  MatchEvent,
  Player,
  TableRow as TableRowT,
} from "@/lib/snooker/types";
import { isPinValid, submitPin } from "./_actions/auth";
import { ScoringPanel } from "./_components/ScoringPanel";
import { PinForm } from "./_components/PinForm";

export const dynamic = "force-dynamic";

export default async function TableScoringPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ err?: string }>;
}) {
  const { id } = await params;
  const { err } = await searchParams;
  const sb = getSupabaseAdmin();
  const { data: tbl } = await sb.from("tables").select("*").eq("id", id).maybeSingle();
  if (!tbl) notFound();
  const table = tbl as TableRowT;

  const allowed = await isPinValid(id);

  if (!allowed) {
    return (
      <main className="min-h-screen bg-background">
        <Container className="py-10 max-w-md">
          <Link
            href="/table"
            className="inline-flex items-center text-text-muted text-sm hover:text-foreground mb-4"
          >
            <ChevronLeft className="h-4 w-4" /> All tables
          </Link>
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-text-muted" strokeWidth={1.75} />
                <CardTitle>{table.label}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {err === "bad_pin" && (
                <Alert variant="danger" title="Wrong PIN" className="mb-4">
                  Try again — ask the organizer if you don&rsquo;t have it.
                </Alert>
              )}
              <PinForm tableId={id} />
            </CardContent>
          </Card>
        </Container>
      </main>
    );
  }

  // Load current live (or pending) match on this table.
  const { data: liveMatch } = await sb
    .from("matches")
    .select("*")
    .eq("table_id", id)
    .eq("status", "live")
    .maybeSingle();
  const { data: pendingMatch } = liveMatch
    ? { data: null }
    : await sb
        .from("matches")
        .select("*")
        .eq("table_id", id)
        .eq("status", "pending")
        .order("queue_position", { ascending: true })
        .limit(1)
        .maybeSingle();

  const match = (liveMatch ?? pendingMatch) as Match | null;
  if (!match) {
    return (
      <main className="min-h-screen bg-background">
        <Container className="py-10 max-w-2xl">
          <Card>
            <CardContent>
              <EmptyState
                title={`No match on ${table.label}`}
                description="The organizer hasn't assigned a match here yet, or all matches are complete."
              />
            </CardContent>
          </Card>
        </Container>
      </main>
    );
  }

  // Load players + frames + events for this match.
  const [{ data: p1 }, { data: p2 }, { data: frames }, { data: events }] =
    await Promise.all([
      sb.from("players").select("*").eq("id", match.player1_id).maybeSingle(),
      sb.from("players").select("*").eq("id", match.player2_id).maybeSingle(),
      sb
        .from("frames")
        .select("*")
        .eq("match_id", match.id)
        .order("frame_number", { ascending: true }),
      sb
        .from("events")
        .select("*")
        .eq("match_id", match.id)
        .order("created_at", { ascending: true }),
    ]);

  return (
    <main className="min-h-screen bg-background">
      <ScoringPanel
        table={table}
        match={match}
        player1={p1 as Player}
        player2={p2 as Player}
        frames={(frames ?? []) as Frame[]}
        events={(events ?? []) as MatchEvent[]}
      />
    </main>
  );
}
