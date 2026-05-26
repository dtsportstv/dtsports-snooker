/**
 * Lifetime / per-player aggregate stats across all matches we know about.
 * Lightweight: callers pass the relevant rows; we don't talk to the DB here.
 */

import type { Match, Player } from "./types";

export interface PlayerRecord {
  played: number;
  wins: number;
  losses: number;
  /** Matches completed (excludes pending/live/forfeit). */
  completed: number;
  framesFor: number;
  framesAgainst: number;
  /** Lifetime highest break across all matches' high_break stat. */
  highBreak: number;
}

export function computePlayerRecord(playerId: string, matches: Match[]): PlayerRecord {
  const rec: PlayerRecord = {
    played: 0,
    wins: 0,
    losses: 0,
    completed: 0,
    framesFor: 0,
    framesAgainst: 0,
    highBreak: 0,
  };
  for (const m of matches) {
    const isP1 = m.player1_id === playerId;
    const isP2 = m.player2_id === playerId;
    if (!isP1 && !isP2) continue;
    rec.played += 1;
    if (m.status === "completed") {
      rec.completed += 1;
      const myFrames = isP1 ? m.frames_p1 : m.frames_p2;
      const oppFrames = isP1 ? m.frames_p2 : m.frames_p1;
      rec.framesFor += myFrames;
      rec.framesAgainst += oppFrames;
      if (m.winner_id === playerId) rec.wins += 1;
      else if (m.winner_id) rec.losses += 1;
    }
    if (m.high_break_player_id === playerId && m.high_break > rec.highBreak) {
      rec.highBreak = m.high_break;
    }
  }
  return rec;
}

export function winRatePct(record: PlayerRecord): number {
  if (record.completed === 0) return 0;
  return Math.round((record.wins / record.completed) * 100);
}
