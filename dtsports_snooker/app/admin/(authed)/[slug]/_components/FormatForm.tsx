"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Button,
  FormField,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@dtsports/design-system";
import { updateTournamentFormat } from "../../_actions/tournaments";
import type { Tournament, TournamentStatus } from "@/lib/snooker/types";

const STATUSES: TournamentStatus[] = [
  "setup",
  "group_stage",
  "knockout",
  "completed",
  "archived",
];

const STATUS_LABELS: Record<TournamentStatus, string> = {
  setup: "Setup",
  group_stage: "Group stage",
  knockout: "Knockout",
  completed: "Completed",
  archived: "Archived",
};

const BEST_OF_OPTIONS = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19];

function BestOfSelect({
  name,
  defaultValue,
}: {
  name: string;
  defaultValue: number;
}) {
  const [value, setValue] = useState(String(defaultValue));
  return (
    <Select name={name} value={value} onValueChange={setValue}>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {BEST_OF_OPTIONS.map((n) => (
          <SelectItem key={n} value={String(n)}>
            Best of {n} · first to {Math.floor(n / 2) + 1}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function FormatForm({ tournament }: { tournament: Tournament }) {
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<TournamentStatus>(tournament.status);

  return (
    <form
      action={async (fd) => {
        setPending(true);
        try {
          await updateTournamentFormat(fd);
          toast.success("Format saved");
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Save failed");
        } finally {
          setPending(false);
        }
      }}
      className="space-y-4 max-w-xl"
    >
      <input type="hidden" name="slug" value={tournament.slug} />

      <FormField label="Status" helper="Drives the public site's view of the tournament.">
        <Select
          name="status"
          value={status}
          onValueChange={(v) => setStatus(v as TournamentStatus)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {STATUS_LABELS[s]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        <FormField label="Group stage">
          <BestOfSelect name="group_best_of" defaultValue={tournament.group_best_of} />
        </FormField>
        <FormField label="Last 16">
          <BestOfSelect name="l16_best_of" defaultValue={tournament.l16_best_of} />
        </FormField>
        <FormField label="Quarterfinal">
          <BestOfSelect name="qf_best_of" defaultValue={tournament.qf_best_of} />
        </FormField>
        <FormField label="Semifinal">
          <BestOfSelect name="sf_best_of" defaultValue={tournament.sf_best_of} />
        </FormField>
        <FormField label="Final">
          <BestOfSelect name="final_best_of" defaultValue={tournament.final_best_of} />
        </FormField>
      </div>

      <Button type="submit" disabled={pending} variant="primary">
        {pending ? "Saving…" : "Save format"}
      </Button>
    </form>
  );
}
