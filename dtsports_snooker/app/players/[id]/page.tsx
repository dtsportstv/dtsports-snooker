import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Avatar,
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  EmptyState,
  MetricTile,
  StatusPill,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type GameStatus,
} from "@dtsports/design-system";
import { Pencil, Swords } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { getAdminEmail } from "@/lib/supabase/admin-guard";
import { flagEmoji, getCountry } from "@/lib/country";
import { computePlayerRecord, winRatePct } from "@/lib/snooker/player-stats";
import { stageLabel } from "@/lib/snooker/frame";
import type {
  Match,
  MatchStatus,
  Player,
  Tournament,
} from "@/lib/snooker/types";
import { EditProfileDialog } from "./_components/EditProfileDialog";

export const dynamic = "force-dynamic";

const statusMap: Record<MatchStatus, GameStatus> = {
  pending: "scheduled",
  live: "live",
  completed: "completed",
  forfeit: "cancelled",
};

export default async function PlayerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sb = getSupabaseAdmin();
  const { data: pData } = await sb.from("players").select("*").eq("id", id).maybeSingle();
  if (!pData) notFound();
  const player = pData as Player;

  const [{ data: matchesData }, { data: tournamentsData }, { data: allPlayersData }] =
    await Promise.all([
      sb
        .from("matches")
        .select("*")
        .or(`player1_id.eq.${id},player2_id.eq.${id}`)
        .order("scheduled_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false }),
      sb.from("tournaments").select("*"),
      sb.from("players").select("*"),
    ]);
  const matches = (matchesData ?? []) as Match[];
  const tournaments = (tournamentsData ?? []) as Tournament[];
  const playerById = new Map(
    ((allPlayersData ?? []) as Player[]).map((p) => [p.id, p])
  );
  const tournamentById = new Map(tournaments.map((t) => [t.id, t]));

  const record = computePlayerRecord(player.id, matches);
  const winRate = winRatePct(record);

  const country = getCountry(player.country);
  const isAdmin = !!(await getAdminEmail());

  return (
    <main className="min-h-screen bg-background">
      <Container className="py-6 md:py-10 max-w-4xl">
        <Link
          href="/players"
          className="inline-flex items-center text-text-muted text-sm hover:text-foreground mb-4"
        >
          ← All players
        </Link>
        <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
          <div className="flex items-center gap-4">
            <Avatar
              name={player.full_name}
              src={player.avatar_url ?? undefined}
              size="lg"
            />
            <div>
              <h1 className="font-display text-3xl font-semibold leading-tight">
                {player.full_name}
              </h1>
              <div className="text-text-muted text-sm flex items-center gap-2 mt-1">
                {player.country && (
                  <>
                    <span aria-hidden className="text-lg leading-none">
                      {flagEmoji(player.country)}
                    </span>
                    <span>{country?.name ?? player.country}</span>
                  </>
                )}
              </div>
            </div>
          </div>
          {isAdmin && <EditProfileDialog player={player} />}
        </div>

        <div className="grid gap-3 grid-cols-2 md:grid-cols-4 mb-6">
          <MetricTile label="Matches" value={record.completed} />
          <MetricTile label="Wins" value={record.wins} />
          <MetricTile label="Losses" value={record.losses} />
          <MetricTile
            label="Win rate"
            value={record.completed > 0 ? `${winRate}%` : "—"}
          />
        </div>

        <div className="grid gap-3 grid-cols-2 md:grid-cols-4 mb-6">
          <MetricTile label="Frames for" value={record.framesFor} />
          <MetricTile label="Frames against" value={record.framesAgainst} />
          <MetricTile
            label="Frame Δ"
            value={
              record.framesFor - record.framesAgainst > 0
                ? `+${record.framesFor - record.framesAgainst}`
                : record.framesFor - record.framesAgainst
            }
          />
          <MetricTile label="High break" value={record.highBreak || "—"} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Match history</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {matches.length === 0 ? (
              <EmptyState
                icon={<Swords className="h-6 w-6" strokeWidth={1.5} />}
                title="No matches yet"
                description="Match history will appear once this player has been scheduled."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>When</TableHead>
                    <TableHead>Tournament</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Opponent</TableHead>
                    <TableHead>Result</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {matches.map((m) => {
                    const isP1 = m.player1_id === player.id;
                    const oppId = isP1 ? m.player2_id : m.player1_id;
                    const opp = oppId ? playerById.get(oppId) : null;
                    const t = m.tournament_id
                      ? tournamentById.get(m.tournament_id)
                      : null;
                    const myFrames = isP1 ? m.frames_p1 : m.frames_p2;
                    const oppFrames = isP1 ? m.frames_p2 : m.frames_p1;
                    const won = m.winner_id === player.id;
                    const lost = m.winner_id && m.winner_id !== player.id;
                    return (
                      <TableRow key={m.id}>
                        <TableCell className="text-text-muted">
                          {m.scheduled_at
                            ? new Date(m.scheduled_at).toLocaleDateString(
                                undefined,
                                { month: "short", day: "numeric", year: "numeric" }
                              )
                            : "—"}
                        </TableCell>
                        <TableCell className="text-text-muted">
                          {t ? (
                            <Link
                              href={`/t/${t.slug}`}
                              className="hover:text-foreground"
                            >
                              {t.name}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="muted-outline" shape="pill">
                            {stageLabel(m.stage, m.group_label)}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {opp ? (
                            <Link
                              href={`/players/${opp.id}`}
                              className="hover:underline"
                            >
                              {opp.full_name}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="tabular">
                          <Link
                            href={`/matches/${m.id}`}
                            className={
                              won
                                ? "text-brand-forest font-medium hover:underline"
                                : lost
                                  ? "text-text-muted hover:underline"
                                  : "hover:underline"
                            }
                          >
                            {myFrames} – {oppFrames}{" "}
                            {won ? "W" : lost ? "L" : ""}
                          </Link>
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

      </Container>
    </main>
  );
}
