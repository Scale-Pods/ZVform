import type { Metadata } from "next";
import "./globals.css";
import { Shell } from "@/components/layout/shell";
import { ThemeProvider } from "@/components/layout/theme-provider";

export const metadata: Metadata = {
  title: "ZV Steels – Candidate Intake",
  description:
    "High-end multi-step animated candidate intake form system for ZV Steels."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}): JSX.Element {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <Shell>{children}</Shell>
        </ThemeProvider>
      </body>
    </html>
  );
}

