"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button, ConfirmAction } from "@dtsports/design-system";
import { Trash2 } from "lucide-react";
import { removePlayer } from "../../../_actions/players";
import type { Player, TournamentPlayer } from "@/lib/snooker/types";

export function PlayerRowActions({
  slug,
  tp,
  player,
}: {
  slug: string;
  tp: TournamentPlayer;
  player: Player;
}) {
  const [pending, start] = useTransition();
  return (
    <ConfirmAction
      title="Remove from tournament?"
      consequence={`${player.full_name} will be removed from this tournament's roster. Their global profile and match history elsewhere are kept.`}
      confirmLabel="Remove"
      confirmVariant="destructive"
      onConfirm={() =>
        start(async () => {
          const fd = new FormData();
          fd.set("slug", slug);
          fd.set("tp_id", tp.id);
          try {
            await removePlayer(fd);
            toast.success(`${player.full_name} removed`);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed");
          }
        })
      }
    >
      <Button
        variant="ghost"
        size="icon"
        aria-label="Remove from tournament"
        disabled={pending}
      >
        <Trash2 className="h-4 w-4" strokeWidth={1.75} />
      </Button>
    </ConfirmAction>
  );
}
