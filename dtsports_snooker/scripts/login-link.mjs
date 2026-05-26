#!/usr/bin/env node
/**
 * Generates a magic-link URL for an admin email and prints it. Bypasses
 * Supabase's email sender entirely — no rate limit, no SMTP needed.
 *
 *   node scripts/login-link.mjs danny@dqtran.com
 *
 * Reads NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and
 * NEXT_PUBLIC_SITE_URL from .env.local.
 */
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

function loadEnv() {
  try {
    const txt = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
    for (const line of txt.split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, "");
    }
  } catch {
    // .env.local missing — fall back to whatever's in process.env
  }
}

loadEnv();

const email = process.argv[2];
if (!email) {
  console.error("Usage: node scripts/login-link.mjs <email>");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data, error } = await supabase.auth.admin.generateLink({
  type: "magiclink",
  email,
  options: {
    redirectTo: `${site}/admin/auth/callback`,
  },
});

if (error) {
  console.error("Failed:", error.message);
  process.exit(1);
}

console.log("\nOpen this URL in your browser to sign in as", email, "\n");
console.log(data.properties.action_link, "\n");
