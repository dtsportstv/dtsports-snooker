"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  Avatar,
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
import { Pencil, Upload } from "lucide-react";
import {
  deletePlayer,
  updatePlayerProfile,
  uploadPlayerAvatar,
} from "@/app/admin/(authed)/_actions/players";
import { COUNTRIES, flagEmoji } from "@/lib/country";
import type { Player } from "@/lib/snooker/types";

export function EditProfileDialog({ player }: { player: Player }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [country, setCountry] = useState(player.country ?? "");
  const [avatarUrl, setAvatarUrl] = useState(player.avatar_url ?? "");
  const fileRef = useRef<HTMLInputElement>(null);

  async function onUpload(file: File) {
    setUploading(true);
    const fd = new FormData();
    fd.set("player_id", player.id);
    fd.set("file", file);
    try {
      const url = await uploadPlayerAvatar(fd);
      setAvatarUrl(url);
      toast.success("Photo uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm">
          <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} /> Edit profile
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit player profile</DialogTitle>
          <DialogDescription>
            Updates the player&rsquo;s global record. Changes appear on every
            tournament they&rsquo;ve entered.
          </DialogDescription>
        </DialogHeader>
        <form
          action={async (fd) => {
            setPending(true);
            // Use the latest avatar URL (in case it was set via the upload action).
            fd.set("avatar_url", avatarUrl);
            try {
              await updatePlayerProfile(fd);
              toast.success("Profile saved");
              setOpen(false);
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Failed");
            } finally {
              setPending(false);
            }
          }}
        >
          <input type="hidden" name="player_id" value={player.id} />
          <DialogBody className="space-y-4">
            {/* Avatar uploader */}
            <div className="flex items-center gap-3">
              <Avatar name={player.full_name} src={avatarUrl || undefined} size="lg" />
              <div className="flex-1 min-w-0 space-y-1">
                <div className="text-xs font-medium uppercase tracking-[0.04em] text-text-muted">
                  Profile photo
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={uploading || pending}
                    onClick={() => fileRef.current?.click()}
                  >
                    <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {uploading ? "Uploading…" : "Upload photo"}
                  </Button>
                  {avatarUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={uploading || pending}
                      onClick={() => setAvatarUrl("")}
                    >
                      Remove
                    </Button>
                  )}
                </div>
                <p className="text-xs text-text-muted">
                  JPEG, PNG, or WebP. Max 5 MB.{" "}
                  <strong>Use a square 500×500 photo</strong> for best results.
                </p>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUpload(f);
                  }}
                />
              </div>
            </div>

            <FormField label="Full name" required>
              <Input
                name="full_name"
                required
                defaultValue={player.full_name}
                placeholder="Jane Doe"
              />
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
            <FormField
              label="Avatar URL"
              helper="Or paste a hosted image URL directly. Saved when you click Save."
            >
              <Input
                name="avatar_url_display"
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://…/photo.jpg"
              />
            </FormField>
          </DialogBody>

          <DialogFooter className="justify-between">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={pending}
              onClick={async () => {
                if (
                  !confirm(
                    `Delete ${player.full_name}? This removes them from every tournament they're in.`
                  )
                ) {
                  return;
                }
                setPending(true);
                const fd = new FormData();
                fd.set("player_id", player.id);
                try {
                  await deletePlayer(fd);
                  toast.success("Player deleted");
                  setOpen(false);
                  window.location.href = "/players";
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : "Failed");
                } finally {
                  setPending(false);
                }
              }}
            >
              Delete player
            </Button>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                type="button"
                disabled={pending}
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={pending}>
                {pending ? "Saving…" : "Save"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
