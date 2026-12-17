"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./theme-toggle";
import { Avatar } from "./avatar";

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.user) setUser(data.user);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  const logout = async () => {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] backdrop-blur-md">
      <div className="container-shell flex h-16 items-center justify-between gap-4">
        <Link href="/lobby" className="flex items-center gap-3 min-w-0">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-bold tracking-tight">
            AG
          </span>
          <span className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text)] truncate">
            Artwork Gallery
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {user && (
            <div className="hidden sm:flex items-center gap-2 pl-2 ml-1 border-l border-[var(--border)]">
              <Avatar src={user.profilePicture} name={user.name} size={32} />
              <span className="text-sm text-[var(--text-muted)] max-w-[140px] truncate">
                {user.name}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={logout}
            disabled={busy}
            className="btn-ghost"
          >
            {busy ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </div>
    </header>
  );
}
