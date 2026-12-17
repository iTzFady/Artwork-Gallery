import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

const features = [
  {
    title: "Rooms with simple codes",
    description: "Create a room in one click and share a short code. No messy links or setup.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M7 8h10M7 12h6M7 16h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    title: "One submission per person",
    description: "Each participant uploads one artwork per room, keeping the competition fair and focused.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 16V4m0 0 4 4m-4-4-4 4M5 20h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Ratings and reviews",
    description: "Collect 1–5 star ratings and optional feedback so every submission gets a clear signal.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="m12 3.8 2.95 5.98 6.6.96-4.78 4.66 1.13 6.58L12 18.87 6.1 21.98l1.13-6.58L2.45 10.74l6.6-.96L12 3.8Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Winners, revealed",
    description: "When the owner ends the room, top artworks are ranked automatically on a winners podium.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M8 4h8l1 3h3l-2.5 4.5a5.5 5.5 0 0 1-11 0L4 7h3l1-3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12 14v4m-4 2h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
];

const steps = [
  { number: "01", title: "Create a room", description: "Start a competition and get a shareable room code." },
  { number: "02", title: "Collect submissions", description: "Invite people to join and upload their artwork." },
  { number: "03", title: "Rate and decide", description: "Everyone votes, then the winners are revealed." },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[var(--bg)]">
      <header className="border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] backdrop-blur-md sticky top-0 z-40">
        <div className="container-shell flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-bold tracking-tight">
              AG
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.01em]">Artwork Gallery</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link href="/login" className="btn-ghost hidden sm:inline-flex">Sign in</Link>
            <Link href="/register" className="btn-primary !min-h-10 !px-4 !text-sm">Get started</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container-shell py-16 sm:py-24 lg:py-28">
        <div className="max-w-4xl">
          <p className="text-sm font-medium tracking-[0.14em] uppercase text-[var(--text-muted)] mb-5">
            Art competitions, made simple
          </p>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-[-0.04em] leading-[0.98] text-[var(--text)]">
            Run a room.
            <br />
            Share the work.
            <br />
            <span className="text-[var(--text-muted)]">Pick a winner.</span>
          </h1>
          <p className="mt-7 text-base sm:text-lg leading-8 text-[var(--text-muted)] max-w-2xl">
            Artwork Gallery is a simple space for creative groups to collect submissions, leave ratings, and celebrate the best work — all in one room.
          </p>
          <div className="mt-9 flex flex-col sm:flex-row gap-3">
            <Link href="/register" className="btn-primary">Create an account</Link>
            <Link href="/login" className="btn-secondary">Sign in</Link>
          </div>
        </div>
      </section>

      {/* Preview strip */}
      <section className="container-shell pb-16 sm:pb-20">
        <div className="surface-card rounded-2xl p-4 sm:p-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
              <p className="text-xs font-medium tracking-[0.1em] uppercase text-[var(--text-muted)] mb-3">Room code</p>
              <p className="font-mono text-2xl tracking-[0.08em] text-[var(--text)]">A7K2M9QZ</p>
              <p className="mt-3 text-sm text-[var(--text-muted)]">Share a simple code so your group can join instantly.</p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
              <p className="text-xs font-medium tracking-[0.1em] uppercase text-[var(--text-muted)] mb-3">Submissions</p>
              <div className="flex items-end gap-2">
                <p className="text-3xl font-semibold tracking-[-0.02em]">12</p>
                <p className="pb-1 text-sm text-[var(--text-muted)]">artworks</p>
              </div>
              <p className="mt-3 text-sm text-[var(--text-muted)]">Everyone gets one upload per room — fair and tidy.</p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
              <p className="text-xs font-medium tracking-[0.1em] uppercase text-[var(--text-muted)] mb-3">Results</p>
              <div className="flex items-center gap-2 mt-1">
                {[1,2,3,4,5].map((i) => (
                  <svg key={i} width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-[var(--text)]" aria-hidden="true">
                    <path d="m12 3.8 2.95 5.98 6.6.96-4.78 4.66 1.13 6.58L12 18.87 6.1 21.98l1.13-6.58L2.45 10.74l6.6-.96L12 3.8Z" />
                  </svg>
                ))}
              </div>
              <p className="mt-4 text-sm text-[var(--text-muted)]">Ratings and reviews make the winner clear.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-[var(--border)] bg-[var(--bg-muted)]">
        <div className="container-shell py-16 sm:py-20">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-medium tracking-[0.14em] uppercase text-[var(--text-muted)] mb-4">Features</p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em]">Everything a small art room needs.</h2>
            <p className="mt-4 text-base leading-7 text-[var(--text-muted)]">
              Built for quick, friendly competitions — from classroom challenges to team creative jams.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {features.map((feature) => (
              <div key={feature.title} className="surface-card rounded-2xl p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] mb-4">
                  {feature.icon}
                </span>
                <h3 className="text-lg font-semibold tracking-[-0.01em]">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container-shell py-16 sm:py-20">
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-medium tracking-[0.14em] uppercase text-[var(--text-muted)] mb-4">How it works</p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em]">Three steps to a winner.</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number} className="border-t border-[var(--border)] pt-5">
              <p className="font-mono text-sm text-[var(--text-muted)] mb-4">{step.number}</p>
              <h3 className="text-xl font-semibold tracking-[-0.01em]">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-shell pb-16 sm:pb-24">
        <div className="surface-card rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium tracking-[0.14em] uppercase text-[var(--text-muted)] mb-4">Ready to start?</p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em]">Create your first room.</h2>
            <p className="mt-4 text-base leading-7 text-[var(--text-muted)]">
              Sign up, share a code, and let the gallery fill up.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link href="/register" className="btn-primary">Get started</Link>
            <Link href="/login" className="btn-secondary">I have an account</Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--border)]">
        <div className="container-shell py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[11px] font-bold">AG</span>
            <span>Artwork Gallery</span>
          </div>
          <p>Built for creative communities.</p>
        </div>
      </footer>
    </main>
  );
}
