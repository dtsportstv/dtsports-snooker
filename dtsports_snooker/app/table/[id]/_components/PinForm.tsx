"use client";

import { useState } from "react";
import { Button, FormField, Input } from "@dtsports/design-system";
import { submitPin } from "../_actions/auth";

export function PinForm({ tableId }: { tableId: string }) {
  const [pin, setPin] = useState("");
  return (
    <form action={submitPin} className="space-y-4">
      <input type="hidden" name="table_id" value={tableId} />
      <FormField label="6-digit PIN" helper="Ask the organizer for the PIN printed on the table card.">
        <Input
          name="pin"
          autoFocus
          required
          inputMode="numeric"
          pattern="[0-9]{6}"
          maxLength={6}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
          placeholder="000000"
          className="text-center text-2xl tabular tracking-widest h-14"
        />
      </FormField>
      <Button type="submit" variant="primary" className="w-full" disabled={pin.length !== 6}>
        Unlock scoring
      </Button>
    </form>
  );
}
