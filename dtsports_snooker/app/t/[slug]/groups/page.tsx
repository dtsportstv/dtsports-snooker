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
import type {
  Player,
  Tournament,
  TournamentPlayer,
} from "@/lib/snooker/types";

export const dynamic = "force-dynamic";

export default async function PublicTournamentGroups({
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

  const [{ data: tpData }, { data: pData }] = await Promise.all([
    sb.from("tournament_players").select("*").eq("tournament_id", t.id),
    sb.from("players").select("*"),
  ]);
  const tps = (tpData ?? []) as TournamentPlayer[];
  const players = (pData ?? []) as Player[];
  const playerById = new Map(players.map((p) => [p.id, p]));

  const groups = new Map<string, Array<{ tp: TournamentPlayer; player: Player }>>();
  for (const tp of tps) {
    if (!tp.group_label) continue;
    const p = playerById.get(tp.player_id);
    if (!p) continue;
    const key = tp.group_label;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push({ tp, player: p });
  }
  const keys = Array.from(groups.keys()).sort();
  for (const k of keys) {
    groups.get(k)!.sort((a, b) => (a.tp.seed ?? 99) - (b.tp.seed ?? 99));
  }

  if (keys.length === 0) {
    return (
      <Card>
        <CardContent>
          <EmptyState
            icon={<Users className="h-6 w-6" strokeWidth={1.5} />}
            title="No groups yet"
            description="Groups appear once the organizer assigns players."
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {keys.map((g) => (
        <Card key={g} className="overflow-hidden">
          <CardHeader className="py-3">
            <CardTitle className="text-sm">
              Group {g}{" "}
              <span className="text-text-muted font-normal">
                · {groups.get(g)!.length}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-border">
              {groups.get(g)!.map(({ tp, player }) => (
                <li key={tp.id}>
                  <Link
                    href={`/players/${player.id}`}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-bg-subtle transition-colors"
                  >
                    {tp.seed && (
                      <span className="text-[10px] tabular text-text-muted w-4 text-center">
                        {tp.seed}
                      </span>
                    )}
                    <Avatar
                      name={player.full_name}
                      src={player.avatar_url ?? undefined}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0 text-sm truncate">
                      {player.full_name}
                    </div>
                    {player.country && (
                      <span aria-hidden className="text-sm">
                        {flagEmoji(player.country)}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
