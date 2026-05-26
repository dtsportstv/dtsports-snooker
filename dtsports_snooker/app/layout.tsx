import type { Metadata } from "next";
import { Exo_2 } from "next/font/google";
import { Toaster } from "sonner";
import { ThemeProvider } from "@dtsports/design-system";
import "@dtsports/design-system/styles/globals.css";

const exo2 = Exo_2({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-exo2",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DT Sports Snooker",
  description:
    "Tournament platform for snooker organizers — groups, knockout brackets, live scoring, and OBS overlays.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={exo2.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ThemeProvider>{children}</ThemeProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            classNames: {
              toast:
                "bg-background border border-border-strong text-foreground rounded shadow-md text-sm",
              description: "text-text-muted text-xs",
              actionButton:
                "bg-brand-forest text-brand-forest-foreground text-xs",
            },
          }}
        />
      </body>
    </html>
  );
}
