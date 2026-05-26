"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { createPlayer } from "../../_actions/players";

export function NewPlayerButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [country, setCountry] = useState("");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="accent" size="sm">
          <Plus className="h-4 w-4" strokeWidth={1.75} /> New player
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New player</DialogTitle>
          <DialogDescription>
            Add a player to the global pool. You can assign them to a
            tournament from the tournament&rsquo;s Players tab.
          </DialogDescription>
        </DialogHeader>
        <form
          action={async (fd) => {
            setPending(true);
            try {
              const id = await createPlayer(fd);
              toast.success("Player added");
              setOpen(false);
              router.push(`/players/${id}`);
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Failed");
            } finally {
              setPending(false);
            }
          }}
        >
          <DialogBody className="space-y-3">
          <FormField label="Full name" required>
            <Input name="full_name" required placeholder="Jane Doe" />
          </FormField>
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
          <FormField label="Avatar URL">
            <Input name="avatar_url" type="url" placeholder="https://…/photo.jpg" />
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
