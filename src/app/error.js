"use client";

export default function GlobalError({ error, reset }) {
  return (
    <main className="min-h-screen bg-[var(--bg)] px-6 py-16 flex items-center justify-center">
      <div className="max-w-lg w-full text-center">
        <p className="text-sm font-medium tracking-[0.14em] uppercase text-[var(--text-muted)] mb-4">
          Error
        </p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text)]">
          Something went wrong
        </h1>
        <p className="mt-5 text-base leading-7 text-[var(--text-muted)]">
          An unexpected error occurred. Please try again.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <button type="button" onClick={() => reset()} className="btn-primary">
            Try again
          </button>
          <a href="/lobby" className="btn-secondary">
            Go to lobby
          </a>
        </div>
      </div>
    </main>
  );
}
