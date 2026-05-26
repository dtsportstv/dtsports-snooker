import { notFound } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  MetricTile,
} from "@dtsports/design-system";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { Tournament } from "@/lib/snooker/types";
import { FormatForm } from "./_components/FormatForm";

export default async function OverviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from("tournaments")
    .select("*")
    .eq("slug", slug)
    .single();
  const t = data as Tournament | null;
  if (!t) notFound();

  const [{ count: playerCount }, { count: matchCount }, { count: liveCount }, { count: tableCount }] =
    await Promise.all([
      sb
        .from("tournament_players")
        .select("*", { count: "exact", head: true })
        .eq("tournament_id", t.id),
      sb
        .from("matches")
        .select("*", { count: "exact", head: true })
        .eq("tournament_id", t.id),
      sb
        .from("matches")
        .select("*", { count: "exact", head: true })
        .eq("tournament_id", t.id)
        .eq("status", "live"),
      sb
        .from("tables")
        .select("*", { count: "exact", head: true })
        .eq("tournament_id", t.id),
    ]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        <MetricTile label="Players" value={playerCount ?? 0} />
        <MetricTile label="Matches" value={matchCount ?? 0} />
        <MetricTile label="Live now" value={liveCount ?? 0} />
        <MetricTile label="Tables" value={tableCount ?? 0} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Format</CardTitle>
        </CardHeader>
        <CardContent>
          <FormatForm tournament={t} />
        </CardContent>
      </Card>
    </div>
  );
}
