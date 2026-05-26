import Link from "next/link";
import {
  Badge,
  Card,
  CardContent,
  Container,
  EmptyState,
  LivePill,
  StatusPill,
  type GameStatus,
} from "@dtsports/design-system";
import { Radio } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type {
  Match,
  MatchStatus,
  Player,
  TableRow as TableRowT,
  Tournament,
} from "@/lib/snooker/types";
import { stageLabel } from "@/lib/snooker/frame";

export const dynamic = "force-dynamic";

const statusMap: Record<MatchStatus, GameStatus> = {
  pending: "scheduled",
  live: "live",
  completed: "completed",
  forfeit: "cancelled",
};

export default async function LiveIndex() {
  const sb = getSupabaseAdmin();
  const { data: tournaments } = await sb
    .from("tournaments")
    .select("*")
    .in("status", ["group_stage", "knockout", "completed"]);
  const ts = (tournaments ?? []) as Tournament[];
  const { data: tablesData } = await sb.from("tables").select("*").order("order_index");
  const tables = (tablesData ?? []) as TableRowT[];
  const { data: matchesData } = await sb
    .from("matches")
    .select("*")
    .in("status", ["live", "pending"])
    .not("table_id", "is", null);
  const matches = (matchesData ?? []) as Match[];
  const playerIds = Array.from(
    new Set(matches.flatMap((m) => [m.player1_id, m.player2_id]).filter(Boolean))
  ) as string[];
  const { data: playersData } = playerIds.length
    ? await sb.from("players").select("*").in("id", playerIds)
    : { data: [] };
  const players = (playersData ?? []) as Player[];
  const playerById = new Map(players.map((p) => [p.id, p]));

  return (
    <main className="min-h-screen bg-background">
      <Container className="py-6 md:py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <LivePill />
              <span className="text-[10px] text-text-muted uppercase tracking-[0.06em]">
                Public live scores
              </span>
            </div>
            <h1 className="font-display text-3xl font-semibold">Live tables</h1>
            <p className="text-sm text-text-muted">
              Click a table for the full live view with stream embed.
            </p>
          </div>
        </div>

        {tables.length === 0 ? (
          <Card>
            <CardContent>
              <EmptyState
                icon={<Radio className="h-6 w-6" strokeWidth={1.5} />}
                title="No tables to show"
                description="Tables will appear once an organizer creates them."
              />
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
            {tables.map((tbl) => {
              const m = matches.find((x) => x.table_id === tbl.id);
              const t = ts.find((x) => x.id === tbl.tournament_id);
              const p1 = m?.player1_id ? playerById.get(m.player1_id) : null;
              const p2 = m?.player2_id ? playerById.get(m.player2_id) : null;
              return (
                <Link
                  key={tbl.id}
                  href={`/live/${tbl.id}`}
                  className="block"
                  aria-label={`${tbl.label} live view`}
                >
                  <Card className="hover:border-border-strong transition-colors">
                    <CardContent className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="font-display text-lg font-semibold">{tbl.label}</div>
                        {m ? <StatusPill status={statusMap[m.status]} /> : <Badge variant="muted-outline">Idle</Badge>}
                      </div>
                      <div className="text-xs text-text-muted truncate">{t?.name}</div>
                      {m ? (
                        <>
                          <div className="text-sm font-medium">
                            {p1?.full_name ?? "—"}{" "}
                            <span className="tabular text-text-muted">{m.frames_p1} – {m.frames_p2}</span>{" "}
                            {p2?.full_name ?? "—"}
                          </div>
                          <Badge variant="muted-outline" shape="pill">
                            {stageLabel(m.stage, m.group_label)} · Bo{m.best_of}
                          </Badge>
                        </>
                      ) : (
                        <div className="text-xs text-text-subtle">No match assigned</div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </Container>
    </main>
  );
}
