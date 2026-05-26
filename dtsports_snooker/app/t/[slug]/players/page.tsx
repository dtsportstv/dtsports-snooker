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
import { flagEmoji, getCountry } from "@/lib/country";
import { computePlayerRecord, winRatePct } from "@/lib/snooker/player-stats";
import type {
  Match,
  Player,
  Tournament,
  TournamentPlayer,
} from "@/lib/snooker/types";

export const dynamic = "force-dynamic";

export default async function PublicTournamentPlayers({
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
    <Card>
      <CardHeader>
        <CardTitle>{rows.length} players</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {rows.length === 0 ? (
          <EmptyState
            icon={<Users className="h-6 w-6" strokeWidth={1.5} />}
            title="No players yet"
            description="Players appear once an organizer adds them."
          />
        ) : (
          <ul className="divide-y divide-border">
            {rows.map(({ tp, player }) => {
              const country = getCountry(player.country);
              const rec = computePlayerRecord(player.id, matches);
              const wr = winRatePct(rec);
              return (
                <li key={tp.id}>
                  <Link
                    href={`/players/${player.id}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-bg-subtle transition-colors"
                  >
                    <Avatar
                      name={player.full_name}
                      src={player.avatar_url ?? undefined}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">
                        {player.full_name}
                      </div>
                      <div className="text-xs text-text-muted flex items-center gap-2">
                        {player.country && (
                          <>
                            <span aria-hidden>{flagEmoji(player.country)}</span>
                            <span>{country?.name ?? player.country}</span>
                            <span>·</span>
                          </>
                        )}
                        {tp.group_label && (
                          <>
                            <span>Group {tp.group_label}</span>
                            <span>·</span>
                          </>
                        )}
                        {tp.seed && (
                          <>
                            <span>Seed {tp.seed}</span>
                            <span>·</span>
                          </>
                        )}
                        <span className="tabular">
                          {rec.completed} in tournament
                        </span>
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
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
