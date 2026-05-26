import Link from "next/link";
import {
  Avatar,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  EmptyState,
  Input,
} from "@dtsports/design-system";
import { Users } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { flagEmoji } from "@/lib/country";
import { computePlayerRecord, winRatePct } from "@/lib/snooker/player-stats";
import type { Match, Player } from "@/lib/snooker/types";

export const dynamic = "force-dynamic";

export default async function PlayersListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const sb = getSupabaseAdmin();
  const query = sb.from("players").select("*").order("full_name");
  const { data: pData } = q
    ? await query.ilike("full_name", `%${q}%`)
    : await query;
  const players = (pData ?? []) as Player[];

  const { data: mData } = await sb.from("matches").select("*");
  const matches = (mData ?? []) as Match[];

  return (
    <main className="min-h-screen bg-background">
      <Container className="py-6 md:py-10 max-w-4xl">
        <div className="flex items-end justify-between gap-3 flex-wrap mb-6">
          <div>
            <h1 className="font-display text-3xl font-semibold">
              Player pool
            </h1>
            <p className="text-sm text-text-muted mt-1">
              Everyone who has ever played a match on DT Sports Snooker.
            </p>
          </div>
          <form className="w-full sm:w-auto">
            <Input
              type="search"
              name="q"
              placeholder="Search players…"
              defaultValue={q ?? ""}
              className="w-full sm:w-72"
            />
          </form>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{players.length} players</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {players.length === 0 ? (
              <EmptyState
                icon={<Users className="h-6 w-6" strokeWidth={1.5} />}
                title="No players yet"
                description={
                  q
                    ? `No matches for "${q}".`
                    : "Players appear here once they're added to a tournament."
                }
              />
            ) : (
              <ul className="divide-y divide-border">
                {players.map((p) => {
                  const rec = computePlayerRecord(p.id, matches);
                  const wr = winRatePct(rec);
                  return (
                    <li key={p.id}>
                      <Link
                        href={`/players/${p.id}`}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-bg-subtle transition-colors"
                      >
                        <Avatar name={p.full_name} src={p.avatar_url ?? undefined} />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">
                            {p.full_name}
                          </div>
                          <div className="text-xs text-text-muted flex items-center gap-2">
                            {p.country && (
                              <>
                                <span className="inline-flex items-center gap-1">
                                  <span aria-hidden>{flagEmoji(p.country)}</span>
                                  <span className="tabular">{p.country.toUpperCase()}</span>
                                </span>
                                <span>·</span>
                              </>
                            )}
                            <span className="tabular">
                              {rec.completed} matches
                            </span>
                            {rec.completed > 0 && (
                              <>
                                <span>·</span>
                                <span className="tabular">
                                  {rec.wins}W {rec.losses}L · {wr}%
                                </span>
                              </>
                            )}
                            {rec.highBreak > 0 && (
                              <>
                                <span>·</span>
                                <span className="tabular">HB {rec.highBreak}</span>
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
      </Container>
    </main>
  );
}
