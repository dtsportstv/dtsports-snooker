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
import { COUNTRIES, flagEmoji } from "@/lib/country";
import { addPlayerToTournament } from "../../../_actions/players";

export function AddPlayerDialog({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [country, setCountry] = useState("");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="accent" size="sm">
          <Plus className="h-4 w-4" strokeWidth={1.75} /> Add player
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add player to tournament</DialogTitle>
          <DialogDescription>
            If the name already exists in the global pool, they&rsquo;ll be
            attached to this tournament. Otherwise, a new player is created.
          </DialogDescription>
        </DialogHeader>
        <form
          action={async (fd) => {
            setPending(true);
            try {
              await addPlayerToTournament(fd);
              toast.success("Player added");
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
          <FormField label="Full name" required>
            <Input name="full_name" required placeholder="Jane Doe" />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Group">
              <Input
                name="group_label"
                maxLength={1}
                placeholder="A"
                className="uppercase"
              />
            </FormField>
            <FormField label="Seed">
              <Input
                type="number"
                name="seed"
                min={1}
                max={32}
                placeholder="1"
              />
            </FormField>
          </div>
          <FormField label="Country">
            <Select
              name="country"
              value={country}
              onValueChange={(v) => setCountry(v === "_none" ? "" : v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pick a country" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="_none">No country</SelectItem>
                {COUNTRIES.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    <span className="mr-2">{flagEmoji(c.code)}</span>
                    {c.name}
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
              {pending ? "Adding…" : "Add player"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
