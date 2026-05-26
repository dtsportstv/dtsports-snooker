import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
} from "@dtsports/design-system";
import { ExternalLink, Plus, Tv } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { TableRow, Tournament } from "@/lib/snooker/types";
import { TableCard } from "./_components/TableCard";
import { CreateTableButton } from "./_components/CreateTableButton";

export default async function TablesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sb = getSupabaseAdmin();
  const { data: tData } = await sb
    .from("tournaments")
    .select("*")
    .eq("slug", slug)
    .single();
  const t = tData as Tournament | null;
  if (!t) notFound();

  const { data: tables } = await sb
    .from("tables")
    .select("*")
    .eq("tournament_id", t.id)
    .order("order_index", { ascending: true });

  const rows = (tables ?? []) as TableRow[];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-text-muted">
          Each table has a 6-digit PIN. Share it with the ref or players; they
          enter it on <code className="font-mono">/table</code> to score the
          current match. PINs only rotate when you click Rotate.
        </p>
        <CreateTableButton slug={slug} />
      </div>

      {rows.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<Tv className="h-6 w-6" strokeWidth={1.5} />}
              title="No tables yet"
              description="Add at least one table to start scoring matches."
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          {rows.map((tbl) => (
            <TableCard key={tbl.id} table={tbl} slug={slug} />
          ))}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Public URLs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {rows.map((tbl) => (
            <div key={tbl.id} className="flex items-center gap-2">
              <Badge variant="muted-outline" shape="pill">{tbl.label}</Badge>
              <Link
                href={`/live/${tbl.id}`}
                target="_blank"
                className="text-brand-forest hover:underline inline-flex items-center gap-1"
              >
                /live/{tbl.id.slice(0, 8)}… <ExternalLink className="h-3 w-3" />
              </Link>
              <span className="text-text-subtle">·</span>
              <Link
                href={`/scoreboard/${tbl.id}`}
                target="_blank"
                className="text-brand-forest hover:underline inline-flex items-center gap-1"
              >
                /scoreboard/{tbl.id.slice(0, 8)}… <ExternalLink className="h-3 w-3" />
              </Link>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
