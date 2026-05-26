import Link from "next/link";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  EmptyState,
} from "@dtsports/design-system";
import { Tv } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { TableRow as TableRowT, Tournament } from "@/lib/snooker/types";

export const dynamic = "force-dynamic";

export default async function ScoreboardIndex() {
  const sb = getSupabaseAdmin();
  const { data: tournaments } = await sb
    .from("tournaments")
    .select("*")
    .in("status", ["setup", "group_stage", "knockout"]);
  const ts = (tournaments ?? []) as Tournament[];
  const { data: tablesData } = await sb.from("tables").select("*").order("order_index");
  const tables = (tablesData ?? []) as TableRowT[];

  return (
    <main className="min-h-screen bg-background">
      <Container className="py-10 max-w-3xl">
        <h1 className="font-display text-2xl font-semibold mb-1">OBS scoreboard overlays</h1>
        <p className="text-sm text-text-muted mb-6">
          Add these URLs as a <strong>Browser Source</strong> in OBS. Set the
          size to 1920×120 (or your stream&rsquo;s width × 120) and place at
          the bottom of the canvas. The background is transparent.
        </p>

        {tables.length === 0 ? (
          <Card>
            <CardContent>
              <EmptyState
                icon={<Tv className="h-6 w-6" strokeWidth={1.5} />}
                title="No tables yet"
                description="Tables show up here once they exist."
              />
            </CardContent>
          </Card>
        ) : (
          ts.map((t) => {
            const tableRows = tables.filter((tbl) => tbl.tournament_id === t.id);
            if (tableRows.length === 0) return null;
            return (
              <Card key={t.id} className="mb-4">
                <CardHeader>
                  <CardTitle>{t.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {tableRows.map((tbl) => (
                    <div
                      key={tbl.id}
                      className="flex items-center justify-between gap-2 rounded border border-border p-3"
                    >
                      <div>
                        <div className="font-medium">{tbl.label}</div>
                        <code className="text-xs text-text-muted break-all">
                          /scoreboard/{tbl.id}
                        </code>
                      </div>
                      <Link
                        href={`/scoreboard/${tbl.id}`}
                        target="_blank"
                        className="text-sm text-brand-forest hover:underline"
                      >
                        Open preview &rarr;
                      </Link>
                    </div>
                  ))}
                </CardContent>
              </Card>
            );
          })
        )}
      </Container>
    </main>
  );
}
