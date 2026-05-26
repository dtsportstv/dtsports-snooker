/**
 * Shared TypeScript types mirroring the Postgres schema. Kept hand-written
 * rather than generated to keep the project lightweight.
 */

export type TournamentStatus =
  | "setup"
  | "group_stage"
  | "knockout"
  | "completed"
  | "archived";

export type Stage = "group" | "l16" | "qf" | "sf" | "final";

export type MatchStatus = "pending" | "live" | "completed" | "forfeit";

export type EventKind =
  | "pot"
  | "foul"
  | "end_break"
  | "frame_won"
  | "undo"
  | "note";

export interface UserProfile {
  id: string;
  full_name: string | null;
  country: string | null;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Group {
  id: string;
  tournament_id: string;
  label: string;
  created_at: string;
}

export interface Tournament {
  id: string;
  name: string;
  slug: string;
  venue: string | null;
  start_date: string | null;
  end_date: string | null;
  status: TournamentStatus;
  group_best_of: number;
  l16_best_of: number;
  qf_best_of: number;
  sf_best_of: number;
  final_best_of: number;
  created_at: string;
}

export interface Player {
  id: string;
  full_name: string;
  avatar_url: string | null;
  country: string | null;
  created_at: string;
}

export interface TournamentPlayer {
  id: string;
  tournament_id: string;
  player_id: string;
  group_label: string | null;
  seed: number | null;
}

export interface TableRow {
  id: string;
  tournament_id: string;
  label: string;
  pin: string;
  youtube_url: string | null;
  order_index: number;
  created_at: string;
}

export interface Match {
  id: string;
  tournament_id: string;
  stage: Stage;
  group_label: string | null;
  bracket_slot: number | null;
  player1_id: string | null;
  player2_id: string | null;
  best_of: number;
  table_id: string | null;
  queue_position: number | null;
  scheduled_at: string | null;
  status: MatchStatus;
  winner_id: string | null;
  frames_p1: number;
  frames_p2: number;
  high_break: number;
  high_break_player_id: string | null;
  started_at: string | null;
  completed_at: string | null;
  notes: string | null;
  created_at: string;
}

export interface Frame {
  id: string;
  match_id: string;
  frame_number: number;
  score_p1: number;
  score_p2: number;
  winner_id: string | null;
  high_break: number;
  high_break_player_id: string | null;
  status: "live" | "completed";
  started_at: string;
  completed_at: string | null;
}

export interface MatchEvent {
  id: string;
  match_id: string;
  frame_id: string;
  player_id: string | null;
  kind: EventKind;
  ball_value: number | null;
  foul_value: number | null;
  break_total: number | null;
  score_p1: number | null;
  score_p2: number | null;
  detail: string | null;
  created_at: string;
}

// ─── Hydrated / view types ─────────────────────────────────────────────

export interface MatchWithPlayers extends Match {
  player1: Player | null;
  player2: Player | null;
  table: TableRow | null;
}

export interface GroupStanding {
  player: Player;
  group_label: string;
  played: number;
  wins: number;
  losses: number;
  frames_for: number;
  frames_against: number;
  frame_diff: number;
  /** Computed final rank within the group (1 = group winner) */
  rank?: number;
  /** Result vs. each other group member (for tie-break). */
  head_to_head: Record<string, "W" | "L" | undefined>;
}
