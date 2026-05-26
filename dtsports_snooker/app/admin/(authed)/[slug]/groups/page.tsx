import { notFound } from "next/navigation";
import {
  Card,
  CardContent,
  EmptyState,
} from "@dtsports/design-system";
import { Users } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type {
  Group,
  Player,
  Tournament,
  TournamentPlayer,
} from "@/lib/snooker/types";
import { CreateGroupButton } from "./_components/CreateGroupButton";
import { GroupCard } from "./_components/GroupCard";

export default async function GroupsPage({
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

  const [
    { data: groupsData },
    { data: tpData },
    { data: playersData },
  ] = await Promise.all([
    sb
      .from("groups")
      .select("*")
      .eq("tournament_id", t.id)
      .order("label"),
    sb.from("tournament_players").select("*").eq("tournament_id", t.id),
    sb.from("players").select("*"),
  ]);

  const groups = (groupsData ?? []) as Group[];
  const tps = (tpData ?? []) as TournamentPlayer[];
  const allPlayers = (playersData ?? []) as Player[];
  const playerById = new Map(allPlayers.map((p) => [p.id, p]));

  // Tournament-only roster (players on this tournament's roster).
  const tournamentPlayers = tps
    .map((tp) => ({
      tp,
      player: playerById.get(tp.player_id) ?? null,
    }))
    .filter((r): r is { tp: TournamentPlayer; player: Player } => !!r.player);

  // Players not assigned to any group yet — these are eligible for assignment.
  const unassigned = tournamentPlayers.filter(
    (r) => !r.tp.group_label
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="text-sm text-text-muted">
          {groups.length} group{groups.length === 1 ? "" : "s"} ·{" "}
          {tournamentPlayers.length - unassigned.length} of{" "}
          {tournamentPlayers.length} players assigned
        </div>
        <CreateGroupButton slug={slug} existingLabels={groups.map((g) => g.label)} />
      </div>

      {groups.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<Users className="h-6 w-6" strokeWidth={1.5} />}
              title="No groups yet"
              description="Click Create group to add Group A — then assign tournament players to it."
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((g) => {
            const members = tournamentPlayers
              .filter((r) => r.tp.group_label === g.label)
              .sort((a, b) => (a.tp.seed ?? 99) - (b.tp.seed ?? 99));
            return (
              <GroupCard
                key={g.id}
                slug={slug}
                group={g}
                members={members}
                unassignedPlayers={unassigned}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
