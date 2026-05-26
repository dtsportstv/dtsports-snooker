"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Badge,
  Card,
  CardContent,
  EmptyState,
  LivePill,
  StatusPill,
  cn,
  type GameStatus,
} from "@dtsports/design-system";
import { Radio } from "lucide-react";
import { ballByValue } from "@/lib/snooker/balls";
import { framesToWin, replayFrame, stageLabel } from "@/lib/snooker/frame";
import type {
  Frame,
  Match,
  MatchEvent,
  MatchStatus,
  Player,
  TableRow as TableRowT,
  Tournament,
} from "@/lib/snooker/types";
import { getSupabaseBrowser } from "@/lib/supabase/client";

interface Props {
  table: TableRowT;
  tournament: Tournament | null;
  match: Match;
  player1: Player;
  player2: Player;
  initialFrames: Frame[];
  initialEvents: MatchEvent[];
  embedUrl: string | null;
}

const statusMap: Record<MatchStatus, GameStatus> = {
  pending: "scheduled",
  live: "live",
  completed: "completed",
  forfeit: "cancelled",
};

export function LiveScoreView({
  table,
  tournament,
  match: initialMatch,
  player1,
  player2,
  initialFrames,
  initialEvents,
  embedUrl,
}: Props) {
  const [match, setMatch] = useState(initialMatch);
  const [frames, setFrames] = useState(initialFrames);
  const [events, setEvents] = useState(initialEvents);

  useEffect(() => {
    const sb = getSupabaseBrowser();
    const ch = sb
      .channel(`live-${table.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "matches", filter: `id=eq.${match.id}` },
        (payload) => {
          if (payload.new) setMatch(payload.new as Match);
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "frames", filter: `match_id=eq.${match.id}` },
        async () => {
          const { data } = await sb
            .from("frames")
            .select("*")
            .eq("match_id", match.id)
            .order("frame_number");
          if (data) setFrames(data as Frame[]);
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "events", filter: `match_id=eq.${match.id}` },
        async () => {
          const { data } = await sb
            .from("events")
            .select("*")
            .eq("match_id", match.id)
            .order("created_at", { ascending: false })
            .limit(50);
          if (data) setEvents(data as MatchEvent[]);
        }
      )
      .subscribe();
    return () => {
      sb.removeChannel(ch);
    };
  }, [table.id, match.id]);

  const liveFrame = frames.find((f) => f.status === "live") ?? null;
  const frameEvents = useMemo(
    () => (liveFrame ? events.filter((e) => e.frame_id === liveFrame.id) : []),
    [events, liveFrame]
  );
  const frameState = liveFrame
    ? replayFrame(
        [...frameEvents].reverse(),
        match.player1_id ?? "",
        match.player2_id ?? ""
      )
    : null;
  const scoreP1 = frameState?.scoreP1 ?? liveFrame?.score_p1 ?? 0;
  const scoreP2 = frameState?.scoreP2 ?? liveFrame?.score_p2 ?? 0;
  const target = framesToWin(match.best_of);

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-display text-2xl font-semibold">{table.label}</span>
            <StatusPill status={statusMap[match.status]} />
          </div>
          <div className="text-sm text-text-muted">
            {tournament?.name} · {stageLabel(match.stage, match.group_label)} · Bo{match.best_of}
          </div>
        </div>
        <Badge variant="muted-outline" shape="pill">
          Frame {liveFrame?.frame_number ?? "—"} / first to {target}
        </Badge>
      </div>

      {embedUrl ? (
        <div className="rounded overflow-hidden border border-border bg-black aspect-video">
          <iframe
            src={embedUrl}
            title={`${table.label} live stream`}
            className="w-full h-full"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <Card>
          <CardContent>
            <EmptyState
              icon={<Radio className="h-5 w-5" strokeWidth={1.5} />}
              title="No stream yet"
              description="The organizer hasn't pasted a YouTube link for this table."
            />
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 divide-x divide-border border border-border rounded overflow-hidden">
        <ScoreSide
          player={player1}
          score={scoreP1}
          frames={match.frames_p1}
          target={target}
          atTable={frameState?.atTable === "p1"}
          currentBreak={frameState?.atTable === "p1" ? frameState.currentBreak : 0}
          highBreak={frameState?.highBreakP1 ?? 0}
        />
        <ScoreSide
          player={player2}
          score={scoreP2}
          frames={match.frames_p2}
          target={target}
          atTable={frameState?.atTable === "p2"}
          currentBreak={frameState?.atTable === "p2" ? frameState.currentBreak : 0}
          highBreak={frameState?.highBreakP2 ?? 0}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent>
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs font-medium uppercase tracking-[0.04em] text-text-muted">
                Frames
              </div>
              {match.high_break > 0 && (
                <div className="text-xs text-text-muted">
                  High break: <span className="tabular font-medium text-foreground">{match.high_break}</span>
                </div>
              )}
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {frames.length === 0 && (
                <div className="text-xs text-text-subtle">Match hasn&rsquo;t started.</div>
              )}
              {frames.map((f) => (
                <div
                  key={f.id}
                  className={cn(
                    "rounded border px-2 py-1 text-xs tabular",
                    f.status === "live"
                      ? "border-brand-forest text-foreground"
                      : "border-border text-text-muted"
                  )}
                >
                  <div className="font-medium">F{f.frame_number}</div>
                  <div>
                    {f.score_p1} – {f.score_p2}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="text-xs font-medium uppercase tracking-[0.04em] text-text-muted mb-2 flex items-center gap-2">
              <LivePill /> Match feed
            </div>
            <ul className="space-y-1.5 text-sm max-h-64 overflow-y-auto">
              {events.length === 0 && (
                <li className="text-xs text-text-subtle">Waiting for first event…</li>
              )}
              {events.map((e) => (
                <FeedItem key={e.id} e={e} p1={player1} p2={player2} />
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ScoreSide({
  player,
  score,
  frames,
  target,
  atTable,
  currentBreak,
  highBreak,
}: {
  player: Player;
  score: number;
  frames: number;
  target: number;
  atTable: boolean;
  currentBreak: number;
  highBreak: number;
}) {
  return (
    <div className={cn("p-5", atTable && "bg-brand-lime/8")}>
      <div className="flex items-center gap-2 mb-2">
        <Avatar name={player.full_name} src={player.avatar_url ?? undefined} />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium truncate">{player.full_name}</div>
        </div>
        {atTable && <Badge variant="forest" shape="pill">At table</Badge>}
      </div>
      <div className="flex items-baseline gap-3">
        <div className="font-display tabular text-5xl font-semibold leading-none">{score}</div>
        <div className="text-sm text-text-muted">
          Frames {frames}/{target}
        </div>
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs text-text-muted tabular">
        <span>Break {currentBreak || 0}</span>
        <span>·</span>
        <span>High {highBreak}</span>
      </div>
    </div>
  );
}

function FeedItem({ e, p1, p2 }: { e: MatchEvent; p1: Player; p2: Player }) {
  const playerName =
    e.player_id === p1.id ? p1.full_name : e.player_id === p2.id ? p2.full_name : null;
  const time = new Date(e.created_at).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  if (e.kind === "pot" && e.ball_value) {
    const ball = ballByValue(e.ball_value);
    return (
      <li className="flex items-center gap-2">
        <span className="text-[10px] tabular text-text-subtle">{time}</span>
        <span
          className="inline-block h-3 w-3 rounded-full"
          style={{ backgroundColor: ball?.hex }}
          aria-label={ball?.label}
        />
        <span className="font-medium truncate">{playerName}</span>
        <span className="text-text-muted">potted {ball?.label.toLowerCase()} ({e.ball_value})</span>
      </li>
    );
  }
  if (e.kind === "foul") {
    return (
      <li className="flex items-center gap-2">
        <span className="text-[10px] tabular text-text-subtle">{time}</span>
        <span className="text-danger">Foul</span>
        <span className="font-medium truncate">{playerName}</span>
        <span className="text-text-muted">— {e.foul_value} to opponent</span>
      </li>
    );
  }
  if (e.kind === "end_break") {
    return (
      <li className="flex items-center gap-2">
        <span className="text-[10px] tabular text-text-subtle">{time}</span>
        <span className="text-text-muted">Break ended — table changes</span>
      </li>
    );
  }
  if (e.kind === "frame_won") {
    return (
      <li className="flex items-center gap-2">
        <span className="text-[10px] tabular text-text-subtle">{time}</span>
        <span className="text-brand-forest font-medium">Frame won by {playerName}</span>
      </li>
    );
  }
  return null;
}
