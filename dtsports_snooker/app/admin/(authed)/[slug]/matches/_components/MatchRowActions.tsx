"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Button,
  ConfirmAction,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@dtsports/design-system";
import { Eye, Play, Trash2 } from "lucide-react";
import type { Match, TableRow as TableRowT } from "@/lib/snooker/types";
import {
  assignMatchToTable,
  deleteMatch,
  startMatch,
} from "../../../_actions/matches";

export function MatchRowActions({
  match,
  tables,
  slug,
}: {
  match: Match;
  tables: TableRowT[];
  slug: string;
}) {
  const [pending, start] = useTransition();
  const [selected, setSelected] = useState<string>(match.table_id ?? "none");
  const isFinal = match.status === "completed" || match.status === "forfeit";

  async function onAssign(next: string) {
    setSelected(next);
    start(async () => {
      const fd = new FormData();
      fd.set("slug", slug);
      fd.set("match_id", match.id);
      fd.set("table_id", next);
      try {
        await assignMatchToTable(fd);
        toast.success(
          next === "none" ? "Unassigned" : `Assigned to ${tables.find((t) => t.id === next)?.label}`
        );
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed");
      }
    });
  }

  async function onStart() {
    start(async () => {
      const fd = new FormData();
      fd.set("slug", slug);
      fd.set("match_id", match.id);
      try {
        await startMatch(fd);
        toast.success("Match started");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed");
      }
    });
  }

  return (
    <div className="flex items-center gap-2 justify-end">
      {isFinal ? (
        <span className="text-xs text-text-muted px-2">
          {tables.find((t) => t.id === match.table_id)?.label ?? "—"}
        </span>
      ) : (
        <Select value={selected} onValueChange={onAssign} disabled={pending}>
          <SelectTrigger className="w-32 h-8">
            <SelectValue placeholder="Assign" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Unassigned</SelectItem>
            {tables.map((t) => (
              <SelectItem key={t.id} value={t.id}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {match.status === "pending" && (
        <Button
          variant="primary"
          size="sm"
          disabled={pending || !match.table_id}
          onClick={onStart}
        >
          <Play className="h-3.5 w-3.5" strokeWidth={1.75} /> Start
        </Button>
      )}
      {match.status === "live" && (
        <Button asChild variant="accent" size="sm">
          <Link href={`/live/${match.table_id ?? ""}`} target="_blank">
            Live
          </Link>
        </Button>
      )}
      {match.status === "completed" && (
        <Button asChild variant="primary" size="sm">
          <Link href={`/matches/${match.id}`} target="_blank">
            <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
            View feed
          </Link>
        </Button>
      )}
      <ConfirmAction
        title="Delete this match?"
        consequence="The match, its frames, and every recorded pot/foul will be permanently removed."
        confirmLabel="Delete match"
        confirmVariant="destructive"
        onConfirm={async () => {
          const fd = new FormData();
          fd.set("slug", slug);
          fd.set("match_id", match.id);
          try {
            await deleteMatch(fd);
            toast.success("Match deleted");
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed");
          }
        }}
      >
        <Button variant="ghost" size="icon" aria-label="Delete match" disabled={pending}>
          <Trash2 className="h-4 w-4" strokeWidth={1.75} />
        </Button>
      </ConfirmAction>
    </div>
  );
}
