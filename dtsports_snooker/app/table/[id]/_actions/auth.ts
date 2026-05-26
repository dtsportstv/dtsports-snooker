"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getSupabaseAdmin } from "@/lib/supabase/server";

const COOKIE_NAME = "snooker_table_pin";
const COOKIE_TTL_HOURS = 24;

export async function submitPin(formData: FormData) {
  const tableId = String(formData.get("table_id"));
  const pin = String(formData.get("pin") || "").trim();
  if (!tableId || !pin) throw new Error("Missing PIN");
  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from("tables")
    .select("id, pin")
    .eq("id", tableId)
    .single();
  if (!data || data.pin !== pin) {
    redirect(`/table/${tableId}?err=bad_pin`);
  }
  const c = await cookies();
  c.set(`${COOKIE_NAME}_${tableId}`, pin, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: COOKIE_TTL_HOURS * 60 * 60,
  });
  redirect(`/table/${tableId}`);
}

export async function clearPin(formData: FormData) {
  const tableId = String(formData.get("table_id"));
  const c = await cookies();
  c.delete(`${COOKIE_NAME}_${tableId}`);
  redirect(`/table/${tableId}`);
}

export async function isPinValid(tableId: string): Promise<boolean> {
  const c = await cookies();
  const stored = c.get(`${COOKIE_NAME}_${tableId}`)?.value;
  if (!stored) return false;
  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from("tables")
    .select("pin")
    .eq("id", tableId)
    .single();
  return !!data && data.pin === stored;
}

/**
 * Start a pending match on this table. Permitted via valid table PIN.
 * Marks match live and creates frame 1.
 */
export async function startPendingMatch(formData: FormData) {
  const tableId = String(formData.get("table_id"));
  const matchId = String(formData.get("match_id"));
  if (!(await isPinValid(tableId))) throw new Error("Unauthorized");
  const sb = getSupabaseAdmin();
  const { data: match, error } = await sb
    .from("matches")
    .update({ status: "live", started_at: new Date().toISOString() })
    .eq("id", matchId)
    .eq("table_id", tableId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  const { data: existingFrames } = await sb
    .from("frames")
    .select("id")
    .eq("match_id", matchId);
  if (!existingFrames || existingFrames.length === 0) {
    await sb.from("frames").insert({ match_id: matchId, frame_number: 1, status: "live" });
  }
  revalidatePath(`/table/${tableId}`);
  revalidatePath(`/live/${tableId}`);
  revalidatePath(`/live`);
}
