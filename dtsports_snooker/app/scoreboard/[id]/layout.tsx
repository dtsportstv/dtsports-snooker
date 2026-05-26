export default function ScoreboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // No global chrome — meant to be loaded in OBS browser source over the
  // stream. The outer <html> already has a background; we make body
  // transparent at the page level.
  return <>{children}</>;
}

export const metadata = {
  title: "Scoreboard overlay",
};
