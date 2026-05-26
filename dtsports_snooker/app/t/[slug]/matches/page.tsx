import Link from "next/link";
import { notFound } from "next/navigation";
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
import { stageLabel } from "@/lib/snooker/frame";
import type {
  Match,
  MatchStatus,
  Player,
  TableRow as TableRowT,
  Tournament,
} from "@/lib/snooker/types";

export const dynamic = "force-dynamic";

const statusMap: Record<MatchStatus, GameStatus> = {
  pending: "scheduled",
  live: "live",
  completed: "completed",
  forfeit: "cancelled",
};

export default async function PublicMatchesPage({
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

  const [{ data: mData }, { data: pData }, { data: tablesData }] = await Promise.all([
    sb
      .from("matches")
      .select("*")
      .eq("tournament_id", t.id)
      .order("scheduled_at", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: true }),
    sb.from("players").select("*"),
    sb.from("tables").select("*").eq("tournament_id", t.id),
  ]);
  const matches = (mData ?? []) as Match[];
  const players = (pData ?? []) as Player[];
  const tables = (tablesData ?? []) as TableRowT[];
  const playerById = new Map(players.map((p) => [p.id, p]));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Matches ({matches.length})</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {matches.length === 0 ? (
          <EmptyState
            icon={<Swords className="h-6 w-6" strokeWidth={1.5} />}
            title="No matches scheduled yet"
            description="Check back once the organizer publishes the schedule."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Stage</TableHead>
                <TableHead>Match</TableHead>
                <TableHead>When</TableHead>
                <TableHead>Bo</TableHead>
                <TableHead>Table</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {matches.map((m) => {
                const p1 = m.player1_id ? playerById.get(m.player1_id) : null;
                const p2 = m.player2_id ? playerById.get(m.player2_id) : null;
                const tbl = tables.find((tb) => tb.id === m.table_id);
                return (
                  <TableRow key={m.id}>
                    <TableCell>
                      <Badge variant="muted-outline" shape="pill">
                        {stageLabel(m.stage, m.group_label)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/matches/${m.id}`}
                        className="font-medium hover:underline"
                      >
                        {p1?.full_name ?? "—"}{" "}
                        <span className="text-text-muted">vs</span>{" "}
                        {p2?.full_name ?? "—"}
                      </Link>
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
                    <TableCell className="text-text-muted">
                      {tbl?.label ?? "—"}
                    </TableCell>
                    <TableCell className="tabular">
                      {m.status === "pending"
                        ? "—"
                        : `${m.frames_p1} – ${m.frames_p2}`}
                    </TableCell>
                    <TableCell>
                      <StatusPill status={statusMap[m.status]} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
