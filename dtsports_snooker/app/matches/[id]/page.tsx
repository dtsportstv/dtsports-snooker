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
  StatusPill,
  type GameStatus,
} from "@dtsports/design-system";
import { ChevronLeft, Trophy } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { ballByValue } from "@/lib/snooker/balls";
import { framesToWin, stageLabel } from "@/lib/snooker/frame";
import { flagEmoji } from "@/lib/country";
import type {
  Frame,
  Match,
  MatchEvent,
  MatchStatus,
  Player,
  Tournament,
} from "@/lib/snooker/types";

export const dynamic = "force-dynamic";

const statusMap: Record<MatchStatus, GameStatus> = {
  pending: "scheduled",
  live: "live",
  completed: "completed",
  forfeit: "cancelled",
};

export default async function MatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sb = getSupabaseAdmin();
  const { data: mData } = await sb.from("matches").select("*").eq("id", id).maybeSingle();
  if (!mData) notFound();
  const match = mData as Match;

  const [{ data: p1 }, { data: p2 }, { data: t }, { data: frames }, { data: events }] =
    await Promise.all([
      sb.from("players").select("*").eq("id", match.player1_id).maybeSingle(),
      sb.from("players").select("*").eq("id", match.player2_id).maybeSingle(),
      sb.from("tournaments").select("*").eq("id", match.tournament_id).maybeSingle(),
      sb.from("frames").select("*").eq("match_id", id).order("frame_number"),
      sb
        .from("events")
        .select("*")
        .eq("match_id", id)
        .order("created_at", { ascending: false }),
    ]);
  const player1 = p1 as Player | null;
  const player2 = p2 as Player | null;
  const tournament = t as Tournament | null;
  const allFrames = (frames ?? []) as Frame[];
  const allEvents = (events ?? []) as MatchEvent[];

  const target = framesToWin(match.best_of);
  const winnerName =
    match.winner_id === player1?.id
      ? player1.full_name
      : match.winner_id === player2?.id
        ? player2?.full_name
        : null;

  return (
    <main className="min-h-screen bg-background">
      <Container className="py-6 md:py-10 max-w-4xl">
        <Link
          href={tournament ? `/t/${tournament.slug}/matches` : "/live"}
          className="inline-flex items-center text-text-muted text-sm hover:text-foreground mb-4"
        >
          <ChevronLeft className="h-4 w-4" /> Back
        </Link>

        <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1 text-sm text-text-muted">
              {tournament && (
                <Link href={`/t/${tournament.slug}`} className="hover:text-foreground">
                  {tournament.name}
                </Link>
              )}
              <Badge variant="muted-outline" shape="pill">
                {stageLabel(match.stage, match.group_label)}
              </Badge>
              <Badge variant="muted-outline" shape="pill">
                Bo{match.best_of} · first to {target}
              </Badge>
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-semibold">
              {player1?.full_name ?? "—"} vs {player2?.full_name ?? "—"}
            </h1>
          </div>
          <StatusPill status={statusMap[match.status]} />
        </div>

        {/* Headline score */}
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div className="grid grid-cols-2 divide-x divide-border">
              <PlayerHeader
                player={player1}
                frames={match.frames_p1}
                target={target}
                isWinner={match.winner_id === player1?.id}
              />
              <PlayerHeader
                player={player2}
                frames={match.frames_p2}
                target={target}
                isWinner={match.winner_id === player2?.id}
              />
            </div>
            {winnerName && (
              <div className="px-4 py-3 border-t border-border bg-brand-forest/8 flex items-center gap-2 text-sm">
                <Trophy
                  className="h-4 w-4 text-brand-forest"
                  strokeWidth={1.75}
                />
                <span className="font-medium">{winnerName}</span>
                <span className="text-text-muted">won the match</span>
                {match.high_break > 0 && (
                  <span className="ml-auto text-text-muted">
                    High break:{" "}
                    <span className="tabular font-medium text-foreground">
                      {match.high_break}
                    </span>
                  </span>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Per-frame scores */}
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Frames</CardTitle>
          </CardHeader>
          <CardContent>
            {allFrames.length === 0 ? (
              <EmptyState
                title="No frames recorded"
                description="The match hasn't started yet."
              />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2">
                {allFrames.map((f) => {
                  const winnerSide = f.winner_id
                    ? f.winner_id === player1?.id
                      ? "p1"
                      : "p2"
                    : null;
                  return (
                    <div
                      key={f.id}
                      className="rounded border border-border p-3 text-center"
                    >
                      <div className="text-[10px] uppercase tracking-[0.06em] text-text-muted">
                        Frame {f.frame_number}
                      </div>
                      <div className="tabular text-xl font-semibold mt-1">
                        {f.score_p1} – {f.score_p2}
                      </div>
                      <div className="text-xs text-text-muted mt-0.5">
                        {winnerSide === "p1" && player1?.full_name}
                        {winnerSide === "p2" && player2?.full_name}
                        {!winnerSide && f.status === "live" && (
                          <span className="text-brand-forest">Live</span>
                        )}
                      </div>
                      {f.high_break > 0 && (
                        <div className="text-[10px] text-text-subtle tabular mt-0.5">
                          HB {f.high_break}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Event log */}
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>Event log</CardTitle>
          </CardHeader>
          <CardContent>
            {allEvents.length === 0 ? (
              <EmptyState
                title="No events recorded"
                description="Pots, fouls, and frame results will show here as the match plays."
              />
            ) : (
              <ul className="space-y-1 text-sm max-h-96 overflow-y-auto">
                {allEvents.map((e) => (
                  <EventLine
                    key={e.id}
                    event={e}
                    frames={allFrames}
                    p1={player1}
                    p2={player2}
                  />
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </Container>
    </main>
  );
}

function PlayerHeader({
  player,
  frames,
  target,
  isWinner,
}: {
  player: Player | null;
  frames: number;
  target: number;
  isWinner: boolean;
}) {
  return (
    <div className="p-4 md:p-5">
      <div className="flex items-center gap-3">
        <Avatar
          name={player?.full_name ?? "?"}
          src={player?.avatar_url ?? undefined}
          size="lg"
        />
        <div className="flex-1 min-w-0">
          {player && (
            <Link
              href={`/players/${player.id}`}
              className="font-display text-lg font-semibold hover:underline truncate block"
            >
              {player.full_name}
            </Link>
          )}
          {player?.country && (
            <div className="text-xs text-text-muted">
              {flagEmoji(player.country)} {player.country}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-baseline gap-3 mt-3">
        <div className="font-display tabular text-5xl font-semibold leading-none">
          {frames}
        </div>
        <div className="text-sm text-text-muted">
          of {target}
          {isWinner && <span className="ml-2 text-brand-forest font-medium">Winner</span>}
        </div>
      </div>
    </div>
  );
}

function EventLine({
  event,
  frames,
  p1,
  p2,
}: {
  event: MatchEvent;
  frames: Frame[];
  p1: Player | null;
  p2: Player | null;
}) {
  const frame = frames.find((f) => f.id === event.frame_id);
  const playerName =
    event.player_id === p1?.id
      ? p1.full_name
      : event.player_id === p2?.id
        ? p2.full_name
        : null;
  const time = new Date(event.created_at).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  let body: React.ReactNode = null;
  if (event.kind === "pot" && event.ball_value) {
    const ball = ballByValue(event.ball_value);
    body = (
      <>
        <span
          className="inline-block h-3 w-3 rounded-full"
          style={{ backgroundColor: ball?.hex }}
          aria-label={ball?.label}
        />
        <span className="font-medium truncate">{playerName}</span>
        <span className="text-text-muted">
          potted {ball?.label.toLowerCase()} ({event.ball_value})
        </span>
      </>
    );
  } else if (event.kind === "foul") {
    body = (
      <>
        <span className="text-danger">Foul</span>
        <span className="font-medium truncate">{playerName}</span>
        <span className="text-text-muted">— {event.foul_value} to opponent</span>
      </>
    );
  } else if (event.kind === "end_break") {
    body = <span className="text-text-muted">Break ended — table changes</span>;
  } else if (event.kind === "frame_won") {
    body = (
      <span className="text-brand-forest font-medium">
        Frame {frame?.frame_number} won by {playerName}
      </span>
    );
  } else {
    return null;
  }
  return (
    <li className="flex items-center gap-2">
      <span className="text-[10px] tabular text-text-subtle">{time}</span>
      <span className="text-[10px] tabular text-text-subtle">
        F{frame?.frame_number ?? "?"}
      </span>
      {body}
    </li>
  );
}
