import { getSupabaseServer } from "./server";

/**
 * Returns the signed-in admin email or `null`. Used by server components
 * to gate admin pages and by route handlers to reject non-admin writes.
 */
export async function getAdminEmail(): Promise<string | null> {
  const supabase = await getSupabaseServer();
  const { data } = await supabase.auth.getUser();
  const email = data.user?.email?.toLowerCase();
  if (!email) return null;
  const allowList = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return allowList.includes(email) ? email : null;
}
