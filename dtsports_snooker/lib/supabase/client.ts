"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser-side Supabase client. Reads with this are subject to RLS — only
 * the public-read policies in migrations/0001_init.sql apply.
 *
 * Writes from the browser are not allowed; all mutations go through server
 * actions / route handlers that use the service-role client.
 */
export function getSupabaseBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
