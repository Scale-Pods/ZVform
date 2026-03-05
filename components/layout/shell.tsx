import { ModeToggle } from "./mode-toggle";
import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";

interface ShellProps {
  children: ReactNode;
}

export function Shell({ children }: ShellProps): JSX.Element {
  return (
    <div className="flex min-h-screen flex-col bg-background transition-colors duration-300">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="container flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-4">
            <div className="logo-container relative h-12 w-12 overflow-hidden rounded-xl border bg-white shadow-sm transition-all duration-300 hover:shadow-md">
              <Image
                src="https://zvsteels.com/assets/img/zv_logo.png"
                alt="ZV Steels"
                fill
                sizes="48px"
                className="object-contain p-1.5"
                priority
              />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-[0.7rem] uppercase tracking-[0.25em] text-muted-foreground font-semibold">
                Industrial Talent Intake
              </span>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <nav className="hidden items-center gap-2 text-[0.7rem] uppercase tracking-[0.2em] text-muted-foreground sm:flex">
              <span className="h-1 w-1 rounded-full bg-primary" />
              <span>Multi-step Intake System</span>
            </nav>
            <ModeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 relative">
        <div className="container py-8 sm:py-12">{children}</div>
      </main>

      <footer className="border-t bg-muted/30 py-6">
        <div className="container flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-[0.7rem] tracking-[0.1em] text-muted-foreground uppercase font-medium">
          <span>© {new Date().getFullYear()} ZV Steels Manufacturing</span>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline">Precision Engineering</span>
            <span className="hidden sm:inline">|</span>
            <span>Privacy Policy</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

