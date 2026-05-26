"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  Container,
  LivePill,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  cn,
} from "@dtsports/design-system";
import { Flag, LogOut, RotateCcw, Trophy, Undo2 } from "lucide-react";
import { BALLS, FOUL_VALUES } from "@/lib/snooker/balls";
import { framesToWin, replayFrame, stageLabel } from "@/lib/snooker/frame";
import type {
  Frame,
  Match,
  MatchEvent,
  Player,
  TableRow as TableRowT,
} from "@/lib/snooker/types";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import {
  endBreak,
  endFrame,
  recordFoul,
  recordPot,
  undoLast,
} from "../_actions/score";
import { clearPin, startPendingMatch } from "../_actions/auth";

interface Props {
  table: TableRowT;
  match: Match;
  player1: Player;
  player2: Player;
  frames: Frame[];
  events: MatchEvent[];
}

export function ScoringPanel(props: Props) {
  // Hydrate from server props, then subscribe to realtime updates.
  const [match, setMatch] = useState(props.match);
  const [frames, setFrames] = useState(props.frames);
  const [events, setEvents] = useState(props.events);
  const [pending, start] = useTransition();

  useEffect(() => {
    const sb = getSupabaseBrowser();
    const ch = sb
      .channel(`table-scoring-${props.table.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "matches", filter: `id=eq.${props.match.id}` },
        (payload) => {
          if (payload.new) setMatch(payload.new as Match);
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "frames", filter: `match_id=eq.${props.match.id}` },
        async () => {
          const { data } = await sb
            .from("frames")
            .select("*")
            .eq("match_id", props.match.id)
            .order("frame_number");
          if (data) setFrames(data as Frame[]);
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "events", filter: `match_id=eq.${props.match.id}` },
        async () => {
          const { data } = await sb
            .from("events")
            .select("*")
            .eq("match_id", props.match.id)
            .order("created_at");
          if (data) setEvents(data as MatchEvent[]);
        }
      )
      .subscribe();
    return () => {
      sb.removeChannel(ch);
    };
  }, [props.table.id, props.match.id]);

  const liveFrame = frames.find((f) => f.status === "live") ?? null;
  const frameEvents = useMemo(
    () => (liveFrame ? events.filter((e) => e.frame_id === liveFrame.id) : []),
    [events, liveFrame]
  );
  const frameState = useMemo(
    () =>
      liveFrame
        ? replayFrame(frameEvents, props.match.player1_id ?? "", props.match.player2_id ?? "")
        : null,
    [frameEvents, liveFrame, props.match.player1_id, props.match.player2_id]
  );

  const target = framesToWin(match.best_of);

  async function doPot(ballValue: number, side: "p1" | "p2") {
    const fd = new FormData();
    fd.set("table_id", props.table.id);
    fd.set("ball_value", String(ballValue));
    fd.set("player_side", side);
    start(async () => {
      try {
        await recordPot(fd);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed");
      }
    });
  }
  async function doFoul(value: number, side: "p1" | "p2") {
    const fd = new FormData();
    fd.set("table_id", props.table.id);
    fd.set("foul_value", String(value));
    fd.set("player_side", side);
    start(async () => {
      try {
        await recordFoul(fd);
        toast.success(`Foul ${value} — ${value} to opponent`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed");
      }
    });
  }
  async function doEndBreak() {
    const fd = new FormData();
    fd.set("table_id", props.table.id);
    start(async () => {
      try {
        await endBreak(fd);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed");
      }
    });
  }
  async function doUndo() {
    const fd = new FormData();
    fd.set("table_id", props.table.id);
    start(async () => {
      try {
        await undoLast(fd);
        toast.success("Last action undone");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed");
      }
    });
  }
  async function doEndFrame(side: "p1" | "p2") {
    const fd = new FormData();
    fd.set("table_id", props.table.id);
    fd.set("winning_side", side);
    start(async () => {
      try {
        await endFrame(fd);
        toast.success("Frame complete");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed");
      }
    });
  }

  // Score by side (live frame state preferred, fallback to frame snapshot).
  const scoreP1 = frameState?.scoreP1 ?? liveFrame?.score_p1 ?? 0;
  const scoreP2 = frameState?.scoreP2 ?? liveFrame?.score_p2 ?? 0;

  if (match.status === "pending") {
    return (
      <Container className="py-10 max-w-2xl">
        <Card>
          <CardContent className="text-center py-12 space-y-3">
            <Badge variant="muted-outline" shape="pill">
              {stageLabel(match.stage, match.group_label)}
            </Badge>
            <div className="text-2xl font-display font-semibold">
              {props.player1.full_name}{" "}
              <span className="text-text-muted">vs</span> {props.player2.full_name}
            </div>
            <p className="text-sm text-text-muted">
              Best of {match.best_of} — first to {target} frames
            </p>
            <form action={startPendingMatch}>
              <input type="hidden" name="table_id" value={props.table.id} />
              <input type="hidden" name="match_id" value={match.id} />
              <Button type="submit" variant="accent" size="lg" className="mt-4">
                Start match
              </Button>
            </form>
            <p className="text-xs text-text-muted mt-3">
              Tap when both players are ready. The first frame begins as soon
              as you start.
            </p>
          </CardContent>
        </Card>
      </Container>
    );
  }

  return (
    <Container className="py-4 max-w-3xl">
      <header className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <LivePill />
          <Badge variant="muted-outline" shape="pill">
            {stageLabel(match.stage, match.group_label)}
          </Badge>
          <span className="text-sm text-text-muted">{props.table.label}</span>
        </div>
        <form action={clearPin}>
          <input type="hidden" name="table_id" value={props.table.id} />
          <Button type="submit" variant="ghost" size="sm">
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} /> Sign out
          </Button>
        </form>
      </header>

      {/* Score panel */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="grid grid-cols-2 divide-x divide-border">
            <PlayerSide
              player={props.player1}
              side="p1"
              score={scoreP1}
              frames={match.frames_p1}
              target={target}
              atTable={frameState?.atTable === "p1"}
              currentBreak={frameState?.atTable === "p1" ? frameState.currentBreak : 0}
              highBreak={frameState?.highBreakP1 ?? 0}
              onPot={(v) => doPot(v, "p1")}
              onFoul={(v) => doFoul(v, "p1")}
              onEndFrame={() => doEndFrame("p1")}
              pending={pending}
            />
            <PlayerSide
              player={props.player2}
              side="p2"
              score={scoreP2}
              frames={match.frames_p2}
              target={target}
              atTable={frameState?.atTable === "p2"}
              currentBreak={frameState?.atTable === "p2" ? frameState.currentBreak : 0}
              highBreak={frameState?.highBreakP2 ?? 0}
              onPot={(v) => doPot(v, "p2")}
              onFoul={(v) => doFoul(v, "p2")}
              onEndFrame={() => doEndFrame("p2")}
              pending={pending}
            />
          </div>

          <div className="flex items-center justify-between gap-2 p-3 border-t border-border bg-bg-subtle/40">
            <Button variant="secondary" size="sm" onClick={doEndBreak} disabled={pending}>
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} /> End break
            </Button>
            <Button variant="ghost" size="sm" onClick={doUndo} disabled={pending}>
              <Undo2 className="h-3.5 w-3.5" strokeWidth={1.75} /> Undo last
            </Button>
            <div className="flex-1 text-right text-xs text-text-muted">
              Frame {liveFrame?.frame_number ?? "—"} of {match.best_of} ·{" "}
              {target} to win
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Frame strip */}
      {frames.length > 0 && (
        <Card className="mt-3">
          <CardContent className="py-3">
            <div className="text-xs font-medium uppercase tracking-[0.04em] text-text-muted mb-2">
              Frames
            </div>
            <div className="flex gap-2 flex-wrap">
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
      )}
    </Container>
  );
}

function PlayerSide({
  player,
  side,
  score,
  frames,
  target,
  atTable,
  currentBreak,
  highBreak,
  onPot,
  onFoul,
  onEndFrame,
  pending,
}: {
  player: Player;
  side: "p1" | "p2";
  score: number;
  frames: number;
  target: number;
  atTable: boolean;
  currentBreak: number;
  highBreak: number;
  onPot: (value: number) => void;
  onFoul: (value: number) => void;
  onEndFrame: () => void;
  pending: boolean;
}) {
  return (
    <div className={cn("p-4 space-y-3", atTable && "bg-brand-lime/8")}>
      <div className="flex items-center gap-2">
        <Avatar name={player.full_name} src={player.avatar_url ?? undefined} size="default" />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium truncate">{player.full_name}</div>
          <div className="text-[10px] text-text-muted uppercase tracking-[0.06em]">
            {atTable ? "At table" : ""}
          </div>
        </div>
      </div>
      <div className="flex items-baseline gap-3">
        <div className="font-display tabular text-5xl font-semibold leading-none">
          {score}
        </div>
        <div className="text-sm text-text-muted">
          Frames {frames}/{target}
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs text-text-muted tabular">
        <span>Break {currentBreak || 0}</span>
        <span>·</span>
        <span>High {highBreak}</span>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {BALLS.map((b) => (
          <TooltipProvider key={b.id}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => onPot(b.value)}
                  disabled={pending}
                  aria-label={`Pot ${b.label} (${b.value})`}
                  className="aspect-square rounded-sm font-bold tabular focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-forest/50 active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none"
                  style={{ backgroundColor: b.hex, color: b.textHex }}
                >
                  {b.value}
                </button>
              </TooltipTrigger>
              <TooltipContent>
                {b.label} — {b.value}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ))}
      </div>
      <div className="flex gap-1.5">
        {FOUL_VALUES.map((v) => (
          <Button
            key={v}
            type="button"
            variant="secondary"
            size="sm"
            disabled={pending}
            onClick={() => onFoul(v)}
            className="flex-1 text-xs"
          >
            Foul {v}
          </Button>
        ))}
      </div>
      <Button
        type="button"
        variant="primary"
        size="sm"
        disabled={pending}
        onClick={onEndFrame}
        className="w-full"
      >
        <Trophy className="h-3.5 w-3.5" strokeWidth={1.75} /> Win frame
      </Button>
    </div>
  );
}
