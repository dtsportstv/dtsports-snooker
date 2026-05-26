"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button, ConfirmAction } from "@dtsports/design-system";
import { RefreshCw, Swords, Trash2 } from "lucide-react";
import {
  clearKnockout,
  generateGroupMatches,
  generateKnockoutBracket,
} from "../../../_actions/matches";

export function GenerateGroupButton({
  slug,
  group,
  disabled,
}: {
  slug: string;
  group: string;
  disabled?: boolean;
}) {
  const [pending, start] = useTransition();
  return (
    <Button
      size="xs"
      variant="secondary"
      disabled={pending || disabled}
      onClick={() =>
        start(async () => {
          const fd = new FormData();
          fd.set("slug", slug);
          fd.set("group_label", group);
          try {
            await generateGroupMatches(fd);
            toast.success(`Group ${group}: round-robin generated`);
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed");
          }
        })
      }
    >
      <RefreshCw className="h-3 w-3" strokeWidth={1.75} /> Generate matches
    </Button>
  );
}

export function GenerateKnockoutButton({
  slug,
  hasKnockout,
}: {
  slug: string;
  hasKnockout: boolean;
}) {
  const [pending, start] = useTransition();

  return (
    <div className="flex gap-2">
      <Button
        variant="accent"
        size="sm"
        disabled={pending || hasKnockout}
        onClick={() =>
          start(async () => {
            const fd = new FormData();
            fd.set("slug", slug);
            try {
              await generateKnockoutBracket(fd);
              toast.success("Knockout bracket created — Last 16 matches added");
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Failed");
            }
          })
        }
      >
        <Swords className="h-3.5 w-3.5" strokeWidth={1.75} /> Generate Last 16
      </Button>
      {hasKnockout && (
        <ConfirmAction
          title="Clear the knockout bracket?"
          consequence="All Last-16, QF, SF, and Final matches will be deleted along with their frames and events. Group-stage data is untouched. You can regenerate afterwards."
          confirmLabel="Clear knockout"
          confirmVariant="destructive"
          onConfirm={async () => {
            const fd = new FormData();
            fd.set("slug", slug);
            try {
              await clearKnockout(fd);
              toast.success("Knockout cleared");
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Failed");
            }
          }}
        >
          <Button variant="ghost" size="sm" disabled={pending}>
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} /> Clear & regenerate
          </Button>
        </ConfirmAction>
      )}
    </div>
  );
}
