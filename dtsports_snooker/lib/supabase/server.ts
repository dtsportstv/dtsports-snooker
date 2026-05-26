import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

interface CookieToSet {
  name: string;
  value: string;
  options?: CookieOptions;
}

/**
 * Auth-aware server client. Used for reads/writes that should respect the
 * current admin user's session (e.g. magic-link sign-in).
 */
export async function getSupabaseServer() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (toSet: CookieToSet[]) => {
          for (const c of toSet) {
            try {
              cookieStore.set(c.name, c.value, c.options);
            } catch {
              /* server component — read-only */
            }
          }
        },
      },
    }
  );
}

/**
 * Service-role client. Bypasses RLS — use ONLY in server actions / route
 * handlers AFTER verifying the caller is an admin (or the PIN is valid).
 */
export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
