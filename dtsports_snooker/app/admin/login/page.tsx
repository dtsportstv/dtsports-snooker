import { Card, CardContent, CardDescription, CardHeader, CardTitle, Container } from "@dtsports/design-system";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Admin sign in — DT Sports Snooker" };

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  return (
    <Container className="py-16 max-w-md">
      <Card>
        <CardHeader>
          <CardTitle>Admin sign in</CardTitle>
          <CardDescription>
            We&rsquo;ll email a magic link. Only allowlisted addresses can
            sign in (set via the <code className="font-mono">ADMIN_EMAILS</code> env
            var).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm searchParams={searchParams} />
        </CardContent>
      </Card>
    </Container>
  );
}
