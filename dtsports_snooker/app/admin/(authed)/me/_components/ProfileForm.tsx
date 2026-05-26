"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  Alert,
  Avatar,
  Button,
  FormField,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
} from "@dtsports/design-system";
import { Upload } from "lucide-react";
import { COUNTRIES, flagEmoji } from "@/lib/country";
import type { UserProfile } from "@/lib/snooker/types";
import {
  updateUserEmail,
  updateUserProfile,
  uploadUserAvatar,
} from "../../_actions/me";

interface Props {
  userId: string;
  email: string;
  profile: UserProfile | null;
}

export function ProfileForm({ userId, email: initialEmail, profile }: Props) {
  const [pending, setPending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [emailNotice, setEmailNotice] = useState<string | null>(null);

  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? "");
  const [country, setCountry] = useState(profile?.country ?? "");
  const [email, setEmail] = useState(initialEmail);
  const fileRef = useRef<HTMLInputElement>(null);

  const displayName = profile?.full_name?.trim() || initialEmail || "You";

  async function onUpload(file: File) {
    setUploading(true);
    const fd = new FormData();
    fd.set("file", file);
    try {
      const url = await uploadUserAvatar(fd);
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
    <div className="space-y-6">
      {/* Profile (name / country / phone / avatar) */}
      <form
        action={async (fd) => {
          setPending(true);
          fd.set("avatar_url", avatarUrl);
          try {
            await updateUserProfile(fd);
            toast.success("Profile saved");
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed");
          } finally {
            setPending(false);
          }
        }}
        className="space-y-4"
      >
        <input type="hidden" name="user_id" value={userId} />

        <div className="flex items-center gap-4">
          <Avatar name={displayName} src={avatarUrl || undefined} size="lg" />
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

        <FormField label="Full name">
          <Input
            name="full_name"
            defaultValue={profile?.full_name ?? ""}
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
          label="Phone number"
          helper="Optional. Used by other organizers to reach you about a tournament."
        >
          <Input
            name="phone"
            type="tel"
            defaultValue={profile?.phone ?? ""}
            placeholder="+1 555 555 5555"
          />
        </FormField>

        <div>
          <Button type="submit" variant="primary" disabled={pending}>
            {pending ? "Saving…" : "Save profile"}
          </Button>
        </div>
      </form>

      <Separator />

      {/* Email change */}
      <form
        action={async (fd) => {
          setSavingEmail(true);
          setEmailNotice(null);
          try {
            await updateUserEmail(fd);
            setEmailNotice(
              `We sent a confirmation link to ${fd.get("email")}. Open it from that inbox to finish the change. Until then, sign in with your current email.`
            );
            toast.success("Confirmation email sent");
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Failed");
          } finally {
            setSavingEmail(false);
          }
        }}
        className="space-y-3"
      >
        <div>
          <h2 className="font-display text-md font-semibold">Sign-in email</h2>
          <p className="text-xs text-text-muted">
            Changing your email triggers a confirmation flow — Supabase emails
            the <strong>new</strong> address with a link. Until you click it,
            sign-in stays on your current email.
          </p>
        </div>
        {emailNotice && (
          <Alert variant="success" title="Check your new inbox">
            {emailNotice}
          </Alert>
        )}
        <FormField label="Email">
          <Input
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </FormField>
        <Button
          type="submit"
          variant="secondary"
          disabled={savingEmail || email === initialEmail}
        >
          {savingEmail ? "Sending…" : "Send confirmation"}
        </Button>
      </form>
    </div>
  );
}
