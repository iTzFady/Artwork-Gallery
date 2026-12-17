"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[var(--bg)]" />}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/lobby";
  const registered = searchParams.get("registered") === "1";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const nextErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) nextErrors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail))
      nextErrors.email = "Enter a valid email address.";
    if (!password) nextErrors.password = "Password is required.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error || "Unable to sign in.");
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--bg)] px-4 py-6 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-6xl flex-col">
        <div className="flex items-center justify-between py-2">
          <Link href="/login" className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-bold tracking-tight">
              AG
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.01em]">
              Artwork Gallery
            </span>
          </Link>
          <ThemeToggle />
        </div>

        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-2 lg:gap-16">
          <div className="max-w-xl">
            <p className="text-sm font-medium tracking-[0.14em] uppercase text-[var(--text-muted)] mb-5">
              Creative rooms, real feedback
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-[1.05] text-[var(--text)]">
              Collect art.
              <br />
              Vote together.
            </h1>
            <p className="mt-6 text-base sm:text-lg leading-7 text-[var(--text-muted)] max-w-lg">
              Create a room, invite your group with a simple code, and let
              everyone upload and rate the work in one place.
            </p>
            <div className="mt-10 hidden lg:flex items-center gap-8 text-sm text-[var(--text-muted)]">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[var(--border-strong)]" />
                <span>Simple room codes</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[var(--border-strong)]" />
                <span>One vote per person</span>
              </div>
            </div>
          </div>

          <div className="w-full max-w-md lg:justify-self-end">
            <div className="surface-card rounded-2xl p-6 sm:p-8">
              <div className="mb-7">
                <h2 className="text-2xl font-semibold tracking-[-0.02em]">
                  Sign in
                </h2>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  Welcome back. Enter your details to continue.
                </p>
              </div>

              {registered && !formError && (
                <div className="mb-5 rounded-[10px] border border-[rgba(6,118,71,0.2)] bg-[rgba(6,118,71,0.06)] px-3.5 py-3 text-sm text-[var(--success)]">
                  Account created. You can sign in now.
                </div>
              )}
              {formError && (
                <div className="notice-error mb-5">{formError}</div>
              )}

              <form onSubmit={onSubmit} noValidate>
                <div className="space-y-5">
                  <div>
                    <label htmlFor="email" className="field-label">
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      className="input-base"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "email-error" : undefined
                      }
                      required
                    />
                    <p id="email-error" className="field-error">
                      {errors.email || ""}
                    </p>
                  </div>

                  <div>
                    <label htmlFor="password" className="field-label">
                      Password
                    </label>
                    <input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="current-password"
                      className="input-base"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={
                        errors.password ? "password-error" : undefined
                      }
                      required
                    />
                    <p id="password-error" className="field-error">
                      {errors.password || ""}
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary w-full mt-7"
                  disabled={loading}
                >
                  {loading ? "Signing in..." : "Sign in"}
                </button>
              </form>

              <p className="mt-6 text-sm text-[var(--text-muted)]">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-medium text-[var(--text)] underline underline-offset-4"
                >
                  Create one
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
