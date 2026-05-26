"use server";

import { revalidatePath } from "next/cache";
import { getAdminEmail } from "@/lib/supabase/admin-guard";
import { getSupabaseAdmin } from "@/lib/supabase/server";

/** Create an empty group with a label (1-2 chars, e.g. "A"). */
export async function createGroup(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const label = String(formData.get("label") || "").trim().toUpperCase();
  if (!label) throw new Error("Group label required");
  if (label.length > 2) throw new Error("Label is too long (1–2 chars)");

  const sb = getSupabaseAdmin();
  const { data: t } = await sb
    .from("tournaments")
    .select("id")
    .eq("slug", slug)
    .single();
  if (!t) throw new Error("Tournament not found");

  const { error } = await sb
    .from("groups")
    .insert({ tournament_id: t.id, label });
  if (error) {
    if (error.code === "23505") throw new Error(`Group ${label} already exists`);
    throw new Error(error.message);
  }
  revalidatePath(`/admin/${slug}/groups`);
  revalidatePath(`/admin/${slug}/players`);
  revalidatePath(`/t/${slug}/groups`);
}

/**
 * Delete a group. Players in this group are unassigned (group_label = null,
 * seed = null) so their tournament-roster entry stays intact.
 */
export async function deleteGroup(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const groupId = String(formData.get("group_id"));

  const sb = getSupabaseAdmin();
  const { data: g } = await sb
    .from("groups")
    .select("tournament_id, label")
    .eq("id", groupId)
    .single();
  if (!g) throw new Error("Group not found");

  // Unassign players in this group.
  await sb
    .from("tournament_players")
    .update({ group_label: null, seed: null })
    .eq("tournament_id", g.tournament_id)
    .eq("group_label", g.label);

  const { error } = await sb.from("groups").delete().eq("id", groupId);
  if (error) throw new Error(error.message);

  revalidatePath(`/admin/${slug}/groups`);
  revalidatePath(`/admin/${slug}/players`);
  revalidatePath(`/t/${slug}/groups`);
}

/**
 * Assign a player to a group with a seed. The player must already be on the
 * tournament roster (tournament_players row exists). Validates that the
 * player isn't currently in another group.
 */
export async function assignPlayerToGroup(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const groupId = String(formData.get("group_id"));
  const playerId = String(formData.get("player_id"));
  const seedRaw = formData.get("seed");
  const seed = seedRaw && seedRaw !== "" ? Number(seedRaw) : null;
  if (!playerId) throw new Error("Pick a player");

  const sb = getSupabaseAdmin();
  const { data: g } = await sb
    .from("groups")
    .select("tournament_id, label")
    .eq("id", groupId)
    .single();
  if (!g) throw new Error("Group not found");

  // Make sure the player is on this tournament's roster.
  const { data: tp } = await sb
    .from("tournament_players")
    .select("*")
    .eq("tournament_id", g.tournament_id)
    .eq("player_id", playerId)
    .maybeSingle();
  if (!tp) {
    throw new Error("Player is not on the tournament roster. Add them on the Players tab first.");
  }
  if (tp.group_label && tp.group_label !== g.label) {
    throw new Error(`Player is already in Group ${tp.group_label}.`);
  }

  // Check seed isn't taken inside the group.
  if (seed) {
    const { data: clash } = await sb
      .from("tournament_players")
      .select("id")
      .eq("tournament_id", g.tournament_id)
      .eq("group_label", g.label)
      .eq("seed", seed)
      .neq("player_id", playerId)
      .maybeSingle();
    if (clash) throw new Error(`Seed ${seed} is already taken in Group ${g.label}.`);
  }

  const { error } = await sb
    .from("tournament_players")
    .update({ group_label: g.label, seed })
    .eq("id", tp.id);
  if (error) throw new Error(error.message);

  revalidatePath(`/admin/${slug}/groups`);
  revalidatePath(`/admin/${slug}/players`);
  revalidatePath(`/t/${slug}/groups`);
}

/** Clear a player's group assignment (group + seed → null). */
export async function unassignPlayerFromGroup(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const tpId = String(formData.get("tp_id"));

  const sb = getSupabaseAdmin();
  const { error } = await sb
    .from("tournament_players")
    .update({ group_label: null, seed: null })
    .eq("id", tpId);
  if (error) throw new Error(error.message);

  revalidatePath(`/admin/${slug}/groups`);
  revalidatePath(`/admin/${slug}/players`);
  revalidatePath(`/t/${slug}/groups`);
}
