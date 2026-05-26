"use client";

import { useState } from "react";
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
} from "@dtsports/design-system";
import { Plus } from "lucide-react";
import { createTournament } from "../_actions/tournaments";

export function NewTournamentDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="accent" size="sm">
          <Plus className="h-4 w-4" strokeWidth={1.75} />
          New tournament
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New tournament</DialogTitle>
          <DialogDescription>
            You can edit format, players, and tables once it&rsquo;s created.
          </DialogDescription>
        </DialogHeader>
        <form
          action={async (fd) => {
            await createTournament(fd);
            setOpen(false);
          }}
        >
          <DialogBody className="space-y-4">
            <FormField label="Name" required>
              <Input name="name" required placeholder="Colorado Snooker Open 2026" />
            </FormField>
            <FormField label="Venue">
              <Input name="venue" placeholder="Hampton Inn & Suites — Boulder-North" />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Start date">
                <Input type="date" name="start_date" />
              </FormField>
              <FormField label="End date">
                <Input type="date" name="end_date" />
              </FormField>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="secondary" type="button" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Create
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
