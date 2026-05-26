"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  Avatar,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ConfirmAction,
  EmptyState,
} from "@dtsports/design-system";
import { Trash2, UserMinus, UserPlus } from "lucide-react";
import type { Group, Player, TournamentPlayer } from "@/lib/snooker/types";
import { flagEmoji } from "@/lib/country";
import {
  deleteGroup,
  unassignPlayerFromGroup,
} from "../../../_actions/groups";
import { AddPlayerToGroupDialog } from "./AddPlayerToGroupDialog";

interface Member {
  tp: TournamentPlayer;
  player: Player;
}

export function GroupCard({
  slug,
  group,
  members,
  unassignedPlayers,
}: {
  slug: string;
  group: Group;
  members: Member[];
  unassignedPlayers: Member[];
}) {
  const [pending, start] = useTransition();
  const [addOpen, setAddOpen] = useState(false);

  const usedSeeds = new Set(
    members
      .map((m) => m.tp.seed)
      .filter((s): s is number => typeof s === "number")
  );

  async function onUnassign(tpId: string, name: string) {
    start(async () => {
      const fd = new FormData();
      fd.set("slug", slug);
      fd.set("tp_id", tpId);
      try {
        await unassignPlayerFromGroup(fd);
        toast.success(`${name} removed from Group ${group.label}`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed");
      }
    });
  }

  async function onDelete() {
    start(async () => {
      const fd = new FormData();
      fd.set("slug", slug);
      fd.set("group_id", group.id);
      try {
        await deleteGroup(fd);
        toast.success(`Group ${group.label} deleted`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed");
      }
    });
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>
            Group {group.label}{" "}
            <span className="text-text-muted font-normal">
              · {members.length}
            </span>
          </CardTitle>
          <ConfirmAction
            title={`Delete Group ${group.label}?`}
            consequence={`All ${members.length} player${
              members.length === 1 ? "" : "s"
            } currently in Group ${group.label} will be unassigned (they stay on the tournament roster). Group ${group.label} itself will be removed.`}
            confirmLabel="Delete group"
            confirmVariant="destructive"
            onConfirm={onDelete}
          >
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Delete Group ${group.label}`}
              disabled={pending}
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </ConfirmAction>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {members.length === 0 ? (
          <div className="px-3 pb-3">
            <EmptyState
              title="No players yet"
              description="Add a player from the tournament roster."
            />
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {members.map(({ tp, player }) => (
              <li
                key={tp.id}
                className="flex items-center gap-2 px-3 py-2 hover:bg-bg-subtle transition-colors"
              >
                <span className="text-[10px] tabular text-text-muted w-5 text-center font-medium">
                  {tp.seed ?? "—"}
                </span>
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
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${player.full_name} from Group ${group.label}`}
                  disabled={pending}
                  onClick={() => onUnassign(tp.id, player.full_name)}
                >
                  <UserMinus className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Button>
              </li>
            ))}
          </ul>
        )}
        <div className="px-3 py-3 border-t border-border bg-bg-subtle/30">
          <AddPlayerToGroupDialog
            slug={slug}
            group={group}
            open={addOpen}
            onOpenChange={setAddOpen}
            candidates={unassignedPlayers}
            usedSeeds={usedSeeds}
          >
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              disabled={pending || unassignedPlayers.length === 0}
            >
              <UserPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
              {unassignedPlayers.length === 0
                ? "All players assigned"
                : "Add player to group"}
            </Button>
          </AddPlayerToGroupDialog>
        </div>
      </CardContent>
    </Card>
  );
}
