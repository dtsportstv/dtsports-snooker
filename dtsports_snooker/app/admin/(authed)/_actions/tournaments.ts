"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getAdminEmail } from "@/lib/supabase/admin-guard";
import { getSupabaseAdmin } from "@/lib/supabase/server";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

const NewTournament = z.object({
  name: z.string().min(2).max(120),
  venue: z.string().optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
});

export async function createTournament(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const data = NewTournament.parse({
    name: formData.get("name"),
    venue: formData.get("venue") || undefined,
    start_date: formData.get("start_date") || undefined,
    end_date: formData.get("end_date") || undefined,
  });
  const sb = getSupabaseAdmin();
  let slug = slugify(data.name);
  // Ensure uniqueness.
  const { data: existing } = await sb
    .from("tournaments")
    .select("slug")
    .eq("slug", slug)
    .maybeSingle();
  if (existing) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;

  const { error } = await sb.from("tournaments").insert({
    name: data.name,
    slug,
    venue: data.venue ?? null,
    start_date: data.start_date || null,
    end_date: data.end_date || null,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/admin");
  redirect(`/admin/${slug}`);
}

export async function updateTournamentFormat(formData: FormData) {
  if (!(await getAdminEmail())) throw new Error("Unauthorized");
  const slug = String(formData.get("slug") ?? "");
  const sb = getSupabaseAdmin();
  const patch = {
    group_best_of: Number(formData.get("group_best_of") || 3),
    l16_best_of: Number(formData.get("l16_best_of") || 3),
    qf_best_of: Number(formData.get("qf_best_of") || 5),
    sf_best_of: Number(formData.get("sf_best_of") || 7),
    final_best_of: Number(formData.get("final_best_of") || 9),
    status: String(formData.get("status") || "setup"),
  };
  const { error } = await sb.from("tournaments").update(patch).eq("slug", slug);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/${slug}`);
}
