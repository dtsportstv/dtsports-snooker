/**
 * Group-stage standings computation, with the Colorado Open tie-break:
 *   1. Match wins
 *   2. Frame difference
 *   3. Frames won
 *   4. Head-to-head result
 *   5. Re-spotted black (unresolved here — flagged for manual entry)
 */

import type { GroupStanding, Match, Player, TournamentPlayer } from "./types";

interface Inputs {
  group: string;
  members: Array<{ tp: TournamentPlayer; player: Player }>;
  matches: Match[];
}

export function computeGroupStandings({
  group,
  members,
  matches,
}: Inputs): GroupStanding[] {
  const playerById = new Map(members.map((m) => [m.player.id, m]));

  const rows: GroupStanding[] = members.map((m) => ({
    player: m.player,
    group_label: group,
    played: 0,
    wins: 0,
    losses: 0,
    frames_for: 0,
    frames_against: 0,
    frame_diff: 0,
    head_to_head: {},
  }));
  const byPlayer = new Map(rows.map((r) => [r.player.id, r]));

  for (const m of matches) {
    if (m.status !== "completed") continue;
    if (!m.player1_id || !m.player2_id) continue;
    const r1 = byPlayer.get(m.player1_id);
    const r2 = byPlayer.get(m.player2_id);
    if (!r1 || !r2) continue;

    r1.played += 1;
    r2.played += 1;
    r1.frames_for += m.frames_p1;
    r1.frames_against += m.frames_p2;
    r2.frames_for += m.frames_p2;
    r2.frames_against += m.frames_p1;

    if (m.winner_id === m.player1_id) {
      r1.wins += 1;
      r2.losses += 1;
      r1.head_to_head[m.player2_id] = "W";
      r2.head_to_head[m.player1_id] = "L";
    } else if (m.winner_id === m.player2_id) {
      r2.wins += 1;
      r1.losses += 1;
      r2.head_to_head[m.player1_id] = "W";
      r1.head_to_head[m.player2_id] = "L";
    }
  }

  for (const r of rows) r.frame_diff = r.frames_for - r.frames_against;

  rows.sort((a, b) => {
    if (b.wins !== a.wins) return b.wins - a.wins;
    if (b.frame_diff !== a.frame_diff) return b.frame_diff - a.frame_diff;
    if (b.frames_for !== a.frames_for) return b.frames_for - a.frames_for;
    // head-to-head (only meaningful for 2-player ties; for 3-way ties this
    // is approximate — operator can manually override).
    const aBeatB = a.head_to_head[b.player.id] === "W";
    const bBeatA = b.head_to_head[a.player.id] === "W";
    if (aBeatB && !bBeatA) return -1;
    if (bBeatA && !aBeatB) return 1;
    // Fall back to seed (lower = better).
    const aSeed = playerById.get(a.player.id)?.tp.seed ?? 99;
    const bSeed = playerById.get(b.player.id)?.tp.seed ?? 99;
    return aSeed - bSeed;
  });

  rows.forEach((r, i) => (r.rank = i + 1));
  return rows;
}
