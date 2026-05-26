import {
  Alert,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Container,
} from "@dtsports/design-system";
import { getSupabaseServer } from "@/lib/supabase/server";
import type { UserProfile } from "@/lib/snooker/types";
import { ProfileForm } from "./_components/ProfileForm";

export const dynamic = "force-dynamic";

export default async function UserProfilePage() {
  const sb = await getSupabaseServer();
  const { data: userData } = await sb.auth.getUser();
  const user = userData.user;
  if (!user) {
    // Layout would have already redirected, but be defensive.
    return null;
  }

  const { data } = await sb
    .from("user_profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  const profile = (data ?? null) as UserProfile | null;

  return (
    <Container className="py-6 max-w-2xl">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold">Your account</h1>
        <p className="text-sm text-text-muted mt-1">
          Manage your name, photo, country, contact details, and sign-in email.
          This profile is for organizer / admin use — it isn&rsquo;t connected to
          any player record on the platform.
        </p>
      </div>

      <Alert title="Heads up" className="mb-6">
        Profile changes here are kept separate from <strong>players</strong>.
        Updating your name or photo here does <em>not</em> change a player
        profile.
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            Photo, name, country, and contact info.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm
            userId={user.id}
            email={user.email ?? ""}
            profile={profile}
          />
        </CardContent>
      </Card>
    </Container>
  );
}
