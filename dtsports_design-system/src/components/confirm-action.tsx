"use client";

import * as React from "react";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import { Button, type ButtonProps } from "./button";

/**
 * ConfirmAction — codifies design.md §3.11 Confirmation discipline.
 *
 * Use ONLY for destructive or financially irreversible actions. The body
 * is required to be concrete ("8 players will be refunded $14 each"),
 * never abstract ("Are you sure?").
 *
 * Wrap your trigger button (works with asChild).
 *
 * Example:
 *   <ConfirmAction
 *     title="Cancel this game?"
 *     description="This action is logged and cannot be undone."
 *     consequence="8 players will be refunded $14.00 each as credit and emailed."
 *     confirmLabel="Cancel + refund all"
 *     confirmVariant="destructive"
 *     onConfirm={async () => await cancelGame(id)}
 *   >
 *     <Button variant="destructive">Cancel game…</Button>
 *   </ConfirmAction>
 */
export interface ConfirmActionProps {
  title: string;
  description?: string;
  /** REQUIRED concrete consequence text — never abstract. */
  consequence: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  confirmVariant?: ButtonProps["variant"];
  onConfirm: () => void | Promise<void>;
  children: React.ReactNode;
}

export function ConfirmAction({
  title,
  description,
  consequence,
  confirmLabel,
  cancelLabel = "Cancel",
  confirmVariant = "destructive",
  onConfirm,
  children,
}: ConfirmActionProps) {
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      setOpen(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      {/*
        When no description prop is provided, explicitly opt out of
        Radix's aria-describedby auto-wiring (passing `undefined`
        disables the dev warning). The consequence text in the body
        already explains the action; Radix only auto-wires DialogDescription.
        When `description` IS provided, omit the prop so Radix can wire it.
      */}
      <DialogContent {...(description ? {} : { "aria-describedby": undefined })}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <DialogBody>
          <p className="text-sm text-foreground">{consequence}</p>
        </DialogBody>
        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => setOpen(false)}
            disabled={busy}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={confirmVariant}
            onClick={handleConfirm}
            disabled={busy}
          >
            {busy ? "Working…" : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
