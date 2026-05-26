"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button, ConfirmAction } from "@dtsports/design-system";
import { RefreshCw } from "lucide-react";
import { resetAllMatches } from "../../../_actions/matches";

export function ResetMatchesButton({
  slug,
  hasMatches,
}: {
  slug: string;
  hasMatches: boolean;
}) {
  const [pending, start] = useTransition();

  return (
    <ConfirmAction
      title="Reset all matches?"
      consequence="Every match — group, Last 16, QF, SF, Final — will be deleted along with all frames, events, and live scores. Tournament status is reset to group stage, and round-robin matches are auto-generated for each existing group. Players, groups, tables, and PINs are untouched."
      confirmLabel="Reset & regenerate"
      confirmVariant="destructive"
      onConfirm={() =>
        start(async () => {
          const fd = new FormData();
          fd.set("slug", slug);
          try {
            const created = await resetAllMatches(fd);
            toast.success(
              `All matches reset. ${created} new group matches generated.`
            );
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed");
          }
        })
      }
    >
      <Button variant="secondary" size="sm" disabled={pending || !hasMatches}>
        <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} /> Reset matches
      </Button>
    </ConfirmAction>
  );
}
