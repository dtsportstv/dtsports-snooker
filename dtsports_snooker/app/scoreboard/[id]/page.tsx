import { notFound } from "next/navigation";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type {
  Frame,
  Match,
  MatchEvent,
  Player,
  TableRow as TableRowT,
} from "@/lib/snooker/types";
import { Overlay } from "./_components/Overlay";

export const dynamic = "force-dynamic";

export default async function ScoreboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { id } = await params;
  const { preview } = await searchParams;
  const sb = getSupabaseAdmin();
  const { data: tbl } = await sb.from("tables").select("*").eq("id", id).maybeSingle();
  if (!tbl) notFound();
  const table = tbl as TableRowT;
  const { data: m } = await sb
    .from("matches")
    .select("*")
    .eq("table_id", id)
    .in("status", ["live", "pending"])
    .order("status", { ascending: true })
    .limit(1)
    .maybeSingle();
  const match = (m ?? null) as Match | null;

  let player1: Player | null = null;
  let player2: Player | null = null;
  let frames: Frame[] = [];
  let events: MatchEvent[] = [];
  if (match) {
    const [{ data: p1 }, { data: p2 }, { data: fr }, { data: ev }] = await Promise.all([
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
        .order("created_at", { ascending: true }),
    ]);
    player1 = (p1 as Player) ?? null;
    player2 = (p2 as Player) ?? null;
    frames = (fr ?? []) as Frame[];
    events = (ev ?? []) as MatchEvent[];
  }

  return (
    <Overlay
      table={table}
      match={match}
      player1={player1}
      player2={player2}
      initialFrames={frames}
      initialEvents={events}
      preview={preview === "1"}
    />
  );
}
