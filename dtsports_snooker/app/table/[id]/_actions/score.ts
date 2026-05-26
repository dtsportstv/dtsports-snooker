"use server";

import { revalidatePath } from "next/cache";
import { isPinValid } from "./auth";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { framesToWin } from "@/lib/snooker/frame";

async function requirePin(tableId: string) {
  if (!(await isPinValid(tableId))) throw new Error("Unauthorized");
}

async function liveMatchFor(tableId: string) {
  const sb = getSupabaseAdmin();
  const { data: match } = await sb
    .from("matches")
    .select("*")
    .eq("table_id", tableId)
    .eq("status", "live")
    .maybeSingle();
  if (!match) throw new Error("No live match on this table");
  const { data: frames } = await sb
    .from("frames")
    .select("*")
    .eq("match_id", match.id)
    .order("frame_number", { ascending: true });
  return { match, frames: frames ?? [] };
}

function withScores(
  scoreP1: number,
  scoreP2: number
): { score_p1: number; score_p2: number } {
  return { score_p1: scoreP1, score_p2: scoreP2 };
}

export async function recordPot(formData: FormData) {
  const tableId = String(formData.get("table_id"));
  await requirePin(tableId);
  const ballValue = Number(formData.get("ball_value"));
  const playerSide = String(formData.get("player_side")); // 'p1' | 'p2'
  if (!ballValue || !["p1", "p2"].includes(playerSide)) {
    throw new Error("Invalid input");
  }
  const sb = getSupabaseAdmin();
  const { match, frames } = await liveMatchFor(tableId);
  const live = frames.find((f) => f.status === "live");
  if (!live) throw new Error("No live frame");
  const playerId = playerSide === "p1" ? match.player1_id : match.player2_id;
  const newP1 = playerSide === "p1" ? live.score_p1 + ballValue : live.score_p1;
  const newP2 = playerSide === "p2" ? live.score_p2 + ballValue : live.score_p2;

  // Compute new break for the player (sum of consecutive pots since last
  // non-pot event for this player).
  const { data: lastEvents } = await sb
    .from("events")
    .select("kind, ball_value, player_id")
    .eq("frame_id", live.id)
    .order("created_at", { ascending: false })
    .limit(50);
  let runningBreak = ballValue;
  for (const e of lastEvents ?? []) {
    if (e.kind === "pot" && e.player_id === playerId) {
      runningBreak += e.ball_value ?? 0;
    } else {
      break;
    }
  }

  await sb.from("events").insert({
    match_id: match.id,
    frame_id: live.id,
    player_id: playerId,
    kind: "pot",
    ball_value: ballValue,
    break_total: runningBreak,
    score_p1: newP1,
    score_p2: newP2,
  });
  const update: Record<string, unknown> = withScores(newP1, newP2);
  if (runningBreak > live.high_break) {
    update.high_break = runningBreak;
    update.high_break_player_id = playerId;
  }
  await sb.from("frames").update(update).eq("id", live.id);

  // Update match high break.
  if (runningBreak > match.high_break) {
    await sb
      .from("matches")
      .update({ high_break: runningBreak, high_break_player_id: playerId })
      .eq("id", match.id);
  }

  revalidatePath(`/live/${tableId}`);
  revalidatePath(`/scoreboard/${tableId}`);
}

export async function recordFoul(formData: FormData) {
  const tableId = String(formData.get("table_id"));
  await requirePin(tableId);
  const foulValue = Math.max(4, Number(formData.get("foul_value") || 4));
  const foulingSide = String(formData.get("player_side")); // who fouled
  if (!["p1", "p2"].includes(foulingSide)) throw new Error("Invalid input");
  const sb = getSupabaseAdmin();
  const { match, frames } = await liveMatchFor(tableId);
  const live = frames.find((f) => f.status === "live");
  if (!live) throw new Error("No live frame");
  const foulingId = foulingSide === "p1" ? match.player1_id : match.player2_id;
  const oppSide = foulingSide === "p1" ? "p2" : "p1";
  const newP1 = oppSide === "p1" ? live.score_p1 + foulValue : live.score_p1;
  const newP2 = oppSide === "p2" ? live.score_p2 + foulValue : live.score_p2;
  await sb.from("events").insert({
    match_id: match.id,
    frame_id: live.id,
    player_id: foulingId,
    kind: "foul",
    foul_value: foulValue,
    score_p1: newP1,
    score_p2: newP2,
  });
  await sb.from("frames").update(withScores(newP1, newP2)).eq("id", live.id);
  revalidatePath(`/live/${tableId}`);
  revalidatePath(`/scoreboard/${tableId}`);
}

