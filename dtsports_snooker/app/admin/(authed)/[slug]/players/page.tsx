import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Avatar,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
} from "@dtsports/design-system";
import { Users } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { flagEmoji } from "@/lib/country";
import { computePlayerRecord, winRatePct } from "@/lib/snooker/player-stats";
import type {
  Match,
  Player,
  Tournament,
  TournamentPlayer,
} from "@/lib/snooker/types";
import { AddPlayerDialog } from "./_components/AddPlayerDialog";
import { PlayerRowActions } from "./_components/PlayerRowActions";

export default async function PlayersPage({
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

  const [{ data: tpData }, { data: pData }, { data: mData }] = await Promise.all([
    sb.from("tournament_players").select("*").eq("tournament_id", t.id),
    sb.from("players").select("*"),
    sb.from("matches").select("*").eq("tournament_id", t.id),
  ]);
  const tps = (tpData ?? []) as TournamentPlayer[];
  const allPlayers = (pData ?? []) as Player[];
  const matches = (mData ?? []) as Match[];

  const rows = tps
    .map((tp) => ({
      tp,
      player: allPlayers.find((p) => p.id === tp.player_id) ?? null,
    }))
    .filter((r): r is { tp: TournamentPlayer; player: Player } => !!r.player)
    .sort((a, b) => a.player.full_name.localeCompare(b.player.full_name));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="text-sm text-text-muted">
          {rows.length} player{rows.length === 1 ? "" : "s"} in this tournament
        </div>
        <div className="ml-auto">
          <AddPlayerDialog slug={slug} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tournament roster</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {rows.length === 0 ? (
            <EmptyState
              icon={<Users className="h-6 w-6" strokeWidth={1.5} />}
              title="No players yet"
              description="Use Add player to enter the roster."
            />
          ) : (
            <ul className="divide-y divide-border">
              {rows.map(({ tp, player }) => {
                const rec = computePlayerRecord(player.id, matches);
                const wr = winRatePct(rec);
                return (
                  <li
                    key={tp.id}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-bg-subtle transition-colors"
                  >
                    <Link
                      href={`/players/${player.id}`}
                      target="_blank"
                      className="flex items-center gap-3 flex-1 min-w-0"
                    >
                      <Avatar
                        name={player.full_name}
                        src={player.avatar_url ?? undefined}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">
                          {player.full_name}
                        </div>
                        <div className="text-xs text-text-muted flex items-center gap-2 flex-wrap">
                          {player.country && (
                            <>
                              <span className="inline-flex items-center gap-1">
                                <span aria-hidden>{flagEmoji(player.country)}</span>
                                <span className="tabular">{player.country.toUpperCase()}</span>
                              </span>
                              <span>·</span>
                            </>
                          )}
                          {tp.group_label ? (
                            <span>Group {tp.group_label}</span>
                          ) : (
                            <span className="text-text-subtle">No group</span>
                          )}
                          {tp.seed && (
                            <>
                              <span>·</span>
                              <span>Seed {tp.seed}</span>
                            </>
                          )}
                          {rec.completed > 0 && (
                            <>
                              <span>·</span>
                              <span className="tabular">
                                {rec.wins}W {rec.losses}L · {wr}%
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </Link>
                    <PlayerRowActions slug={slug} tp={tp} player={player} />
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
