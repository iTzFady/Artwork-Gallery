"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { Avatar } from "@/components/avatar";

function Star({ filled, active, onEnter, onLeave, onClick, label }) {
  return (
    <button
      type="button"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onClick={onClick}
      aria-label={label}
      className="p-1 text-[var(--text-muted)] hover:text-[var(--text)] transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)] rounded-md"
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill={filled ? "currentColor" : "none"}
        aria-hidden="true"
        className={
          active || filled ? "text-[var(--text)]" : "text-[var(--text-muted)]"
        }
      >
        <path
          d="m12 3.8 2.95 5.98 6.6.96-4.78 4.66 1.13 6.58L12 18.87 6.1 21.98l1.13-6.58L2.45 10.74l6.6-.96L12 3.8Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

function formatDate(value) {
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

export default function ArtworkPage() {
  const { id } = useParams();
  const [artwork, setArtwork] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [review, setReview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("error"); // error | success

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [artRes, revRes, meRes] = await Promise.all([
        fetch(`/api/artworks/${id}`, { cache: "no-store" }),
        fetch(`/api/artworks/${id}/reviews`, { cache: "no-store" }),
        fetch("/api/auth/me", { cache: "no-store" }),
      ]);
      const artData = await artRes.json().catch(() => ({}));
      if (!artRes.ok) {
        setError(artData.error || "Failed to load artwork.");
        return;
      }
      const revData = await revRes.json().catch(() => ({}));
      const meData = await meRes.json().catch(() => ({}));
      setArtwork(artData.artwork);
      setReviews(Array.isArray(revData.reviews) ? revData.reviews : []);
      setMe(meData.user || null);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const isOwner = me && artwork?.createdBy?.id === me.id;
  const isEnded = artwork?.room?.status === "ended";
  const canRate = artwork && !isOwner && !isEnded;

  const submitRating = async (e) => {
    e.preventDefault();
    setNotice("");
    if (rating < 1 || rating > 5) {
      setNoticeType("error");
      setNotice("Select a rating from 1 to 5 before submitting.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/artworks/${id}/rate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, review: review.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNoticeType("error");
        setNotice(data.error || "Failed to submit rating.");
        return;
      }
      setNoticeType("success");
      setNotice("Your rating was saved.");
      setReview("");
      // keep selected rating as the user's current choice
      // reload reviews/artwork stats
      const [artRes, revRes] = await Promise.all([
        fetch(`/api/artworks/${id}`, { cache: "no-store" }),
        fetch(`/api/artworks/${id}/reviews`, { cache: "no-store" }),
      ]);
      const artData = await artRes.json().catch(() => ({}));
      const revData = await revRes.json().catch(() => ({}));
      if (artRes.ok && artData.artwork) setArtwork(artData.artwork);
      if (revRes.ok && Array.isArray(revData.reviews))
        setReviews(revData.reviews);
    } catch {
      setNoticeType("error");
      setNotice("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteHeader />
      <main className="container-shell py-8 sm:py-10">
        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-flex items-center gap-3 text-[var(--text-muted)]">
              <span className="inline-block h-4 w-4 rounded-full border-2 border-[var(--border)] border-t-[var(--text)] animate-spin" />
              <span>Loading artwork…</span>
            </div>
          </div>
        ) : error ? (
          <div className="max-w-xl mx-auto py-16 text-center">
            <p className="text-sm font-medium tracking-[0.14em] uppercase text-[var(--text-muted)] mb-4">
              Artwork
            </p>
            <h1 className="text-3xl font-semibold tracking-[-0.02em] mb-3">
              Couldn&apos;t open this artwork
            </h1>
            <p className="text-[var(--text-muted)] mb-8">{error}</p>
            <Link href="/lobby" className="btn-primary">
              Back to lobby
            </Link>
          </div>
        ) : (
          artwork && (
            <>
              <div className="mb-6">
                <Link
                  href={`/rooms/${artwork.room.code}`}
                  className="inline-flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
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
              </div>

              <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-start">
                <section className="surface-card rounded-2xl overflow-hidden">
                  <div className="bg-[var(--bg-muted)] border-b border-[var(--border)]">
                    <img
                      src={artwork.imagePath}
                      alt={
                        artwork.description ||
                        `Artwork by ${artwork.createdBy?.name || "artist"}`
                      }
                      className="w-full max-h-[72vh] object-contain bg-[var(--bg-muted)]"
                    />
                  </div>
                  <div className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar
                          src={artwork.createdBy?.profilePicture}
                          name={artwork.createdBy?.name}
                          size={40}
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-[var(--text)] truncate">
                            {artwork.createdBy?.name || "Unknown artist"}
                          </p>
                          <p className="text-sm text-[var(--text-muted)]">
                            {artwork.voteCount}{" "}
                            {artwork.voteCount === 1 ? "rating" : "ratings"}
                            {artwork.voteCount > 0 && (
                              <span> · {artwork.totalRating} total points</span>
                            )}
                          </p>
                        </div>
                      </div>
                      {isEnded && (
                        <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--bg-muted)] px-2.5 py-1 text-[11px] font-semibold tracking-[0.06em] uppercase text-[var(--text-muted)] shrink-0">
                          Competition ended
                        </span>
                      )}
                    </div>
                    {artwork.description && (
                      <p className="mt-5 text-[15px] leading-7 text-[var(--text)] whitespace-pre-wrap">
                        {artwork.description}
                      </p>
                    )}
                  </div>
                </section>

                <section className="space-y-6">
                  <div className="surface-card rounded-2xl p-6">
                    <div className="mb-5">
                      <h2 className="text-xl font-semibold tracking-[-0.02em]">
                        Rate this artwork
                      </h2>
                      <p className="mt-2 text-sm text-[var(--text-muted)]">
                        {isEnded
                          ? "Ratings are closed for this room."
                          : isOwner
                            ? "You can’t rate your own submission."
                            : "Choose a score and leave an optional note."}
                      </p>
                    </div>

                    {notice && (
                      <div
                        className={
                          noticeType === "success"
                            ? "mb-5 rounded-[10px] border border-[rgba(6,118,71,0.2)] bg-[rgba(6,118,71,0.06)] px-3.5 py-3 text-sm text-[var(--success)]"
                            : "notice-error mb-5"
                        }
                      >
                        {notice}
                      </div>
                    )}

                    {canRate ? (
                      <form onSubmit={submitRating}>
                        <div className="mb-5">
                          <p className="field-label">Your rating</p>
                          <div className="flex items-center gap-1 -ml-1">
                            {[1, 2, 3, 4, 5].map((value) => (
                              <Star
                                key={value}
                                filled={value <= (hover || rating)}
                                active={value <= rating}
                                onEnter={() => setHover(value)}
                                onLeave={() => setHover(0)}
                                onClick={() => setRating(value)}
                                label={`Rate ${value} out of 5`}
                              />
                            ))}
                            <span className="ml-3 text-sm text-[var(--text-muted)] tabular-nums">
                              {rating > 0 ? `${rating}/5` : "Select"}
                            </span>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="review" className="field-label">
                            Review{" "}
                            <span className="font-normal text-[var(--text-muted)]">
                              (optional)
                            </span>
                          </label>
                          <textarea
                            id="review"
                            className="input-base !h-auto min-h-[120px] py-3 resize-y"
                            placeholder="What stood out to you?"
                            value={review}
                            onChange={(e) => setReview(e.target.value)}
                            maxLength={1000}
                          />
                          <div className="mt-2 flex items-center justify-between gap-4">
                            <p className="field-hint !mt-0">
                              Your name will be shown with your review.
                            </p>
                            <p className="text-xs text-[var(--text-muted)] tabular-nums">
                              {review.length}/1000
                            </p>
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="btn-primary w-full mt-6"
                          disabled={submitting}
                        >
                          {submitting ? "Saving..." : "Submit rating"}
                        </button>
                      </form>
                    ) : (
                      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-4 text-sm text-[var(--text-muted)]">
                        {isEnded
                          ? "This room is closed, so ratings can no longer be changed."
                          : "This is your artwork. You can still read reviews below."}
                      </div>
                    )}
                  </div>

                  <div className="surface-card rounded-2xl p-6">
                    <div className="flex items-end justify-between gap-4 mb-5">
                      <div>
                        <h2 className="text-xl font-semibold tracking-[-0.02em]">
                          Reviews
                        </h2>
                        <p className="mt-1 text-sm text-[var(--text-muted)]">
                          {reviews.length}{" "}
                          {reviews.length === 1 ? "review" : "reviews"}
                        </p>
                      </div>
                    </div>

                    {reviews.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[var(--border)] px-4 py-8 text-center">
                        <p className="text-sm text-[var(--text-muted)]">
                          No reviews yet.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {reviews.map((r) => (
                          <article
                            key={r.id}
                            className="border-b border-[var(--border)] pb-4 last:border-b-0 last:pb-0"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <Avatar
                                  src={r.user?.profilePicture}
                                  name={r.user?.name}
                                  size={32}
                                />
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-[var(--text)] truncate">
                                    {r.user?.name || "Anonymous"}
                                  </p>
                                  <p className="text-xs text-[var(--text-muted)]">
                                    {formatDate(r.date)}
                                  </p>
                                </div>
                              </div>
                              <div
                                className="flex items-center gap-1 text-[var(--text)] shrink-0"
                                aria-label={`Rated ${r.rating} out of 5`}
                              >
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <svg
                                    key={i}
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill={
                                      i < r.rating ? "currentColor" : "none"
                                    }
                                    aria-hidden="true"
                                    className={
                                      i < r.rating
                                        ? "text-[var(--text)]"
                                        : "text-[var(--border-strong)]/25"
                                    }
                                  >
                                    <path
                                      d="m12 3.8 2.95 5.98 6.6.96-4.78 4.66 1.13 6.58L12 18.87 6.1 21.98l1.13-6.58L2.45 10.74l6.6-.96L12 3.8Z"
                                      stroke="currentColor"
                                      strokeWidth="1.5"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                ))}
                              </div>
                            </div>
                            {r.review && (
                              <p className="mt-3 text-sm leading-6 text-[var(--text-muted)] whitespace-pre-wrap pl-[44px]">
                                {r.review}
                              </p>
                            )}
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </>
          )
        )}
      </main>
    </div>
  );
}
