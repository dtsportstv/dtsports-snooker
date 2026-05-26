"use client";

import { useMemo, useState } from "react";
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
import { Plus } from "lucide-react";
import { createGroup } from "../../../_actions/groups";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export function CreateGroupButton({
  slug,
  existingLabels,
}: {
  slug: string;
  existingLabels: string[];
}) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const used = useMemo(() => new Set(existingLabels), [existingLabels]);
  const firstAvailable = LETTERS.find((L) => !used.has(L)) ?? "A";
  const [label, setLabel] = useState(firstAvailable);

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setLabel(LETTERS.find((L) => !used.has(L)) ?? "A");
      }}
    >
      <DialogTrigger asChild>
        <Button variant="accent" size="sm">
          <Plus className="h-4 w-4" strokeWidth={1.75} /> Create group
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a group</DialogTitle>
          <DialogDescription>
            Pick a letter. You&rsquo;ll be able to assign tournament players to
            this group once it&rsquo;s created.
          </DialogDescription>
        </DialogHeader>
        <form
          action={async (fd) => {
            setPending(true);
            try {
              await createGroup(fd);
              toast.success(`Group ${label} created`);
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
          <FormField label="Group letter" required>
            <Select name="label" value={label} onValueChange={setLabel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LETTERS.map((L) => (
                  <SelectItem key={L} value={L} disabled={used.has(L)}>
                    Group {L} {used.has(L) ? "· already exists" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          </DialogBody>
          <DialogFooter>
            <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={pending}>
              {pending ? "Creating…" : `Create Group ${label}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
