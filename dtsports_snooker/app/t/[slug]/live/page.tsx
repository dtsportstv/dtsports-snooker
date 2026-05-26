import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Badge,
  Card,
  CardContent,
  EmptyState,
  StatusPill,
  type GameStatus,
} from "@dtsports/design-system";
import { Radio } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { stageLabel } from "@/lib/snooker/frame";
import type {
  Match,
  MatchStatus,
  Player,
  TableRow as TableRowT,
  Tournament,
} from "@/lib/snooker/types";

export const dynamic = "force-dynamic";

const statusMap: Record<MatchStatus, GameStatus> = {
  pending: "scheduled",
  live: "live",
  completed: "completed",
  forfeit: "cancelled",
};

export default async function PublicLiveTables({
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

  const [{ data: tablesData }, { data: mData }, { data: pData }] = await Promise.all([
    sb
      .from("tables")
      .select("*")
      .eq("tournament_id", t.id)
      .order("order_index"),
    sb
      .from("matches")
      .select("*")
      .eq("tournament_id", t.id)
      .in("status", ["live", "pending"])
      .not("table_id", "is", null),
    sb.from("players").select("*"),
  ]);
  const tables = (tablesData ?? []) as TableRowT[];
  const matches = (mData ?? []) as Match[];
  const playerById = new Map(((pData ?? []) as Player[]).map((p) => [p.id, p]));

  if (tables.length === 0) {
    return (
      <Card>
        <CardContent>
          <EmptyState
            icon={<Radio className="h-6 w-6" strokeWidth={1.5} />}
            title="No tables yet"
            description="Tables show up here once an organizer adds them."
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-3 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
      {tables.map((tbl) => {
        const m = matches.find((x) => x.table_id === tbl.id);
        const p1 = m?.player1_id ? playerById.get(m.player1_id) : null;
        const p2 = m?.player2_id ? playerById.get(m.player2_id) : null;
        return (
          <Link key={tbl.id} href={`/live/${tbl.id}`}>
            <Card className="hover:border-border-strong transition-colors">
              <CardContent className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-display text-lg font-semibold">
                    {tbl.label}
                  </div>
                  {m ? (
                    <StatusPill status={statusMap[m.status]} />
                  ) : (
                    <Badge variant="muted-outline">Idle</Badge>
                  )}
                </div>
                {m ? (
                  <>
                    <div className="text-sm font-medium">
                      {p1?.full_name ?? "—"}{" "}
                      <span className="tabular text-text-muted">
                        {m.frames_p1} – {m.frames_p2}
                      </span>{" "}
                      {p2?.full_name ?? "—"}
                    </div>
                    <Badge variant="muted-outline" shape="pill">
                      {stageLabel(m.stage, m.group_label)} · Bo{m.best_of}
                    </Badge>
                  </>
                ) : (
                  <div className="text-xs text-text-subtle">
                    No match assigned
                  </div>
                )}
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
