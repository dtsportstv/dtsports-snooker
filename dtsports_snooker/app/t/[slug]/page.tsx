import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  LivePill,
  MetricTile,
} from "@dtsports/design-system";
import { Radio } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { stageLabel } from "@/lib/snooker/frame";
import type {
  Match,
  Player,
  TableRow as TableRowT,
  Tournament,
} from "@/lib/snooker/types";

export const dynamic = "force-dynamic";

export default async function PublicTournamentOverview({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sb = getSupabaseAdmin();
  const { data: tData } = await sb
    .from("tournaments")
    .select("*")
    .eq("slug", slug)
    .single();
  const t = tData as Tournament | null;
  if (!t) notFound();

  const [
    { count: playerCount },
    { count: matchCount },
    { count: liveCount },
    { count: tableCount },
    { data: liveMatches },
    { data: tables },
    { data: players },
  ] = await Promise.all([
    sb
      .from("tournament_players")
      .select("*", { count: "exact", head: true })
      .eq("tournament_id", t.id),
    sb
      .from("matches")
      .select("*", { count: "exact", head: true })
      .eq("tournament_id", t.id),
    sb
      .from("matches")
      .select("*", { count: "exact", head: true })
      .eq("tournament_id", t.id)
      .eq("status", "live"),
    sb
      .from("tables")
      .select("*", { count: "exact", head: true })
      .eq("tournament_id", t.id),
    sb.from("matches").select("*").eq("tournament_id", t.id).eq("status", "live"),
    sb
      .from("tables")
      .select("*")
      .eq("tournament_id", t.id)
      .order("order_index"),
    sb.from("players").select("*"),
  ]);

  const lives = (liveMatches ?? []) as Match[];
  const allTables = (tables ?? []) as TableRowT[];
  const playerById = new Map(((players ?? []) as Player[]).map((p) => [p.id, p]));

  return (
    <div className="space-y-6">
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        <MetricTile label="Players" value={playerCount ?? 0} />
        <MetricTile label="Matches" value={matchCount ?? 0} />
        <MetricTile label="Live now" value={liveCount ?? 0} />
        <MetricTile label="Tables" value={tableCount ?? 0} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LivePill /> Live now
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {lives.length === 0 ? (
            <EmptyState
              icon={<Radio className="h-6 w-6" strokeWidth={1.5} />}
              title="No matches are live right now"
              description="Pick a tab above to browse the tournament."
            />
          ) : (
            <ul className="divide-y divide-border">
              {lives.map((m) => {
                const p1 = m.player1_id ? playerById.get(m.player1_id) : null;
                const p2 = m.player2_id ? playerById.get(m.player2_id) : null;
                const tbl = allTables.find((x) => x.id === m.table_id);
                return (
                  <li key={m.id}>
                    <Link
                      href={tbl ? `/live/${tbl.id}` : `/matches/${m.id}`}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-bg-subtle transition-colors"
                    >
                      <Badge variant="muted-outline" shape="pill">
                        {stageLabel(m.stage, m.group_label)}
                      </Badge>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">
                          {p1?.full_name ?? "—"}{" "}
                          <span className="text-text-muted tabular">
                            {m.frames_p1} – {m.frames_p2}
                          </span>{" "}
                          {p2?.full_name ?? "—"}
                        </div>
                        <div className="text-xs text-text-muted">
                          {tbl?.label ?? "—"} · Bo{m.best_of}
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
