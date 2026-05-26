"use server";

import { revalidatePath } from "next/cache";
import { getAdminEmail } from "@/lib/supabase/admin-guard";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function addPlayerToTournament(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const full_name = String(formData.get("full_name") || "").trim();
  const group_label = String(formData.get("group_label") || "").trim() || null;
  const seed = formData.get("seed") ? Number(formData.get("seed")) : null;
  if (!full_name) throw new Error("Name required");
  const sb = getSupabaseAdmin();
  const { data: t } = await sb.from("tournaments").select("id").eq("slug", slug).single();
  if (!t) throw new Error("Tournament not found");

  // Find or create player by full_name.
  const { data: existing } = await sb
    .from("players")
    .select("id")
    .ilike("full_name", full_name)
    .maybeSingle();
  let playerId = existing?.id;
  if (!playerId) {
    const { data: ins, error } = await sb
      .from("players")
      .insert({ full_name })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    playerId = ins.id;
  }

  const { error: tpErr } = await sb
    .from("tournament_players")
    .upsert(
      { tournament_id: t.id, player_id: playerId, group_label, seed },
      { onConflict: "tournament_id,player_id" }
    );
  if (tpErr) throw new Error(tpErr.message);
  revalidatePath(`/admin/${slug}/players`);
}

export async function updatePlayerAssignment(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const id = String(formData.get("tp_id"));
  const group_label = String(formData.get("group_label") || "").trim() || null;
  const seedRaw = formData.get("seed");
  const seed = seedRaw === null || seedRaw === "" ? null : Number(seedRaw);
  const sb = getSupabaseAdmin();
  const { error } = await sb
    .from("tournament_players")
    .update({ group_label, seed })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/${slug}/players`);
  revalidatePath(`/admin/${slug}/groups`);
}

export async function removePlayer(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const id = String(formData.get("tp_id"));
  const sb = getSupabaseAdmin();
  const { error } = await sb.from("tournament_players").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/${slug}/players`);
}

/** Edit a player's global profile: name, country code, avatar URL. */
export async function updatePlayerProfile(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const id = String(formData.get("player_id"));
  const full_name = String(formData.get("full_name") || "").trim();
  const country = String(formData.get("country") || "").trim().toUpperCase() || null;
  const avatar_url = String(formData.get("avatar_url") || "").trim() || null;
  if (!full_name) throw new Error("Name required");
  if (country && !/^[A-Z]{2}$/.test(country)) {
    throw new Error("Country must be a 2-letter ISO code");
  }
  const sb = getSupabaseAdmin();
  const { error } = await sb
    .from("players")
    .update({ full_name, country, avatar_url })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/players/${id}`);
  revalidatePath(`/players`);
  revalidatePath(`/admin/players`);
}

/** Create a player in the global pool (not tied to a tournament). */
export async function createPlayer(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const full_name = String(formData.get("full_name") || "").trim();
  const country = String(formData.get("country") || "").trim().toUpperCase() || null;
  const avatar_url = String(formData.get("avatar_url") || "").trim() || null;
  if (!full_name) throw new Error("Name required");
  if (country && !/^[A-Z]{2}$/.test(country)) {
    throw new Error("Country must be a 2-letter ISO code");
  }
  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from("players")
    .insert({ full_name, country, avatar_url })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/players`);
  revalidatePath(`/players`);
  return data.id as string;
}

/**
 * Upload a player avatar image to Supabase Storage and update the player's
 * `avatar_url`. Returns the resulting public URL.
 *
 * - Bucket: `avatars` (public; see migrations/0003_avatars.sql).
 * - Object key: `players/{player_id}/{timestamp}.{ext}` so a fresh upload
 *   doesn't fight the CDN cache.
 * - Max size: 5 MB. Allowed types: jpeg, png, webp.
 */
export async function uploadPlayerAvatar(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const playerId = String(formData.get("player_id"));
  const file = formData.get("file");
  if (!(file instanceof File)) throw new Error("No file provided");
  if (!playerId) throw new Error("player_id required");

  const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
  if (file.size > MAX_BYTES) {
    throw new Error("File is too large — max 5 MB");
  }
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Use JPEG, PNG, or WebP");
  }

  const ext =
    file.type === "image/png" ? "png"
    : file.type === "image/webp" ? "webp"
    : "jpg";
  const key = `players/${playerId}/${Date.now()}.${ext}`;

  const sb = getSupabaseAdmin();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { error: upErr } = await sb.storage
    .from("avatars")
    .upload(key, bytes, {
      contentType: file.type,
      upsert: true,
    });
  if (upErr) throw new Error(upErr.message);

  const { data: pub } = sb.storage.from("avatars").getPublicUrl(key);
  const url = pub.publicUrl;

  const { error: dbErr } = await sb
    .from("players")
    .update({ avatar_url: url })
    .eq("id", playerId);
  if (dbErr) throw new Error(dbErr.message);

  revalidatePath(`/players/${playerId}`);
  revalidatePath(`/players`);
  revalidatePath(`/admin/players`);
  return url;
}

/** Delete a player from the global pool. Cascades through tournament_players & matches. */
export async function deletePlayer(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const id = String(formData.get("player_id"));
  const sb = getSupabaseAdmin();
  // Null out matches that reference this player (FK is set null on delete already in schema).
  const { error } = await sb.from("players").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/players`);
  revalidatePath(`/players`);
}
