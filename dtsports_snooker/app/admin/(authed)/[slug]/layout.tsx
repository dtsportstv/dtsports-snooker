import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Container,
} from "@dtsports/design-system";
import { ExternalLink } from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { Tournament } from "@/lib/snooker/types";
import { TournamentTabs } from "./_components/TournamentTabs";

export default async function TournamentLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sb = getSupabaseAdmin();
  const { data } = await sb
    .from("tournaments")
    .select("*")
    .eq("slug", slug)
    .single();
  const t = data as Tournament | null;
  if (!t) notFound();

  return (
    <Container className="py-6">
      <Breadcrumb className="mb-3">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/admin">Tournaments</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{t.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="font-display text-2xl font-semibold">{t.name}</h1>
          <p className="text-sm text-text-muted">
            {t.venue ? t.venue : "No venue set"} ·{" "}
            {t.start_date
              ? `${new Date(t.start_date).toLocaleDateString()}${
                  t.end_date ? ` – ${new Date(t.end_date).toLocaleDateString()}` : ""
                }`
              : "No dates"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="muted-outline" shape="pill">
            {t.status.replace("_", " ")}
          </Badge>
          <Button asChild variant="secondary" size="sm">
            <Link href={`/t/${t.slug}`} target="_blank">
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
              Public page
            </Link>
          </Button>
        </div>
      </div>

      <TournamentTabs slug={t.slug} />

      <div className="mt-6">{children}</div>
    </Container>
  );
}
