"use server";

import { revalidatePath } from "next/cache";
import { getAdminEmail } from "@/lib/supabase/admin-guard";
import { getSupabaseAdmin } from "@/lib/supabase/server";

function genPin() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function createTable(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const label = String(formData.get("label") || "Table");
  const sb = getSupabaseAdmin();
  const { data: t } = await sb
    .from("tournaments")
    .select("id")
    .eq("slug", slug)
    .single();
  if (!t) throw new Error("Tournament not found");
  const { data: existing } = await sb
    .from("tables")
    .select("order_index")
    .eq("tournament_id", t.id)
    .order("order_index", { ascending: false })
    .limit(1);
  const next = (existing?.[0]?.order_index ?? 0) + 1;
  const { error } = await sb.from("tables").insert({
    tournament_id: t.id,
    label,
    pin: genPin(),
    order_index: next,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/${slug}/tables`);
}

export async function rotatePin(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const id = String(formData.get("table_id"));
  const sb = getSupabaseAdmin();
  const { error } = await sb.from("tables").update({ pin: genPin() }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/${slug}/tables`);
}

export async function renameTable(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const id = String(formData.get("table_id"));
  const label = String(formData.get("label") || "").trim();
  if (!label) throw new Error("Label cannot be empty");
  const sb = getSupabaseAdmin();
  const { error } = await sb.from("tables").update({ label }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/${slug}/tables`);
  revalidatePath(`/live`);
  revalidatePath(`/live/${id}`);
  revalidatePath(`/scoreboard/${id}`);
}

export async function setPin(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const id = String(formData.get("table_id"));
  const pin = String(formData.get("pin") || "").trim();
  if (!/^[0-9]{6}$/.test(pin)) throw new Error("PIN must be exactly 6 digits");
  const sb = getSupabaseAdmin();
  const { error } = await sb.from("tables").update({ pin }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/${slug}/tables`);
}

export async function setYoutubeUrl(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const id = String(formData.get("table_id"));
  const url = String(formData.get("youtube_url") || "").trim() || null;
  const sb = getSupabaseAdmin();
  const { error } = await sb.from("tables").update({ youtube_url: url }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/${slug}/tables`);
  revalidatePath(`/live/${id}`);
}

export async function deleteTable(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug"));
  const id = String(formData.get("table_id"));
  const sb = getSupabaseAdmin();
  // Unassign matches first to avoid FK confusion.
  await sb.from("matches").update({ table_id: null }).eq("table_id", id);
  const { error } = await sb.from("tables").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/${slug}/tables`);
}
