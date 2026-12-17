"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { Avatar } from "@/components/avatar";

const MEDALS = [
  "/medals/gold-medal.svg",
  "/medals/silver-medal.svg",
  "/medals/bronze-medal.svg",
];
const PLACE_LABELS = ["First place", "Second place", "Third place"];

function PodiumCard({ winner, place }) {
  const medal = MEDALS[place];
  const label = PLACE_LABELS[place];
  const sizes = ["lg:order-2 lg:-mt-6", "lg:order-1", "lg:order-3"];
  return (
    <Link
      href={`/artworks/${winner.id}`}
      className={`group surface-card rounded-2xl overflow-hidden flex flex-col ${sizes[place] || ""}`}
    >
      <div className="p-5 border-b border-[var(--border)] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={medal}
            alt=""
            className="h-9 w-9 shrink-0"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-[0.1em] uppercase text-[var(--text-muted)]">
              {label}
            </p>
            <p className="font-semibold text-[var(--text)] truncate">
              {winner.createdBy?.name || "Unknown"}
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-lg font-semibold tabular-nums text-[var(--text)]">
            {winner.voteCount}
          </p>
          <p className="text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
            points
          </p>
        </div>
      </div>
      <div className="relative aspect-[4/5] bg-[var(--bg-muted)] overflow-hidden">
        <img
          src={winner.imagePath}
          alt={
            winner.description ||
            `Artwork by ${winner.createdBy?.name || "artist"}`
          }
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
      {winner.description && (
        <div className="p-4 border-t border-[var(--border)]">
          <p className="text-sm text-[var(--text-muted)] line-clamp-2">
            {winner.description}
          </p>
        </div>
      )}
    </Link>
  );
}

export default function WinnersPage() {
  const { code } = useParams();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`/api/rooms/${code}`, { cache: "no-store" })
      .then((r) =>
        r
          .json()
          .catch(() => ({}))
          .then((d) => ({ ok: r.ok, d })),
      )
      .then(({ ok, d }) => {
        if (!active) return;
        if (ok) setRoom(d.room);
        else setError(d.error || "Could not load winners.");
      })
      .catch(() => {
        if (active) setError("Network error. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [code]);

  const winners = room?.winners || [];
  const podium = winners.slice(0, 3);
  const mentions = winners.slice(3);

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteHeader />
      <main className="container-shell py-8 sm:py-10">
        <div className="mb-8">
          <Link
            href={`/rooms/${code}`}
            className="inline-flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--text)] transition-colors mb-5"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M15 19l-7-7 7-7"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back to room
          </Link>
          <p className="text-sm font-medium tracking-[0.14em] uppercase text-[var(--text-muted)] mb-3">
            Results
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em]">
            Winners
          </h1>
          <p className="mt-3 text-[var(--text-muted)]">
            {room?.owner?.name ? `${room.owner.name}'s room` : "Room"} ·{" "}
            <span className="font-mono">{String(code)}</span>
          </p>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-flex items-center gap-3 text-[var(--text-muted)]">
              <span className="inline-block h-4 w-4 rounded-full border-2 border-[var(--border)] border-t-[var(--text)] animate-spin" />
              <span>Loading winners…</span>
            </div>
          </div>
        ) : error ? (
          <div className="max-w-xl mx-auto py-16 text-center">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] mb-3">
              Couldn&apos;t load winners
            </h2>
            <p className="text-[var(--text-muted)] mb-8">{error}</p>
            <Link href={`/rooms/${code}`} className="btn-primary">
              Back to room
            </Link>
          </div>
        ) : winners.length === 0 ? (
          <div className="surface-card rounded-2xl p-10 text-center max-w-2xl mx-auto">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] mb-5">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M8 4h8l1 3h3l-2.5 4.5a5.5 5.5 0 0 1-11 0L4 7h3l1-3Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 14v4m-4 2h8"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold tracking-[-0.02em]">
              No winners yet
            </h2>
            <p className="mt-3 text-[var(--text-muted)]">
              {room?.status === "ended"
                ? "This competition ended with no rated submissions."
                : "Winners will appear here once the room owner ends the competition."}
            </p>
            <Link
              href={`/rooms/${code}`}
              className="btn-primary mt-7 inline-flex"
            >
              Back to room
            </Link>
          </div>
        ) : (
          <>
            <div className="grid gap-5 lg:grid-cols-3 items-end">
              {/* Render in podium visual order on desktop via CSS order; source order is 1,2,3 */}
              {podium.map((winner, index) => (
                <PodiumCard key={winner.id} winner={winner} place={index} />
              ))}
            </div>

            {mentions.length > 0 && (
              <section className="mt-12">
                <div className="mb-5">
                  <h2 className="text-xl font-semibold tracking-[-0.02em]">
                    Honorable mentions
                  </h2>
                  <p className="mt-1 text-sm text-[var(--text-muted)]">
                    More great submissions from this room.
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {mentions.map((winner, index) => (
                    <Link
                      key={winner.id}
                      href={`/artworks/${winner.id}`}
                      className="surface-card rounded-2xl overflow-hidden flex gap-4 p-4 hover:bg-[var(--surface-hover)] transition-colors"
                    >
                      <img
                        src={winner.imagePath}
                        alt={
                          winner.description ||
                          `Artwork by ${winner.createdBy?.name || "artist"}`
                        }
                        className="h-24 w-24 rounded-xl object-cover bg-[var(--bg-muted)] border border-[var(--border)] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-xs font-medium tracking-[0.08em] uppercase text-[var(--text-muted)]">
                            #{index + 4}
                          </p>
                          <p className="text-sm font-semibold tabular-nums text-[var(--text)]">
                            {winner.voteCount} pts
                          </p>
                        </div>
                        <p className="mt-2 font-medium text-[var(--text)] truncate">
                          {winner.createdBy?.name || "Unknown"}
                        </p>
                        {winner.description && (
                          <p className="mt-1 text-sm text-[var(--text-muted)] line-clamp-2">
                            {winner.description}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
