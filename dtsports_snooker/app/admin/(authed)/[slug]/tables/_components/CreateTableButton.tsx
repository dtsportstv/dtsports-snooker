"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@dtsports/design-system";
import { Plus } from "lucide-react";
import { createTable } from "../../../_actions/tables";

export function CreateTableButton({ slug }: { slug: string }) {
  const [pending, setPending] = useState(false);
  return (
    <Button
      variant="accent"
      size="sm"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        const fd = new FormData();
        fd.set("slug", slug);
        fd.set("label", `Table ${Math.floor(Date.now() / 1000) % 1000}`);
        try {
          await createTable(fd);
          toast.success("Table added");
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Failed");
        } finally {
          setPending(false);
        }
      }}
    >
      <Plus className="h-4 w-4" strokeWidth={1.75} /> Add table
    </Button>
  );
}
