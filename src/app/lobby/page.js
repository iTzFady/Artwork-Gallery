"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { Avatar } from "@/components/avatar";

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [code, setCode] = useState("");
  const [joinError, setJoinError] = useState("");
  const [joining, setJoining] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");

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
  }, []);

  const joinRoom = async (e) => {
    e.preventDefault();
    setJoinError("");
    setFormError("");
    const trimmed = code.trim();
    if (!trimmed) {
      setJoinError("Enter a room code to continue.");
      return;
    }
    setJoining(true);
    try {
      const res = await fetch("/api/rooms/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setJoinError(data.error || "Could not join that room.");
        return;
      }
      router.push(`/rooms/${data.code}`);
    } catch {
      setJoinError("Network error. Please try again.");
    } finally {
      setJoining(false);
    }
  };

  const createRoom = async () => {
    setFormError("");
    setJoinError("");
    setCreating(true);
    try {
      const res = await fetch("/api/rooms", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error || "Could not create a room.");
        return;
      }
      router.push(`/rooms/${data.code}`);
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteHeader />
      <main className="container-shell py-10 sm:py-14">
        <div className="max-w-3xl">
          <p className="text-sm font-medium tracking-[0.14em] uppercase text-[var(--text-muted)] mb-4">
            Lobby
          </p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-[var(--text)]">
            {user ? `Welcome, ${user.name.split(" ")[0]}.` : "Welcome."}
          </h1>
          <p className="mt-4 text-base sm:text-lg leading-7 text-[var(--text-muted)] max-w-2xl">
            Join a room with a code, or create a new one and share it with your
            group.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <section className="surface-card rounded-2xl p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-semibold tracking-[-0.02em]">
                  Join a room
                </h2>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  Enter the room code you were given.
                </p>
              </div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-muted)]">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M10 8 6 12l4 4M6 12h8a4 4 0 1 1 0 8h-1"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>

            {joinError && <div className="notice-error mb-5">{joinError}</div>}

            <form onSubmit={joinRoom} noValidate>
              <label htmlFor="roomCode" className="field-label">
                Room code
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  id="roomCode"
                  name="roomCode"
                  type="text"
                  className="input-base sm:flex-1 uppercase tracking-[0.12em] placeholder:tracking-normal placeholder:normal-case"
                  placeholder="e.g. A7K2M9QZ"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={24}
                  aria-invalid={Boolean(joinError)}
                />
                <button
                  type="submit"
                  className="btn-primary sm:min-w-[140px]"
                  disabled={joining}
                >
                  {joining ? "Joining..." : "Join room"}
                </button>
              </div>
              <p className="field-hint">Codes are not case-sensitive.</p>
            </form>
          </section>

          <section className="surface-card rounded-2xl p-6 sm:p-8 flex flex-col">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-semibold tracking-[-0.02em]">
                  Create a room
                </h2>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  Start a new gallery and invite others to submit and vote.
                </p>
              </div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-muted)]">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M12 5v14M5 12h14"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </div>

            <div className="space-y-4 text-sm text-[var(--text-muted)] leading-6 flex-1">
              <div className="flex gap-3">
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full border border-[var(--border)] text-[11px] text-[var(--text)] shrink-0">
                  1
                </span>
                <p>Create a room and get a shareable code.</p>
              </div>
              <div className="flex gap-3">
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full border border-[var(--border)] text-[11px] text-[var(--text)] shrink-0">
                  2
                </span>
                <p>Everyone uploads one artwork per room.</p>
              </div>
              <div className="flex gap-3">
                <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full border border-[var(--border)] text-[11px] text-[var(--text)] shrink-0">
                  3
                </span>
                <p>Rate the work and reveal the winners.</p>
              </div>
            </div>

            {formError && <div className="notice-error mt-5">{formError}</div>}

            <button
              type="button"
              onClick={createRoom}
              className="btn-secondary w-full mt-8"
              disabled={creating}
            >
              {creating ? "Creating room..." : "Create new room"}
            </button>
          </section>
        </div>

        {user && (
          <div className="mt-10 flex items-center gap-3 text-sm text-[var(--text-muted)]">
            <Avatar src={user.profilePicture} name={user.name} size={28} />
            <span>
              Signed in as{" "}
              <span className="text-[var(--text)] font-medium">
                {user.email}
              </span>
            </span>
          </div>
        )}
      </main>
    </div>
  );
}
