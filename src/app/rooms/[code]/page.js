"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { Avatar } from "@/components/avatar";

function formatDate(value) {
  try {
    return new Date(value).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

export default function RoomPage() {
  const { code } = useParams();
  const router = useRouter();
  const [room, setRoom] = useState(null);
  const [artworks, setArtworks] = useState([]);
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const [ending, setEnding] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [needsJoin, setNeedsJoin] = useState(false);
  const [joining, setJoining] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [roomRes, artRes, meRes] = await Promise.all([
        fetch(`/api/rooms/${code}`, { cache: "no-store" }),
        fetch(`/api/artworks?room=${encodeURIComponent(code)}`, {
          cache: "no-store",
        }),
        fetch("/api/auth/me", { cache: "no-store" }),
      ]);

      const roomData = await roomRes.json().catch(() => ({}));
      if (!roomRes.ok) {
        if (roomRes.status === 403) {
          setNeedsJoin(true);
          setError("");
          setRoom(null);
          setArtworks([]);
          return;
        }
        setError(roomData.error || "Failed to load room.");
        setRoom(null);
        setArtworks([]);
        return;
      }
      setNeedsJoin(false);
      const artData = await artRes.json().catch(() => ({}));
      const meData = await meRes.json().catch(() => ({}));

      setRoom(roomData.room);
      setArtworks(Array.isArray(artData.artworks) ? artData.artworks : []);
      setMe(meData.user || null);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    load();
  }, [load]);

  const copyCode = async () => {
    const value = room?.code || String(code || "");
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback
      const el = document.createElement("textarea");
      el.value = value;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const endCompetition = async () => {
    setEnding(true);
    setNotice("");
    try {
      const res = await fetch(`/api/rooms/${room.code}/end`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(data.error || "Failed to end competition.");
        return;
      }
      setConfirmEnd(false);
      await load();
    } catch {
      setNotice("Network error. Please try again.");
    } finally {
      setEnding(false);
    }
  };

  const deleteArtwork = async (id) => {
    setDeletingId(id);
    setNotice("");
    try {
      const res = await fetch(`/api/artworks/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(data.error || "Failed to delete artwork.");
        return;
      }
      setArtworks((prev) => prev.filter((a) => a.id !== id));
    } catch {
      setNotice("Network error. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const joinRoom = async () => {
    setJoining(true);
    setError("");
    try {
      const res = await fetch("/api/rooms/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: String(code) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not join this room.");
        return;
      }
      // If the URL used an ID, normalize to the code
      if (data.code && data.code !== code) {
        router.replace(`/rooms/${data.code}`);
        return;
      }
      await load();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setJoining(false);
    }
  };

  const isEnded = room?.status === "ended";

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteHeader />
      <main className="container-shell py-8 sm:py-10">
        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-flex items-center gap-3 text-[var(--text-muted)]">
              <span className="inline-block h-4 w-4 rounded-full border-2 border-[var(--border)] border-t-[var(--text)] animate-spin" />
              <span>Loading room…</span>
            </div>
          </div>
        ) : needsJoin ? (
          <div className="max-w-xl mx-auto py-16 text-center">
            <p className="text-sm font-medium tracking-[0.14em] uppercase text-[var(--text-muted)] mb-4">
              Room
            </p>
            <h1 className="text-3xl font-semibold tracking-[-0.02em] mb-3">
              Join this room
            </h1>
            <p className="text-[var(--text-muted)] mb-8">
              You&apos;re not a member of{" "}
              <span className="font-mono text-[var(--text)]">
                {String(code)}
              </span>{" "}
              yet. Join to view and submit artwork.
            </p>
            {error && (
              <div className="notice-error mb-6 text-left">{error}</div>
            )}
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={joinRoom}
                className="btn-primary"
                disabled={joining}
              >
                {joining ? "Joining..." : "Join room"}
              </button>
              <Link href="/lobby" className="btn-secondary">
                Back to lobby
              </Link>
            </div>
          </div>
        ) : error ? (
          <div className="max-w-xl mx-auto py-16 text-center">
            <p className="text-sm font-medium tracking-[0.14em] uppercase text-[var(--text-muted)] mb-4">
              Room
            </p>
            <h1 className="text-3xl font-semibold tracking-[-0.02em] mb-3">
              Couldn&apos;t open this room
            </h1>
            <p className="text-[var(--text-muted)] mb-8">{error}</p>
            <div className="flex items-center justify-center gap-3">
              <Link href="/lobby" className="btn-primary">
                Back to lobby
              </Link>
              <button type="button" onClick={load} className="btn-secondary">
                Try again
              </button>
            </div>
          </div>
        ) : (
          room && (
            <>
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-8">
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    <p className="text-sm font-medium tracking-[0.14em] uppercase text-[var(--text-muted)]">
                      Room
                    </p>
                    {isEnded && (
                      <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--bg-muted)] px-2.5 py-1 text-[11px] font-semibold tracking-[0.06em] uppercase text-[var(--text-muted)]">
                        Ended
                      </span>
                    )}
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[var(--text)]">
                    {room.owner?.name
                      ? `${room.owner.name}'s room`
                      : "Room gallery"}
                  </h1>
                  <p className="mt-3 text-[var(--text-muted)]">
                    {isEnded
                      ? "This competition has ended. Browse the submissions or view the winners."
                      : "Share the code, upload one artwork, and rate the submissions."}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 pl-4">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-[var(--text-muted)]">
                        Room code
                      </p>
                      <p className="font-mono text-sm sm:text-[15px] tracking-[0.08em] text-[var(--text)]">
                        {room.code}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={copyCode}
                      className="btn-secondary !min-h-10 !px-3 !text-sm ml-2"
                    >
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              </div>

              {notice && <div className="notice-error mb-6">{notice}</div>}

              {room.isOwner && !isEnded && (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
                  <p className="text-sm text-[var(--text-muted)]">
                    You own this room. End the competition when you&apos;re
                    ready to lock votes and reveal winners.
                  </p>
                  {confirmEnd ? (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-[var(--text)] mr-1">
                        End it now?
                      </span>
                      <button
                        type="button"
                        onClick={endCompetition}
                        className="btn-primary !min-h-9 !px-4 !text-sm"
                        disabled={ending}
                      >
                        {ending ? "Ending..." : "Yes, end"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmEnd(false)}
                        className="btn-ghost !min-h-9"
                        disabled={ending}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmEnd(true)}
                      className="btn-secondary !min-h-9 !px-4 !text-sm"
                    >
                      End competition
                    </button>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-lg font-semibold tracking-[-0.01em]">
                    Submissions
                  </h2>
                  <p className="text-sm text-[var(--text-muted)] mt-1">
                    {artworks.length}{" "}
                    {artworks.length === 1 ? "artwork" : "artworks"}
                  </p>
                </div>
                {isEnded && (
                  <Link
                    href={`/rooms/${room.code}/winners`}
                    className="btn-primary !min-h-10 !px-4 !text-sm"
                  >
                    View winners
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {/* Action card */}
                {isEnded ? (
                  <Link
                    href={`/rooms/${room.code}/winners`}
                    className="group min-h-[280px] rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col items-center justify-center text-center hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] transition-colors"
                  >
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] mb-4">
                      <svg
                        width="20"
                        height="20"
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
                    </span>
                    <span className="font-semibold text-[var(--text)]">
                      View winners
                    </span>
                    <span className="mt-2 text-sm text-[var(--text-muted)]">
                      See the top-rated artworks
                    </span>
                  </Link>
                ) : (
                  <Link
                    href={`/rooms/${room.code}/upload`}
                    className="group min-h-[280px] rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col items-center justify-center text-center hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] transition-colors"
                  >
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] mb-4 group-hover:scale-[1.02] transition-transform">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M12 16V4m0 0 4 4m-4-4-4 4M5 20h14"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <span className="font-semibold text-[var(--text)]">
                      Upload your artwork
                    </span>
                    <span className="mt-2 text-sm text-[var(--text-muted)]">
                      One submission per person
                    </span>
                  </Link>
                )}

                {artworks.map((art) => {
                  const isMine = me && art.createdBy?.id === me.id;
                  return (
                    <article
                      key={art.id}
                      className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden flex flex-col min-h-[280px]"
                    >
                      <button
                        type="button"
                        onClick={() => router.push(`/artworks/${art.id}`)}
                        className="relative aspect-[4/5] bg-[var(--bg-muted)] overflow-hidden text-left"
                        aria-label={`Open artwork by ${art.createdBy?.name || "artist"}`}
                      >
                        <img
                          src={art.imagePath}
                          alt={
                            art.description ||
                            `Artwork by ${art.createdBy?.name || "artist"}`
                          }
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          loading="lazy"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/70 via-black/20 to-transparent">
                          <p className="text-white text-sm font-medium line-clamp-2">
                            {art.description || "Untitled submission"}
                          </p>
                        </div>
                      </button>
                      <div className="flex items-center justify-between gap-3 p-4">
                        <div className="flex items-center gap-2 min-w-0">
                          <Avatar
                            src={art.createdBy?.profilePicture}
                            name={art.createdBy?.name}
                            size={28}
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[var(--text)] truncate">
                              {art.createdBy?.name || "Unknown"}
                            </p>
                            <p className="text-xs text-[var(--text-muted)]">
                              {art.voteCount}{" "}
                              {art.voteCount === 1 ? "rating" : "ratings"}
                              {art.totalRating > 0
                                ? ` · ${art.totalRating} pts`
                                : ""}
                            </p>
                          </div>
                        </div>
                        {isMine && !isEnded && (
                          <button
                            type="button"
                            className="btn-ghost !min-h-9 !px-2 text-[var(--text-muted)] hover:!text-[var(--danger)]"
                            onClick={() => deleteArtwork(art.id)}
                            disabled={deletingId === art.id}
                            aria-label="Delete your artwork"
                            title="Delete your artwork"
                          >
                            {deletingId === art.id ? (
                              <span className="text-xs">...</span>
                            ) : (
                              <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                aria-hidden="true"
                              >
                                <path
                                  d="M6 7h12l-1 13H7L6 7Zm3-3h6l1 3H8l1-3Z"
                                  stroke="currentColor"
                                  strokeWidth="1.6"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            )}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {artworks.length === 0 && (
                <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
                  <p className="text-[var(--text)] font-medium">
                    No submissions yet
                  </p>
                  <p className="mt-2 text-sm text-[var(--text-muted)]">
                    {isEnded
                      ? "This room ended before any artwork was submitted."
                      : "Be the first to upload something to this room."}
                  </p>
                </div>
              )}
            </>
          )
        )}
      </main>
    </div>
  );
}
