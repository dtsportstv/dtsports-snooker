import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  StatusPill,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type GameStatus,
} from "@dtsports/design-system";
import { Swords } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type {
  Match,
  MatchStatus,
  Player,
  TableRow as TableRowT,
  Tournament,
  TournamentPlayer,
} from "@/lib/snooker/types";
import { stageLabel } from "@/lib/snooker/frame";
import { MatchRowActions } from "./_components/MatchRowActions";
import { AddMatchDialog } from "./_components/AddMatchDialog";
import { ResetMatchesButton } from "./_components/ResetMatchesButton";

const statusMap: Record<MatchStatus, GameStatus> = {
  pending: "scheduled",
  live: "live",
  completed: "completed",
  forfeit: "cancelled",
};

export default async function MatchesPage({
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

  const [{ data: mData }, { data: pData }, { data: tablesData }, { data: tpData }] =
    await Promise.all([
      sb
        .from("matches")
        .select("*")
        .eq("tournament_id", t.id)
        .order("scheduled_at", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: true }),
      sb.from("players").select("*"),
      sb.from("tables").select("*").eq("tournament_id", t.id).order("order_index"),
      sb
        .from("tournament_players")
        .select("*")
        .eq("tournament_id", t.id),
    ]);

  const matches = (mData ?? []) as Match[];
  const allPlayers = (pData ?? []) as Player[];
  const tables = (tablesData ?? []) as TableRowT[];
  const tps = (tpData ?? []) as TournamentPlayer[];
  const tournamentPlayerIds = new Set(tps.map((tp) => tp.player_id));
  const players = allPlayers
    .filter((p) => tournamentPlayerIds.has(p.id))
    .sort((a, b) => a.full_name.localeCompare(b.full_name));
  const playerById = new Map(allPlayers.map((p) => [p.id, p]));
  const groupLabels = Array.from(
    new Set(tps.map((tp) => tp.group_label).filter((g): g is string => !!g))
  ).sort();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="text-sm text-text-muted">
          {matches.length} match{matches.length === 1 ? "" : "es"}
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <ResetMatchesButton slug={slug} hasMatches={matches.length > 0} />
          <AddMatchDialog
            slug={slug}
            tournament={t}
            players={players}
            groupLabels={groupLabels}
          />
        </div>
      </div>

    <Card>
      <CardContent className="p-0">
        {matches.length === 0 ? (
          <EmptyState
            icon={<Swords className="h-6 w-6" strokeWidth={1.5} />}
            title="No matches yet"
            description="Add players & groups to auto-generate group stage matches, or use the seed SQL."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Stage</TableHead>
                <TableHead>Match</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>When</TableHead>
                <TableHead>Best of</TableHead>
                <TableHead>Table</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {matches.map((m) => {
                const p1 = m.player1_id ? playerById.get(m.player1_id) : null;
                const p2 = m.player2_id ? playerById.get(m.player2_id) : null;
                const showScore =
                  m.status === "completed" || m.status === "live";
                const matchLabel = (
                  <>
                    {p1?.full_name ?? "—"}{" "}
                    <span className="text-text-muted">vs</span>{" "}
                    {p2?.full_name ?? "—"}
                  </>
                );
                return (
                  <TableRow key={m.id}>
                    <TableCell>
                      <Badge variant="muted-outline" shape="pill">
                        {stageLabel(m.stage, m.group_label)}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      {m.status === "completed" ? (
                        <Link
                          href={`/matches/${m.id}`}
                          target="_blank"
                          className="hover:underline"
                        >
                          {matchLabel}
                        </Link>
                      ) : (
                        matchLabel
                      )}
                    </TableCell>
                    <TableCell className="tabular">
                      {showScore ? (
                        m.status === "completed" ? (
                          <Link
                            href={`/matches/${m.id}`}
                            target="_blank"
                            className={
                              m.winner_id === m.player1_id
                                ? "hover:underline font-medium"
                                : "hover:underline text-text-muted"
                            }
                          >
                            {m.frames_p1} – {m.frames_p2}
                          </Link>
                        ) : (
                          <span className="font-medium">
                            {m.frames_p1} – {m.frames_p2}
                          </span>
                        )
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-text-muted">
                      {m.scheduled_at
                        ? new Date(m.scheduled_at).toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "—"}
                    </TableCell>
                    <TableCell className="tabular">Bo{m.best_of}</TableCell>
                    <TableCell>
                      {tables.find((tbl) => tbl.id === m.table_id)?.label ?? "—"}
                    </TableCell>
                    <TableCell>
                      <StatusPill status={statusMap[m.status]} />
                    </TableCell>
                    <TableCell className="text-right">
                      <MatchRowActions match={m} tables={tables} slug={slug} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
    </div>
  );
}
