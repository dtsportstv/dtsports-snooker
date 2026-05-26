"use server";

import { revalidatePath } from "next/cache";
import { getSupabaseAdmin, getSupabaseServer } from "@/lib/supabase/server";

/** Returns the signed-in Supabase user or throws. */
async function requireUser() {
  const sb = await getSupabaseServer();
  const { data, error } = await sb.auth.getUser();
  if (error || !data.user) throw new Error("Unauthorized");
  return { sb, user: data.user };
}

/**
 * Update the signed-in user's profile (full_name, country, phone, avatar_url).
 * Email + password use Supabase Auth helpers (see `updateUserEmail`).
 *
 * Profile is stored in `user_profiles` (see migrations/0004_user_profiles.sql)
 * and is **independent** of the `players` table.
 */
export async function updateUserProfile(formData: FormData) {
  const { sb, user } = await requireUser();

  const full_name = String(formData.get("full_name") || "").trim() || null;
  const country = String(formData.get("country") || "").trim().toUpperCase() || null;
  const phone = String(formData.get("phone") || "").trim() || null;
  const avatar_url = String(formData.get("avatar_url") || "").trim() || null;

  if (country && !/^[A-Z]{2}$/.test(country)) {
    throw new Error("Country must be a 2-letter ISO code");
  }

  const { error } = await sb.from("user_profiles").upsert(
    {
      id: user.id,
      full_name,
      country,
      phone,
      avatar_url,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );
  if (error) throw new Error(error.message);

  revalidatePath("/admin/me");
}

/**
 * Request an email change. Supabase sends a confirmation link to the **new**
 * address; the email isn't actually changed until the link is clicked.
 *
 * Returns `{ pending: true }` so the UI can surface that.
 */
export async function updateUserEmail(formData: FormData) {
  const { sb } = await requireUser();
  const email = String(formData.get("email") || "").trim();
  if (!email) throw new Error("Email is required");
  const { error } = await sb.auth.updateUser({ email });
  if (error) throw new Error(error.message);
  return { pending: true };
}

/**
 * Upload the user's avatar to Supabase Storage (`avatars` bucket) and
 * update `user_profiles.avatar_url`. Files land at
 * `avatars/users/{userId}/{timestamp}.{ext}` — a folder that's distinct
 * from the players' folder (`avatars/players/{playerId}/…`) so the two
 * profile systems don't collide.
 *
 * The upload uses the service-role client after verifying the caller is
 * authenticated — simpler than wiring per-user storage RLS.
 */
export async function uploadUserAvatar(formData: FormData) {
  const { sb, user } = await requireUser();
  const file = formData.get("file");
  if (!(file instanceof File)) throw new Error("No file provided");

  const MAX_BYTES = 5 * 1024 * 1024;
  if (file.size > MAX_BYTES) throw new Error("File is too large — max 5 MB");
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Use JPEG, PNG, or WebP");
  }

  const ext =
    file.type === "image/png" ? "png"
    : file.type === "image/webp" ? "webp"
    : "jpg";
  const key = `users/${user.id}/${Date.now()}.${ext}`;

  const admin = getSupabaseAdmin();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { error: upErr } = await admin.storage
    .from("avatars")
    .upload(key, bytes, { contentType: file.type, upsert: true });
  if (upErr) throw new Error(upErr.message);

  const { data: pub } = admin.storage.from("avatars").getPublicUrl(key);
  const url = pub.publicUrl;

  // Use the auth client so RLS still applies.
  const { error: dbErr } = await sb.from("user_profiles").upsert(
    { id: user.id, avatar_url: url, updated_at: new Date().toISOString() },
    { onConflict: "id" }
  );
  if (dbErr) throw new Error(dbErr.message);

  revalidatePath("/admin/me");
  return url;
}
