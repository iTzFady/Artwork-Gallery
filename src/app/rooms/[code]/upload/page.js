"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SiteHeader } from "@/components/site-header";

export default function UploadPage() {
  const { code } = useParams();
  const router = useRouter();
  const fileRef = useRef(null);
  const [room, setRoom] = useState(null);
  const [loadingRoom, setLoadingRoom] = useState(true);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [description, setDescription] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/rooms/${code}`)
      .then((r) =>
        r
          .json()
          .catch(() => ({}))
          .then((d) => ({ ok: r.ok, d })),
      )
      .then(({ ok, d }) => {
        if (!active) return;
        if (ok) setRoom(d.room);
        else setError(d.error || "Could not load room.");
      })
      .catch(() => {
        if (active) setError("Network error.");
      })
      .finally(() => {
        if (active) setLoadingRoom(false);
      });
    return () => {
      active = false;
    };
  }, [code]);

  const pickFile = (next) => {
    if (!next) return;
    if (!next.type.startsWith("image/")) {
      setError("Please choose an image file (JPG, PNG, WEBP, GIF, or AVIF).");
      return;
    }
    if (next.size > 10 * 1024 * 1024) {
      setError("Image must be 10MB or smaller.");
      return;
    }
    setError("");
    setFile(next);
    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result || ""));
    reader.readAsDataURL(next);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const next = e.dataTransfer.files?.[0];
    if (next) pickFile(next);
  };

  const clearFile = () => {
    setFile(null);
    setPreview("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!file) {
      setError("Please select an image to upload.");
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      fd.append("description", description.trim());
      fd.append("roomCode", String(code));

      const res = await fetch("/api/artworks", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Upload failed.");
        return;
      }
      router.push(`/rooms/${code}`);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const ended = room?.status === "ended";

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteHeader />
      <main className="container-shell py-8 sm:py-10">
        <div className="max-w-3xl mx-auto">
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
              Submission
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em]">
              Upload artwork
            </h1>
            <p className="mt-3 text-[var(--text-muted)]">
              {room ? (
                <>
                  Submitting to{" "}
                  <span className="font-mono text-[var(--text)]">
                    {room.code}
                  </span>
                  . One artwork per person.
                </>
              ) : (
                "Add your image and an optional description."
              )}
            </p>
          </div>

          {loadingRoom ? (
            <div className="surface-card rounded-2xl p-10 text-center text-[var(--text-muted)]">
              Loading room…
            </div>
          ) : ended ? (
            <div className="surface-card rounded-2xl p-8 text-center">
              <h2 className="text-xl font-semibold tracking-[-0.02em]">
                This competition has ended
              </h2>
              <p className="mt-2 text-[var(--text-muted)]">
                New submissions are no longer accepted.
              </p>
              <Link
                href={`/rooms/${code}`}
                className="btn-primary mt-6 inline-flex"
              >
                Go to room
              </Link>
            </div>
          ) : (
            <form
              onSubmit={submit}
              className="surface-card rounded-2xl p-6 sm:p-8"
            >
              {error && <div className="notice-error mb-6">{error}</div>}

              <div>
                <span className="field-label">Artwork image</span>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                  className={`relative rounded-2xl border border-dashed transition-colors overflow-hidden ${
                    dragOver
                      ? "border-[var(--border-strong)] bg-[var(--bg-muted)]"
                      : "border-[var(--border)] bg-[var(--bg)]"
                  }`}
                >
                  {preview ? (
                    <div className="relative">
                      <div className="aspect-[4/3] sm:aspect-[16/10] bg-[var(--bg-muted)]">
                        <img
                          src={preview}
                          alt="Selected artwork preview"
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] bg-[var(--surface)] px-4 py-3">
                        <p className="text-sm text-[var(--text-muted)] truncate min-w-0">
                          {file?.name}
                        </p>
                        <div className="flex items-center gap-2 shrink-0">
                          <label
                            htmlFor="artwork-file"
                            className="btn-secondary !min-h-9 !px-3 !text-sm cursor-pointer"
                          >
                            Replace
                          </label>
                          <button
                            type="button"
                            onClick={clearFile}
                            className="btn-ghost !min-h-9 !px-3 !text-sm"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <label
                      htmlFor="artwork-file"
                      className="flex min-h-[280px] sm:min-h-[340px] cursor-pointer flex-col items-center justify-center px-6 py-10 text-center"
                    >
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] mb-4">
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
                      <span className="text-[15px] font-medium text-[var(--text)]">
                        <span className="underline underline-offset-4">
                          Choose an image
                        </span>{" "}
                        or drag it here
                      </span>
                      <span className="mt-2 text-sm text-[var(--text-muted)]">
                        JPG, PNG, WEBP, GIF, or AVIF. Up to 10MB.
                      </span>
                    </label>
                  )}
                  <input
                    ref={fileRef}
                    id="artwork-file"
                    name="image"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                    className="sr-only"
                    onChange={(e) => pickFile(e.target.files?.[0])}
                  />
                </div>
              </div>

              <div className="mt-6">
                <label htmlFor="description" className="field-label">
                  Description{" "}
                  <span className="font-normal text-[var(--text-muted)]">
                    (optional)
                  </span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  className="input-base !h-auto min-h-[120px] py-3 resize-y"
                  placeholder="Add a short note about your artwork..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={500}
                />
                <div className="mt-2 flex items-center justify-between gap-4">
                  <p className="field-hint !mt-0">
                    Shown alongside your submission.
                  </p>
                  <p className="text-xs text-[var(--text-muted)] tabular-nums">
                    {description.length}/500
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
                <Link href={`/rooms/${code}`} className="btn-secondary">
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={submitting}
                >
                  {submitting ? "Uploading..." : "Submit artwork"}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
