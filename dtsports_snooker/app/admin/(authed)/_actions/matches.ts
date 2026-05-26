"use server";

import { revalidatePath } from "next/cache";
import { getAdminEmail } from "@/lib/supabase/admin-guard";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { computeGroupStandings } from "@/lib/snooker/standings";
import { seedBracket, stageBestOf } from "@/lib/snooker/bracket";
import type {
  Match,
  Player,
  Stage,
  Tournament,
  TournamentPlayer,
} from "@/lib/snooker/types";

export async function assignMatchToTable(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const matchId = String(formData.get("match_id"));
  const tableIdRaw = formData.get("table_id");
  const table_id = !tableIdRaw || tableIdRaw === "none" ? null : String(tableIdRaw);
  const sb = getSupabaseAdmin();
  // Place at end of queue if assigning to a table.
  let queue_position: number | null = null;
  if (table_id) {
    const { data } = await sb
      .from("matches")
      .select("queue_position")
      .eq("table_id", table_id)
      .order("queue_position", { ascending: false })
      .limit(1);
    queue_position = (data?.[0]?.queue_position ?? 0) + 1;
  }
  const { error } = await sb
    .from("matches")
    .update({ table_id, queue_position })
    .eq("id", matchId);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/${slug}/matches`);
  revalidatePath(`/admin/${slug}/tables`);
  revalidatePath(`/live`);
  if (table_id) revalidatePath(`/live/${table_id}`);
}

export async function addMatch(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const stage = String(formData.get("stage") || "group") as Stage;
  const group_label = String(formData.get("group_label") || "").trim() || null;
  const player1_id = String(formData.get("player1_id"));
  const player2_id = String(formData.get("player2_id"));
  const bestOfRaw = formData.get("best_of");
  const scheduledRaw = String(formData.get("scheduled_at") || "").trim();
  if (!player1_id || !player2_id) throw new Error("Pick both players");
  if (player1_id === player2_id) throw new Error("Players must differ");

  const sb = getSupabaseAdmin();
  const { data: t } = await sb
    .from("tournaments")
    .select("*")
    .eq("slug", slug)
    .single();
  if (!t) throw new Error("Tournament not found");
  const tournament = t as Tournament;

  const best_of = bestOfRaw
    ? Number(bestOfRaw)
    : stage === "group"
      ? tournament.group_best_of
      : stageBestOf(tournament, stage as "l16" | "qf" | "sf" | "final");

  const { error } = await sb.from("matches").insert({
    tournament_id: tournament.id,
    stage,
    group_label,
    player1_id,
    player2_id,
    best_of,
    scheduled_at: scheduledRaw ? new Date(scheduledRaw).toISOString() : null,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/${slug}/matches`);
}

