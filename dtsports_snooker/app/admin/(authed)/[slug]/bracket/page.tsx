import { notFound } from "next/navigation";
import {
  Avatar,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@dtsports/design-system";
import { Trophy } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { computeGroupStandings } from "@/lib/snooker/standings";
import type {
  Match,
  Player,
  Tournament,
  TournamentPlayer,
} from "@/lib/snooker/types";
import {
  GenerateGroupButton,
  GenerateKnockoutButton,
} from "./_components/BracketActions";

export default async function BracketPage({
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

  const [{ data: tpData }, { data: pData }, { data: mData }, { data: koData }] =
    await Promise.all([
      sb.from("tournament_players").select("*").eq("tournament_id", t.id),
      sb.from("players").select("*"),
      sb.from("matches").select("*").eq("tournament_id", t.id).eq("stage", "group"),
      sb
        .from("matches")
        .select("*")
        .eq("tournament_id", t.id)
        .in("stage", ["l16", "qf", "sf", "final"])
        .order("bracket_slot"),
    ]);
  const koMatches = (koData ?? []) as Match[];
  const hasKnockout = koMatches.length > 0;

  const tps = (tpData ?? []) as TournamentPlayer[];
  const players = (pData ?? []) as Player[];
  const matches = (mData ?? []) as Match[];
  const playerById = new Map(players.map((p) => [p.id, p]));

  const groups = new Map<string, Array<{ tp: TournamentPlayer; player: Player }>>();
  for (const tp of tps) {
    if (!tp.group_label) continue;
    const p = playerById.get(tp.player_id);
    if (!p) continue;
    const g = tp.group_label;
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g)!.push({ tp, player: p });
  }

  const standingsByGroup: Record<string, ReturnType<typeof computeGroupStandings>> = {};
  for (const [g, members] of groups) {
    const groupMatches = matches.filter((m) => m.group_label === g);
    standingsByGroup[g] = computeGroupStandings({ group: g, members, matches: groupMatches });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Group standings</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 grid-cols-1 md:grid-cols-2">
          {Object.entries(standingsByGroup).sort(([a],[b]) => a.localeCompare(b)).map(([g, rows]) => (
            <div key={g} className="rounded border border-border overflow-hidden">
              <div className="px-3 py-2 border-b border-border bg-bg-subtle/40 text-sm font-medium flex items-center justify-between gap-2">
                <span>Group {g}</span>
                <GenerateGroupButton slug={slug} group={g} />
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-6 text-xs">#</TableHead>
                    <TableHead className="text-xs">Player</TableHead>
                    <TableHead className="text-xs text-right">W</TableHead>
                    <TableHead className="text-xs text-right">L</TableHead>
                    <TableHead className="text-xs text-right">Δ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r) => (
                    <TableRow key={r.player.id}>
                      <TableCell className="tabular text-text-muted">{r.rank}</TableCell>
                      <TableCell className="flex items-center gap-2">
                        <Avatar name={r.player.full_name} size="sm" />
                        <span className="text-sm truncate">{r.player.full_name}</span>
                      </TableCell>
                      <TableCell className="tabular text-right">{r.wins}</TableCell>
                      <TableCell className="tabular text-right">{r.losses}</TableCell>
                      <TableCell className="tabular text-right">{r.frame_diff > 0 ? `+${r.frame_diff}` : r.frame_diff}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Knockout bracket</CardTitle>
            <GenerateKnockoutButton slug={slug} hasKnockout={hasKnockout} />
          </div>
        </CardHeader>
        <CardContent>
          {!hasKnockout ? (
            <EmptyState
              icon={<Trophy className="h-6 w-6" strokeWidth={1.5} />}
              title="Knockout hasn't started yet"
              description="Click Generate Last 16 once group play wraps to materialize the bracket from the current standings."
            />
          ) : (
            <div className="grid gap-2 md:grid-cols-2">
              {koMatches.map((m) => {
                const p1 = m.player1_id ? playerById.get(m.player1_id) : null;
                const p2 = m.player2_id ? playerById.get(m.player2_id) : null;
                const stageBadge =
                  m.stage === "l16"
                    ? `L16 · M${m.bracket_slot ?? "—"}`
                    : m.stage === "qf"
                      ? `QF · M${m.bracket_slot ?? "—"}`
                      : m.stage === "sf"
                        ? `SF · M${m.bracket_slot ?? "—"}`
                        : "Final";
                const winnerSide =
                  m.winner_id === m.player1_id ? "p1"
                  : m.winner_id === m.player2_id ? "p2"
                  : null;
                return (
                  <a
                    key={m.id}
                    href={`/matches/${m.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded border border-border bg-bg-subtle/30 p-3 hover:border-border-strong transition-colors"
                  >
                    <div className="text-[10px] uppercase tracking-[0.06em] text-text-muted mb-1">
                      {stageBadge} · Bo{m.best_of}
                    </div>
                    <div
                      className={
                        "text-sm font-medium flex items-center justify-between gap-2 " +
                        (winnerSide === "p2" ? "text-text-muted" : "")
                      }
                    >
                      <span className="truncate">{p1?.full_name ?? "TBD"}</span>
                      {m.status !== "pending" && (
                        <span className="tabular">{m.frames_p1}</span>
                      )}
                    </div>
                    <div
                      className={
                        "text-sm font-medium flex items-center justify-between gap-2 mt-0.5 " +
                        (winnerSide === "p1" ? "text-text-muted" : "")
                      }
                    >
                      <span className="truncate">{p2?.full_name ?? "TBD"}</span>
                      {m.status !== "pending" && (
                        <span className="tabular">{m.frames_p2}</span>
                      )}
                    </div>
                  </a>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
