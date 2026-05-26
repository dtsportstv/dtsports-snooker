/**
 * Pure frame-state logic. Given the sequence of events for a frame, derive
 * the running score, current break, and which player is at the table.
 *
 * The DB stays the source of truth: we replay events to compute live state
 * so the UI can `undo` cleanly by deleting the last event.
 */

import type { MatchEvent } from "./types";

export interface FrameState {
  /** Running score per player. */
  scoreP1: number;
  scoreP2: number;
  /** The player currently at the table (the one whose break is active). */
  atTable: "p1" | "p2" | null;
  /** Current break for the player at the table (zero if none in progress). */
  currentBreak: number;
  /** Highest break by either player so far in this frame. */
  highBreakP1: number;
  highBreakP2: number;
  /** Number of reds remaining (15 max). */
  redsRemaining: number;
  /** Total number of recorded events (used for ordering/UI). */
  eventCount: number;
}

export function emptyFrameState(): FrameState {
  return {
    scoreP1: 0,
    scoreP2: 0,
    atTable: null,
    currentBreak: 0,
    highBreakP1: 0,
    highBreakP2: 0,
    redsRemaining: 15,
    eventCount: 0,
  };
}

/**
 * Replay a chronologically-ordered list of events for a single frame
 * and return the resulting state.
 *
 * NOTE: this is a tournament-friendly approximation, not a full
 * rules-engine. It assumes the operator only logs valid events and
 * relies on explicit `end_break` events to mark the changeover of the
 * player at the table.
 */
export function replayFrame(
  events: Pick<MatchEvent, "kind" | "ball_value" | "foul_value" | "player_id" | "break_total">[],
  player1Id: string,
  player2Id: string
): FrameState {
  const s = emptyFrameState();

  const sideOf = (id: string | null): "p1" | "p2" | null => {
    if (id === player1Id) return "p1";
    if (id === player2Id) return "p2";
    return null;
  };

  for (const e of events) {
    s.eventCount += 1;
    const side = sideOf(e.player_id);

    if (e.kind === "pot" && e.ball_value && side) {
      // Add ball value to the scoring player.
      if (side === "p1") s.scoreP1 += e.ball_value;
      else s.scoreP2 += e.ball_value;
      // Track if it was a red (decrement reds).
      if (e.ball_value === 1 && s.redsRemaining > 0) s.redsRemaining -= 1;
      // Extend the current break.
      s.currentBreak += e.ball_value;
      s.atTable = side;
      if (side === "p1" && s.currentBreak > s.highBreakP1) s.highBreakP1 = s.currentBreak;
      if (side === "p2" && s.currentBreak > s.highBreakP2) s.highBreakP2 = s.currentBreak;
    } else if (e.kind === "foul" && e.foul_value && side) {
      // Foul awards to the opponent. `side` is the player who fouled.
      const opp = side === "p1" ? "p2" : "p1";
      if (opp === "p1") s.scoreP1 += e.foul_value;
      else s.scoreP2 += e.foul_value;
      // The fouler's break ends.
      s.currentBreak = 0;
      s.atTable = opp;
    } else if (e.kind === "end_break") {
      // Hand the table to the opponent of whoever is at the table.
      if (s.atTable === "p1") s.atTable = "p2";
      else if (s.atTable === "p2") s.atTable = "p1";
      s.currentBreak = 0;
    } else if (e.kind === "frame_won") {
      // Frame is over — no further deltas.
      s.currentBreak = 0;
      s.atTable = null;
    }
  }

  return s;
}

/**
 * For a best-of N match, how many frame wins does a player need to clinch?
 */
export function framesToWin(bestOf: number): number {
  return Math.floor(bestOf / 2) + 1;
}

/** Pretty label for a stage. */
export function stageLabel(stage: string, group?: string | null): string {
  switch (stage) {
    case "group":
      return group ? `Group ${group}` : "Group";
    case "l16":
      return "Last 16";
    case "qf":
      return "Quarterfinal";
    case "sf":
      return "Semifinal";
    case "final":
      return "Final";
    default:
      return stage;
  }
}
