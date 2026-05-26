import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  EmptyState,
} from "@dtsports/design-system";
import { ListChecks } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { TableRow as TableRowT, Tournament } from "@/lib/snooker/types";

export const dynamic = "force-dynamic";

export default async function TablesIndex() {
  const sb = getSupabaseAdmin();
  const { data: tData } = await sb
    .from("tournaments")
    .select("*")
    .in("status", ["setup", "group_stage", "knockout"]);
  const tournaments = (tData ?? []) as Tournament[];

  const { data: tablesData } = await sb
    .from("tables")
    .select("*")
    .order("order_index");
  const tables = (tablesData ?? []) as TableRowT[];

  return (
    <main className="min-h-screen bg-background">
      <Container className="py-10 max-w-2xl">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-semibold">Table scoring</h1>
          <p className="text-sm text-text-muted mt-1">
            Pick your table. You&rsquo;ll be prompted for the 6-digit PIN to score the match.
          </p>
        </div>

        {tournaments.length === 0 || tables.length === 0 ? (
          <Card>
            <CardContent>
              <EmptyState
                icon={<ListChecks className="h-6 w-6" strokeWidth={1.5} />}
                title="No active tables"
                description="An organizer must create a tournament and set up tables first."
              />
            </CardContent>
          </Card>
        ) : (
          tournaments.map((t) => {
            const ts = tables.filter((tbl) => tbl.tournament_id === t.id);
            if (ts.length === 0) return null;
            return (
              <Card key={t.id} className="mb-4">
                <CardHeader>
                  <CardTitle>{t.name}</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-2 grid-cols-2 sm:grid-cols-3">
                  {ts.map((tbl) => (
                    <Link
                      key={tbl.id}
                      href={`/table/${tbl.id}`}
                      className="block rounded border border-border-strong bg-background px-4 py-5 text-center hover:border-brand-forest hover:bg-bg-subtle transition-colors"
                    >
                      <div className="font-display text-2xl font-semibold">
                        {tbl.label}
                      </div>
                    </Link>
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
