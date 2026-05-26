"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ConfirmAction,
  FormField,
  Input,
} from "@dtsports/design-system";
import { Copy, ListChecks, RefreshCw, Trash2 } from "lucide-react";
import {
  deleteTable,
  renameTable,
  rotatePin,
  setPin,
  setYoutubeUrl,
} from "../../../_actions/tables";
import type { TableRow } from "@/lib/snooker/types";

export function TableCard({ table, slug }: { table: TableRow; slug: string }) {
  const [pending, setPending] = useState(false);
  const [youtube, setYoutube] = useState(table.youtube_url ?? "");
  const [pin, setPinValue] = useState(table.pin);
  const [label, setLabel] = useState(table.label);

  async function onRenameTable() {
    const trimmed = label.trim();
    if (!trimmed) {
      toast.error("Label cannot be empty");
      return;
    }
    if (trimmed === table.label) return;
    setPending(true);
    const fd = new FormData();
    fd.set("slug", slug);
    fd.set("table_id", table.id);
    fd.set("label", trimmed);
    try {
      await renameTable(fd);
      toast.success("Renamed");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setPending(false);
    }
  }

  async function onSavePin() {
    if (!/^[0-9]{6}$/.test(pin)) {
      toast.error("PIN must be exactly 6 digits");
      return;
    }
    setPending(true);
    const fd = new FormData();
    fd.set("slug", slug);
    fd.set("table_id", table.id);
    fd.set("pin", pin);
    try {
      await setPin(fd);
      toast.success("PIN updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setPending(false);
    }
  }

  async function onRotate() {
    setPending(true);
    const fd = new FormData();
    fd.set("slug", slug);
    fd.set("table_id", table.id);
    try {
      await rotatePin(fd);
      toast.success("PIN rotated");
      // Reflect the new value optimistically (server has revalidated; the
      // page will re-render with the fresh PIN from the server prop on next
      // navigation — for now, refresh the local input).
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setPending(false);
    }
  }

  async function onSaveYouTube() {
    setPending(true);
    const fd = new FormData();
    fd.set("slug", slug);
    fd.set("table_id", table.id);
    fd.set("youtube_url", youtube);
    try {
      await setYoutubeUrl(fd);
      toast.success("YouTube URL saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setPending(false);
    }
  }

  async function onDelete() {
    setPending(true);
    const fd = new FormData();
    fd.set("slug", slug);
    fd.set("table_id", table.id);
    try {
      await deleteTable(fd);
      toast.success("Table deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <Input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onBlur={onRenameTable}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                (e.target as HTMLInputElement).blur();
              }
            }}
            aria-label="Table label"
            className="font-display text-lg font-semibold h-9"
            disabled={pending}
          />
          <ConfirmAction
            title="Delete this table?"
            consequence="Any matches assigned to this table will be unassigned. Live score and OBS overlay URLs for this table will stop working."
            confirmLabel="Delete table"
            confirmVariant="destructive"
            onConfirm={onDelete}
          >
            <Button variant="ghost" size="icon" aria-label="Delete table" disabled={pending}>
              <Trash2 className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </ConfirmAction>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormField
          label="PIN"
          helper="Six digits. Used by the operator to unlock scoring on this table."
          error={pin && !/^[0-9]{6}$/.test(pin) ? "PIN must be exactly 6 digits" : undefined}
        >
          <div className="flex items-center gap-2">
            <Input
              value={pin}
              onChange={(e) => setPinValue(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              className="font-display tabular text-2xl font-semibold tracking-widest h-12 text-center"
            />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Copy PIN"
              onClick={async () => {
                await navigator.clipboard.writeText(pin);
                toast.success("PIN copied");
              }}
            >
              <Copy className="h-4 w-4" strokeWidth={1.75} />
            </Button>
            <Button
              variant="primary"
              size="default"
              disabled={pending || pin === table.pin || !/^[0-9]{6}$/.test(pin)}
              onClick={onSavePin}
            >
              Save
            </Button>
            <Button
              variant="secondary"
              size="default"
              disabled={pending}
              onClick={onRotate}
              aria-label="Generate random PIN"
            >
              <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} /> Rotate
            </Button>
          </div>
        </FormField>

        <FormField label="YouTube live URL" helper="Pasted to embed the stream on this table's live score page.">
          <div className="flex gap-2">
            <Input
              value={youtube}
              onChange={(e) => setYoutube(e.target.value)}
              placeholder="https://youtu.be/…"
            />
            <Button variant="primary" size="default" disabled={pending} onClick={onSaveYouTube}>
              Save
            </Button>
          </div>
        </FormField>

        <Button asChild variant="accent" size="default" className="w-full">
          <Link href={`/table/${table.id}`} target="_blank">
            <ListChecks className="h-4 w-4" strokeWidth={1.75} />
            Open scoring (operator view)
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
