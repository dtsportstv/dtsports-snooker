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
import { NewPlayerButton } from "./_components/NewPlayerButton";

export const dynamic = "force-dynamic";

export default async function AdminPlayerPool({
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
    <Container className="py-6 max-w-5xl">
      <div className="flex items-end justify-between gap-3 flex-wrap mb-6">
        <div>
          <h1 className="font-display text-2xl font-semibold">Player pool</h1>
          <p className="text-sm text-text-muted mt-1">
            Every player on the platform. Click a row to view & edit.
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <form className="flex-1 sm:flex-none">
            <Input
              type="search"
              name="q"
              placeholder="Search players…"
              defaultValue={q ?? ""}
              className="w-full sm:w-72"
            />
          </form>
          <NewPlayerButton />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{players.length} players</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {players.length === 0 ? (
            <EmptyState
              icon={<Users className="h-6 w-6" strokeWidth={1.5} />}
              title={q ? `No matches for "${q}"` : "No players yet"}
              description="Use the New player button to add one, or add through a tournament's Players tab."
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
                      target="_blank"
                      className="flex items-center gap-3 px-4 py-3 hover:bg-bg-subtle transition-colors"
                    >
                      <Avatar name={p.full_name} src={p.avatar_url ?? undefined} />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{p.full_name}</div>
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
  );
}
