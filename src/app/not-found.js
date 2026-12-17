import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[var(--bg)] px-6 py-16 flex items-center justify-center">
      <div className="max-w-lg w-full text-center">
        <p className="text-sm font-medium tracking-[0.14em] uppercase text-[var(--text-muted)] mb-4">
          404
        </p>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.03em] text-[var(--text)]">
          Page not found
        </h1>
        <p className="mt-5 text-base leading-7 text-[var(--text-muted)]">
          The page you’re looking for doesn’t exist or may have been moved.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link href="/lobby" className="btn-primary">
            Go to lobby
          </Link>
          <Link href="/login" className="btn-secondary">
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