export async function endBreak(formData: FormData) {
  const tableId = String(formData.get("table_id"));
  await requirePin(tableId);
  const sb = getSupabaseAdmin();
  const { match, frames } = await liveMatchFor(tableId);
  const live = frames.find((f) => f.status === "live");
  if (!live) throw new Error("No live frame");
  await sb.from("events").insert({
    match_id: match.id,
    frame_id: live.id,
    kind: "end_break",
    score_p1: live.score_p1,
    score_p2: live.score_p2,
  });
  revalidatePath(`/live/${tableId}`);
}

export async function undoLast(formData: FormData) {
  const tableId = String(formData.get("table_id"));
  await requirePin(tableId);
  const sb = getSupabaseAdmin();
  const { match, frames } = await liveMatchFor(tableId);
  const live = frames.find((f) => f.status === "live");
  if (!live) throw new Error("No live frame");
  const { data: last } = await sb
    .from("events")
    .select("*")
    .eq("frame_id", live.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!last) return;
  // Reverse the score deltas the event caused.
  if (last.kind === "pot" && last.ball_value && last.player_id) {
    const playerSide = last.player_id === match.player1_id ? "p1" : "p2";
    const newP1 = playerSide === "p1" ? live.score_p1 - last.ball_value : live.score_p1;
    const newP2 = playerSide === "p2" ? live.score_p2 - last.ball_value : live.score_p2;
    await sb.from("frames").update(withScores(newP1, newP2)).eq("id", live.id);
  } else if (last.kind === "foul" && last.foul_value && last.player_id) {
    const foulingSide = last.player_id === match.player1_id ? "p1" : "p2";
    const oppSide = foulingSide === "p1" ? "p2" : "p1";
    const newP1 = oppSide === "p1" ? live.score_p1 - last.foul_value : live.score_p1;
    const newP2 = oppSide === "p2" ? live.score_p2 - last.foul_value : live.score_p2;
    await sb.from("frames").update(withScores(newP1, newP2)).eq("id", live.id);
  }
  await sb.from("events").delete().eq("id", last.id);
  revalidatePath(`/live/${tableId}`);
  revalidatePath(`/scoreboard/${tableId}`);
}

export async function endFrame(formData: FormData) {
  const tableId = String(formData.get("table_id"));
  await requirePin(tableId);
  const winningSide = String(formData.get("winning_side")); // 'p1' | 'p2'
  if (!["p1", "p2"].includes(winningSide)) throw new Error("Invalid input");
  const sb = getSupabaseAdmin();
  const { match, frames } = await liveMatchFor(tableId);
  const live = frames.find((f) => f.status === "live");
  if (!live) throw new Error("No live frame");
  const winnerId = winningSide === "p1" ? match.player1_id : match.player2_id;
  // Mark frame complete.
  await sb
    .from("frames")
    .update({
      status: "completed",
      winner_id: winnerId,
      completed_at: new Date().toISOString(),
    })
    .eq("id", live.id);
  await sb.from("events").insert({
    match_id: match.id,
    frame_id: live.id,
    player_id: winnerId,
    kind: "frame_won",
    score_p1: live.score_p1,
    score_p2: live.score_p2,
  });
  // Update match frame totals.
  const newFramesP1 = match.frames_p1 + (winningSide === "p1" ? 1 : 0);
  const newFramesP2 = match.frames_p2 + (winningSide === "p2" ? 1 : 0);
  const toWin = framesToWin(match.best_of);
  const matchWon = newFramesP1 >= toWin || newFramesP2 >= toWin;
  await sb
    .from("matches")
    .update({
      frames_p1: newFramesP1,
      frames_p2: newFramesP2,
      status: matchWon ? "completed" : "live",
      winner_id: matchWon
        ? newFramesP1 >= toWin
          ? match.player1_id
          : match.player2_id
        : null,
      completed_at: matchWon ? new Date().toISOString() : null,
    })
    .eq("id", match.id);
  // Start next frame if match still live.
  if (!matchWon) {
    await sb.from("frames").insert({
      match_id: match.id,
      frame_number: (frames.at(-1)?.frame_number ?? 0) + 1,
      status: "live",
    });
  }
  revalidatePath(`/live/${tableId}`);
  revalidatePath(`/scoreboard/${tableId}`);
  revalidatePath(`/live`);
}
