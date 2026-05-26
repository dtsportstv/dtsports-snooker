import Link from "next/link";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  EmptyState,
  StatusPill,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@dtsports/design-system";
import { Trophy } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { NewTournamentDialog } from "./_components/NewTournamentDialog";
import type { Tournament, TournamentStatus } from "@/lib/snooker/types";

export const dynamic = "force-dynamic";

const statusLabel: Record<TournamentStatus, "draft" | "scheduled" | "live" | "completed" | "cancelled"> = {
  setup: "draft",
  group_stage: "live",
  knockout: "live",
  completed: "completed",
  archived: "cancelled",
};

export default async function AdminHome() {
  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from("tournaments")
    .select("*")
    .order("start_date", { ascending: false })
    .order("created_at", { ascending: false });
  const tournaments = (data ?? []) as Tournament[];

  return (
    <Container className="py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold">Tournaments</h1>
          <p className="text-sm text-text-muted">
            Create, manage, and run snooker tournaments.
          </p>
        </div>
        <NewTournamentDialog />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All tournaments</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {tournaments.length === 0 ? (
            <EmptyState
              icon={<Trophy className="h-6 w-6" strokeWidth={1.5} />}
              title="No tournaments yet"
              description="Create your first tournament to set up groups and matches."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Venue</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Open</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tournaments.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">{t.name}</TableCell>
                    <TableCell className="text-text-muted">
                      {t.start_date ? new Date(t.start_date).toLocaleDateString() : "—"}
                      {t.end_date ? ` – ${new Date(t.end_date).toLocaleDateString()}` : ""}
                    </TableCell>
                    <TableCell className="text-text-muted">{t.venue ?? "—"}</TableCell>
                    <TableCell>
                      <StatusPill status={statusLabel[t.status]} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="secondary" size="sm">
                        <Link href={`/admin/${t.slug}`}>Open</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </Container>
  );
}