export async function deleteMatch(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const matchId = String(formData.get("match_id"));
  const sb = getSupabaseAdmin();
  const { error } = await sb.from("matches").delete().eq("id", matchId);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/${slug}/matches`);
}

/** Round-robin generator: pair every player against every other in the group. */
export async function generateGroupMatches(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const group_label = String(formData.get("group_label")).trim();
  if (!group_label) throw new Error("Group label required");

  const sb = getSupabaseAdmin();
  const { data: t } = await sb
    .from("tournaments")
    .select("*")
    .eq("slug", slug)
    .single();
  if (!t) throw new Error("Tournament not found");
  const tournament = t as Tournament;

  const { data: tpData } = await sb
    .from("tournament_players")
    .select("*")
    .eq("tournament_id", tournament.id)
    .eq("group_label", group_label);
  const tps = (tpData ?? []) as TournamentPlayer[];
  if (tps.length < 2) throw new Error(`Group ${group_label} needs at least 2 players`);

  const { data: existing } = await sb
    .from("matches")
    .select("player1_id, player2_id")
    .eq("tournament_id", tournament.id)
    .eq("stage", "group")
    .eq("group_label", group_label);
  const have = new Set(
    (existing ?? []).map((m) =>
      [m.player1_id, m.player2_id].sort().join("|")
    )
  );

  const rows: Array<Record<string, unknown>> = [];
  for (let i = 0; i < tps.length; i++) {
    for (let j = i + 1; j < tps.length; j++) {
      const key = [tps[i].player_id, tps[j].player_id].sort().join("|");
      if (have.has(key)) continue;
      rows.push({
        tournament_id: tournament.id,
        stage: "group",
        group_label,
        player1_id: tps[i].player_id,
        player2_id: tps[j].player_id,
        best_of: tournament.group_best_of,
      });
    }
  }

  if (rows.length > 0) {
    const { error } = await sb.from("matches").insert(rows);
    if (error) throw new Error(error.message);
  }
  revalidatePath(`/admin/${slug}/matches`);
  revalidatePath(`/admin/${slug}/bracket`);
}

/** Materialize Last-16 matches from current group standings. */
export async function generateKnockoutBracket(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const sb = getSupabaseAdmin();
  const { data: t } = await sb
    .from("tournaments")
    .select("*")
    .eq("slug", slug)
    .single();
  if (!t) throw new Error("Tournament not found");
  const tournament = t as Tournament;

  const { data: existingKnockout } = await sb
    .from("matches")
    .select("id")
    .eq("tournament_id", tournament.id)
    .in("stage", ["l16", "qf", "sf", "final"])
    .limit(1);
  if (existingKnockout && existingKnockout.length > 0) {
    throw new Error("Knockout matches already exist — clear them first");
  }

  const [{ data: tpData }, { data: playersData }, { data: groupMatches }] =
    await Promise.all([
      sb
        .from("tournament_players")
        .select("*")
        .eq("tournament_id", tournament.id),
      sb.from("players").select("*"),
      sb
        .from("matches")
        .select("*")
        .eq("tournament_id", tournament.id)
        .eq("stage", "group"),
    ]);

  const tps = (tpData ?? []) as TournamentPlayer[];
  const players = (playersData ?? []) as Player[];
  const matches = (groupMatches ?? []) as Match[];
  const playerById = new Map(players.map((p) => [p.id, p]));

  const groups = new Map<string, Array<{ tp: TournamentPlayer; player: Player }>>();
  for (const tp of tps) {
    if (!tp.group_label) continue;
    const p = playerById.get(tp.player_id);
    if (!p) continue;
    if (!groups.has(tp.group_label)) groups.set(tp.group_label, []);
    groups.get(tp.group_label)!.push({ tp, player: p });
  }

  const standingsByGroup: Record<string, ReturnType<typeof computeGroupStandings>> = {};
  for (const [g, members] of groups) {
    const ms = matches.filter((m) => m.group_label === g);
    standingsByGroup[g] = computeGroupStandings({ group: g, members, matches: ms });
  }

  const bracket = seedBracket(standingsByGroup, 2, 16);

  const rows: Array<Record<string, unknown>> = [];
  for (const pairing of bracket.l16) {
    // Skip bye pairings; bye players will be wired into the QF when the
    // operator generates the next round.
    if (pairing.p1.bye || pairing.p2.bye) continue;
    rows.push({
      tournament_id: tournament.id,
      stage: "l16",
      bracket_slot: pairing.slot,
      player1_id: pairing.p1.player?.id ?? null,
      player2_id: pairing.p2.player?.id ?? null,
      best_of: tournament.l16_best_of,
    });
  }

  if (rows.length > 0) {
    const { error } = await sb.from("matches").insert(rows);
    if (error) throw new Error(error.message);
  }
  await sb.from("tournaments").update({ status: "knockout" }).eq("id", tournament.id);
  revalidatePath(`/admin/${slug}/matches`);
  revalidatePath(`/admin/${slug}/bracket`);
  revalidatePath(`/admin/${slug}`);
}

/**
 * Wipe ALL matches (group + knockout) for a tournament, then auto-generate
 * the round-robin for every group that has at least 2 players. Used as a
 * one-click reset.
 */
export async function resetAllMatches(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const sb = getSupabaseAdmin();
  const { data: t } = await sb
    .from("tournaments")
    .select("*")
    .eq("slug", slug)
    .single();
  if (!t) throw new Error("Tournament not found");
  const tournament = t as Tournament;

  // Wipe all matches (cascades through frames + events via FK on delete).
  const { error: delErr } = await sb
    .from("matches")
    .delete()
    .eq("tournament_id", tournament.id);
  if (delErr) throw new Error(delErr.message);

  // Re-seed round-robin group matches for each group with ≥2 players.
  const { data: tpData } = await sb
    .from("tournament_players")
    .select("*")
    .eq("tournament_id", tournament.id);
  const tps = (tpData ?? []) as TournamentPlayer[];

  const byGroup = new Map<string, TournamentPlayer[]>();
  for (const tp of tps) {
    if (!tp.group_label) continue;
    if (!byGroup.has(tp.group_label)) byGroup.set(tp.group_label, []);
    byGroup.get(tp.group_label)!.push(tp);
  }

  const rows: Array<Record<string, unknown>> = [];
  for (const [groupLabel, members] of byGroup) {
    if (members.length < 2) continue;
    for (let i = 0; i < members.length; i++) {
      for (let j = i + 1; j < members.length; j++) {
        rows.push({
          tournament_id: tournament.id,
          stage: "group",
          group_label: groupLabel,
          player1_id: members[i].player_id,
          player2_id: members[j].player_id,
          best_of: tournament.group_best_of,
        });
      }
    }
  }

  if (rows.length > 0) {
    const { error } = await sb.from("matches").insert(rows);
    if (error) throw new Error(error.message);
  }

  // Reset tournament status back to group stage.
  await sb
    .from("tournaments")
    .update({ status: "group_stage" })
    .eq("id", tournament.id);

  revalidatePath(`/admin/${slug}/matches`);
  revalidatePath(`/admin/${slug}/bracket`);
  revalidatePath(`/admin/${slug}`);
  revalidatePath(`/t/${slug}`);
  return rows.length;
}

export async function clearKnockout(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const sb = getSupabaseAdmin();
  const { data: t } = await sb
    .from("tournaments")
    .select("id")
    .eq("slug", slug)
    .single();
  if (!t) throw new Error("Tournament not found");
  const { error } = await sb
    .from("matches")
    .delete()
    .eq("tournament_id", t.id)
    .in("stage", ["l16", "qf", "sf", "final"]);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/${slug}/matches`);
  revalidatePath(`/admin/${slug}/bracket`);
}

export async function startMatch(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const matchId = String(formData.get("match_id"));
  const sb = getSupabaseAdmin();
  // Mark match live; create first frame if missing.
  const { data: match, error: mErr } = await sb
    .from("matches")
    .update({ status: "live", started_at: new Date().toISOString() })
    .eq("id", matchId)
    .select("*")
    .single();
  if (mErr) throw new Error(mErr.message);
  const { data: frames } = await sb
    .from("frames")
    .select("id, frame_number")
    .eq("match_id", matchId);
  if (!frames || frames.length === 0) {
    const { error: fErr } = await sb
      .from("frames")
      .insert({ match_id: matchId, frame_number: 1, status: "live" });
    if (fErr) throw new Error(fErr.message);
  }
  revalidatePath(`/admin/${slug}/matches`);
  if (match?.table_id) revalidatePath(`/live/${match.table_id}`);
  revalidatePath(`/live`);
}
