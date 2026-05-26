"use client";

import { useState } from "react";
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
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@dtsports/design-system";
import { Plus } from "lucide-react";
import type { Player, Stage, Tournament } from "@/lib/snooker/types";
import { addMatch } from "../../../_actions/matches";

interface Props {
  slug: string;
  tournament: Tournament;
  players: Player[];
  groupLabels: string[];
}

const STAGES: Array<{ value: Stage; label: string }> = [
  { value: "group", label: "Group" },
  { value: "l16", label: "Last 16" },
  { value: "qf", label: "Quarterfinal" },
  { value: "sf", label: "Semifinal" },
  { value: "final", label: "Final" },
];

export function AddMatchDialog({ slug, tournament, players, groupLabels }: Props) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [stage, setStage] = useState<Stage>("group");
  const [groupLabel, setGroupLabel] = useState<string>(groupLabels[0] ?? "");
  const [p1, setP1] = useState<string>("");
  const [p2, setP2] = useState<string>("");

  const defaultBestOf =
    stage === "group" ? tournament.group_best_of
    : stage === "l16" ? tournament.l16_best_of
    : stage === "qf" ? tournament.qf_best_of
    : stage === "sf" ? tournament.sf_best_of
    : tournament.final_best_of;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="accent" size="sm">
          <Plus className="h-4 w-4" strokeWidth={1.75} /> Add match
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add match</DialogTitle>
          <DialogDescription>
            Manually add a fixture. For round-robin auto-generation, use the
            <em> Generate group matches</em> button on the Bracket tab.
          </DialogDescription>
        </DialogHeader>
        <form
          action={async (fd) => {
            setPending(true);
            try {
              await addMatch(fd);
              toast.success("Match added");
              setP1("");
              setP2("");
              setOpen(false);
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Failed");
            } finally {
              setPending(false);
            }
          }}
        >
          <input type="hidden" name="slug" value={slug} />
          <DialogBody className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Stage">
              <Select name="stage" value={stage} onValueChange={(v) => setStage(v as Stage)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STAGES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Best of">
              <Input
                type="number"
                name="best_of"
                min={1}
                max={19}
                step={2}
                defaultValue={defaultBestOf}
              />
            </FormField>
          </div>

          {stage === "group" && (
            <FormField label="Group label">
              <Input
                name="group_label"
                value={groupLabel}
                onChange={(e) =>
                  setGroupLabel(e.target.value.toUpperCase().slice(0, 1))
                }
                placeholder="A"
                maxLength={1}
                required
              />
            </FormField>
          )}

          <FormField label="Player 1">
            <Select name="player1_id" value={p1} onValueChange={setP1}>
              <SelectTrigger>
                <SelectValue placeholder="Pick player" />
              </SelectTrigger>
              <SelectContent>
                {players.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Player 2">
            <Select name="player2_id" value={p2} onValueChange={setP2}>
              <SelectTrigger>
                <SelectValue placeholder="Pick player" />
              </SelectTrigger>
              <SelectContent>
                {players
                  .filter((p) => p.id !== p1)
                  .map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.full_name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Scheduled at" helper="Optional. Local time.">
            <Input type="datetime-local" name="scheduled_at" />
          </FormField>
          </DialogBody>

          <DialogFooter>
            <Button
              variant="secondary"
              type="button"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              disabled={pending || !p1 || !p2 || p1 === p2}
            >
              {pending ? "Adding…" : "Add match"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
