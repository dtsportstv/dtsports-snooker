"use client";

import { useEffect, useMemo, useState } from "react";
import { framesToWin, replayFrame } from "@/lib/snooker/frame";
import type {
  Frame,
  Match,
  MatchEvent,
  Player,
  TableRow as TableRowT,
} from "@/lib/snooker/types";
import { getSupabaseBrowser } from "@/lib/supabase/client";

interface Props {
  table: TableRowT;
  match: Match | null;
  player1: Player | null;
  player2: Player | null;
  initialFrames: Frame[];
  initialEvents: MatchEvent[];
  preview: boolean;
}

export function Overlay({
  table,
  match: initialMatch,
  player1,
  player2,
  initialFrames,
  initialEvents,
  preview,
}: Props) {
  const [match, setMatch] = useState(initialMatch);
  const [frames, setFrames] = useState(initialFrames);
  const [events, setEvents] = useState(initialEvents);

  useEffect(() => {
    const sb = getSupabaseBrowser();
    const ch = sb
      .channel(`scoreboard-${table.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "matches", filter: `table_id=eq.${table.id}` },
        async () => {
          const { data } = await sb
            .from("matches")
            .select("*")
            .eq("table_id", table.id)
            .in("status", ["live", "pending"])
            .order("status", { ascending: true })
            .limit(1)
            .maybeSingle();
          setMatch((data as Match | null) ?? null);
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "frames" },
        async () => {
          if (!match) return;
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
        { event: "*", schema: "public", table: "events" },
        async () => {
          if (!match) return;
          const { data } = await sb
            .from("events")
            .select("*")
            .eq("match_id", match.id)
            .order("created_at");
          if (data) setEvents(data as MatchEvent[]);
        }
      )
      .subscribe();
    return () => {
      sb.removeChannel(ch);
    };
  }, [table.id, match?.id]);

  const liveFrame = frames.find((f) => f.status === "live") ?? null;
  const frameEvents = useMemo(
    () => (liveFrame ? events.filter((e) => e.frame_id === liveFrame.id) : []),
    [events, liveFrame]
  );
  const frameState = liveFrame && match
    ? replayFrame(
        frameEvents,
        match.player1_id ?? "",
        match.player2_id ?? ""
      )
    : null;

  const scoreP1 = frameState?.scoreP1 ?? liveFrame?.score_p1 ?? 0;
  const scoreP2 = frameState?.scoreP2 ?? liveFrame?.score_p2 ?? 0;
  const target = match ? framesToWin(match.best_of) : 0;
  const breakP1 = frameState?.atTable === "p1" ? frameState.currentBreak : 0;
  const breakP2 = frameState?.atTable === "p2" ? frameState.currentBreak : 0;

  return (
    <>
      {/* Set body transparent so OBS browser source sees no background. */}
      <style>{`
        html, body { background: transparent !important; margin: 0; }
        ::-webkit-scrollbar { display: none; }
      `}</style>
      <div
        className="fixed inset-x-0 bottom-0 select-none"
        style={{ fontFamily: "var(--font-exo2), system-ui, sans-serif" }}
      >
        {preview && (
          <div className="absolute -top-7 left-4 text-[10px] uppercase tracking-[0.06em] text-white/80 bg-black/60 px-2 py-0.5 rounded-sm">
            Preview · transparent in OBS
          </div>
        )}
        {!match || !player1 || !player2 ? (
          <div className="mx-auto max-w-[1280px] px-4 pb-4">
            <div className="rounded-md bg-black/85 text-white px-5 py-3 text-sm">
              {table.label} — no live match
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-[1480px] px-4 pb-4">
            <div className="grid grid-cols-[1fr_auto_1fr] items-stretch rounded-md overflow-hidden shadow-2xl">
              <Side
                name={player1.full_name}
                score={scoreP1}
                frames={match.frames_p1}
                atTable={frameState?.atTable === "p1"}
                currentBreak={breakP1}
                align="left"
              />
              <Center
                tableLabel={table.label}
                framesP1={match.frames_p1}
                framesP2={match.frames_p2}
                target={target}
                bestOf={match.best_of}
                frameNo={liveFrame?.frame_number}
                highBreak={match.high_break}
              />
              <Side
                name={player2.full_name}
                score={scoreP2}
                frames={match.frames_p2}
                atTable={frameState?.atTable === "p2"}
                currentBreak={breakP2}
                align="right"
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function Side({
  name,
  score,
  frames,
  atTable,
  currentBreak,
  align,
}: {
  name: string;
  score: number;
  frames: number;
  atTable: boolean;
  currentBreak: number;
  align: "left" | "right";
}) {
  return (
    <div
      className={
        "flex items-center gap-3 px-5 py-3 " +
        (align === "right" ? "flex-row-reverse text-right " : "") +
        "bg-black/85 text-white"
      }
    >
      <div className={"flex flex-col " + (align === "right" ? "items-end" : "items-start")}>
        <div className="text-[11px] uppercase tracking-[0.08em] text-white/60">
          {atTable ? "At table" : currentBreak > 0 ? `Break ${currentBreak}` : "Frames"}
        </div>
        <div className="text-base font-semibold leading-tight whitespace-nowrap">
          {name}
        </div>
      </div>
      <div className={"flex-1 " + (align === "right" ? "text-left" : "text-right")}>
        <div className="text-4xl font-bold tabular leading-none">{score}</div>
        <div className="text-xs text-white/60 tabular mt-1">F{frames}</div>
      </div>
      {atTable && (
        <div
          className="h-2 w-2 rounded-full bg-[#C7F25A]"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

function Center({
  tableLabel,
  framesP1,
  framesP2,
  target,
  bestOf,
  frameNo,
  highBreak,
}: {
  tableLabel: string;
  framesP1: number;
  framesP2: number;
  target: number;
  bestOf: number;
  frameNo?: number;
  highBreak: number;
}) {
  return (
    <div className="flex flex-col items-center justify-center bg-[#0B3A1F] text-white px-5 py-2 min-w-[140px]">
      <div className="text-[10px] uppercase tracking-[0.10em] text-white/75">
        {tableLabel}
      </div>
      <div className="text-2xl font-bold tabular tracking-wide leading-tight">
        {framesP1} <span className="text-white/50">–</span> {framesP2}
      </div>
      <div className="text-[10px] uppercase tracking-[0.08em] text-white/60">
        Bo{bestOf} · first to {target} · F{frameNo ?? "—"}
      </div>
      {highBreak > 0 && (
        <div className="mt-0.5 text-[10px] text-[#C7F25A] tabular">
          HB {highBreak}
        </div>
      )}
    </div>
  );
}
