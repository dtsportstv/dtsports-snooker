"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  FormField,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@dtsports/design-system";
import type { Group, Player, TournamentPlayer } from "@/lib/snooker/types";
import { flagEmoji } from "@/lib/country";
import { assignPlayerToGroup } from "../../../_actions/groups";

interface Candidate {
  tp: TournamentPlayer;
  player: Player;
}

const SEED_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8];

export function AddPlayerToGroupDialog({
  slug,
  group,
  candidates,
  usedSeeds,
  open,
  onOpenChange,
  children,
}: {
  slug: string;
  group: Group;
  candidates: Candidate[];
  usedSeeds: Set<number>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const [pending, setPending] = useState(false);
  const firstFree = SEED_OPTIONS.find((s) => !usedSeeds.has(s)) ?? 1;
  const [playerId, setPlayerId] = useState<string>("");
  const [seed, setSeed] = useState<string>(String(firstFree));

  // Reset selections when the dialog opens.
  useEffect(() => {
    if (open) {
      setPlayerId(candidates[0]?.player.id ?? "");
      setSeed(String(SEED_OPTIONS.find((s) => !usedSeeds.has(s)) ?? 1));
    }
  }, [open, candidates, usedSeeds]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add player to Group {group.label}</DialogTitle>
          <DialogDescription>
            Only players on the tournament roster who aren&rsquo;t already in
            a group are listed.
          </DialogDescription>
        </DialogHeader>
        <form
          action={async (fd) => {
            if (!playerId) {
              toast.error("Pick a player");
              return;
            }
            setPending(true);
            try {
              await assignPlayerToGroup(fd);
              const name = candidates.find((c) => c.player.id === playerId)
                ?.player.full_name;
              toast.success(`${name} added to Group ${group.label}`);
              onOpenChange(false);
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Failed");
            } finally {
              setPending(false);
            }
          }}
        >
          <input type="hidden" name="slug" value={slug} />
          <input type="hidden" name="group_id" value={group.id} />
          <DialogBody className="space-y-3">
          <FormField label="Player" required>
            <Select
              name="player_id"
              value={playerId}
              onValueChange={setPlayerId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pick player" />
              </SelectTrigger>
              <SelectContent>
                {candidates.length === 0 && (
                  <SelectItem value="_none" disabled>
                    No unassigned players left
                  </SelectItem>
                )}
                {candidates.map(({ player }) => (
                  <SelectItem key={player.id} value={player.id}>
                    {player.country && (
                      <span className="mr-2">{flagEmoji(player.country)}</span>
                    )}
                    {player.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Seed">
            <Select name="seed" value={seed} onValueChange={setSeed}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SEED_OPTIONS.map((s) => (
                  <SelectItem
                    key={s}
                    value={String(s)}
                    disabled={usedSeeds.has(s)}
                  >
                    Seed {s}
                    {usedSeeds.has(s) ? " · taken" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          </DialogBody>

          <DialogFooter>
            <Button
              variant="ghost"
              type="button"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={pending || !playerId}
            >
              {pending ? "Adding…" : "Add to group"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
