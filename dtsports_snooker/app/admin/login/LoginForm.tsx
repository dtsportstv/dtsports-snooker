"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  FormField,
  Input,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@dtsports/design-system";
import { getSupabaseBrowser } from "@/lib/supabase/client";

type Mode = "password" | "magic";

export function LoginForm({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const sp = use(searchParams);
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(sp.sent === "1");
  const [error, setError] = useState<string | null>(sp.error ?? null);

  async function onMagic(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      const sb = getSupabaseBrowser();
      const { error } = await sb.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${
            process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin
          }/admin/auth/callback`,
        },
      });
      if (error) throw error;
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
    } finally {
      setPending(false);
    }
  }

  async function onPassword(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      const sb = getSupabaseBrowser();
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
    } finally {
      setPending(false);
    }
  }

  if (sent) {
    return (
      <Alert title="Check your inbox">
        We sent a magic link to {email || "your email"}. Click it to sign in.
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="danger" title="Sign-in failed">
          {error}
        </Alert>
      )}
      <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
        <TabsList className="grid grid-cols-2 w-full">
          <TabsTrigger value="password">Password</TabsTrigger>
          <TabsTrigger value="magic">Magic link</TabsTrigger>
        </TabsList>

        <TabsContent value="password" className="mt-4">
          <form onSubmit={onPassword} className="space-y-4">
            <FormField label="Email" id="email-pw">
              <Input
                type="email"
                required
                autoFocus
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </FormField>
            <FormField label="Password" id="password">
              <Input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </FormField>
            <Button
              type="submit"
              disabled={pending || !email || !password}
              variant="primary"
              className="w-full"
            >
              {pending ? "Signing in…" : "Sign in"}
            </Button>
            <p className="text-xs text-text-muted">
              Create an admin user in the Supabase dashboard:{" "}
              <strong>Authentication → Users → Add user</strong>, with{" "}
              <em>Auto Confirm User</em> checked.
            </p>
          </form>
        </TabsContent>

        <TabsContent value="magic" className="mt-4">
          <form onSubmit={onMagic} className="space-y-4">
            <FormField label="Email" id="email-magic">
              <Input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </FormField>
            <Button
              type="submit"
              disabled={pending || !email}
              variant="primary"
              className="w-full"
            >
              {pending ? "Sending…" : "Email me a magic link"}
            </Button>
            <p className="text-xs text-text-muted">
              Subject to Supabase&rsquo;s email rate limit (2/hour on the
              default sender). Configure custom SMTP for production.
            </p>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
