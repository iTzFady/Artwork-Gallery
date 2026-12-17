"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function RegisterPage() {
  const router = useRouter();
  const fileRef = useRef(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const onFileChange = (e) => {
    const next = e.target.files?.[0];
    if (!next) return;
    if (!next.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        profilePicture: "Please choose an image file.",
      }));
      return;
    }
    if (next.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        profilePicture: "Image must be 10MB or smaller.",
      }));
      return;
    }
    setErrors((prev) => ({ ...prev, profilePicture: "" }));
    setFile(next);
    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result || ""));
    reader.readAsDataURL(next);
  };

  const validate = () => {
    const next = {};
    const name = form.name.trim();
    const email = form.email.trim();
    if (!name) next.name = "Name is required.";
    else if (name.length < 2) next.name = "Name must be at least 2 characters.";
    if (!email) next.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      next.email = "Enter a valid email address.";
    if (!form.password) next.password = "Password is required.";
    else if (form.password.length < 8)
      next.password = "Password must be at least 8 characters.";
    if (!form.confirmPassword)
      next.confirmPassword = "Please confirm your password.";
    else if (form.password !== form.confirmPassword)
      next.confirmPassword = "Passwords do not match.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name.trim());
      fd.append("email", form.email.trim());
      fd.append("password", form.password);
      if (file) fd.append("profilePicture", file);

      const res = await fetch("/api/auth/register", {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data.error || "Unable to create account.");
        return;
      }
      router.push("/login?registered=1");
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
              Get started
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-[1.05] text-[var(--text)]">
              Make room
              <br />
              for great work.
            </h1>
            <p className="mt-6 text-base sm:text-lg leading-7 text-[var(--text-muted)] max-w-lg">
              Create an account to host rooms, share a code with your group, and
              collect artwork and ratings in one calm space.
            </p>
          </div>

          <div className="w-full max-w-md lg:justify-self-end">
            <div className="surface-card rounded-2xl p-6 sm:p-8">
              <div className="mb-7">
                <h2 className="text-2xl font-semibold tracking-[-0.02em]">
                  Create account
                </h2>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  A few details and you’re in.
                </p>
              </div>

              {formError && (
                <div className="notice-error mb-5">{formError}</div>
              )}

              <form onSubmit={onSubmit} noValidate>
                <div className="space-y-5">
                  <div>
                    <label htmlFor="name" className="field-label">
                      Full name
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      className="input-base"
                      placeholder="Your name"
                      value={form.name}
                      onChange={(e) => setField("name", e.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "name-error" : undefined}
                      required
                    />
                    <p id="name-error" className="field-error">
                      {errors.name || ""}
                    </p>
                  </div>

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
                      value={form.email}
                      onChange={(e) => setField("email", e.target.value)}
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
                      autoComplete="new-password"
                      className="input-base"
                      placeholder="At least 8 characters"
                      value={form.password}
                      onChange={(e) => setField("password", e.target.value)}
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

                  <div>
                    <label htmlFor="confirmPassword" className="field-label">
                      Confirm password
                    </label>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      className="input-base"
                      placeholder="Re-enter your password"
                      value={form.confirmPassword}
                      onChange={(e) =>
                        setField("confirmPassword", e.target.value)
                      }
                      aria-invalid={Boolean(errors.confirmPassword)}
                      aria-describedby={
                        errors.confirmPassword
                          ? "confirmPassword-error"
                          : undefined
                      }
                      required
                    />
                    <p id="confirmPassword-error" className="field-error">
                      {errors.confirmPassword || ""}
                    </p>
                  </div>

                  <div>
                    <span className="field-label">
                      Profile photo{" "}
                      <span className="font-normal text-[var(--text-muted)]">
                        (optional)
                      </span>
                    </span>
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-full border border-[var(--border)] bg-[var(--bg-muted)] overflow-hidden flex items-center justify-center text-[var(--text-muted)] shrink-0">
                        {preview ? (
                          <img
                            src={preview}
                            alt="Selected profile preview"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                            />
                          </svg>
                        )}
                      </div>
                      <div className="min-w-0">
                        <input
                          ref={fileRef}
                          id="profilePicture"
                          name="profilePicture"
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                          className="sr-only"
                          onChange={onFileChange}
                        />
                        <label
                          htmlFor="profilePicture"
                          className="btn-secondary !min-h-10 !px-4 !text-sm cursor-pointer"
                        >
                          Choose photo
                        </label>
                        {file && (
                          <button
                            type="button"
                            className="ml-2 text-sm text-[var(--text-muted)] underline underline-offset-4"
                            onClick={() => {
                              setFile(null);
                              setPreview("");
                              if (fileRef.current) fileRef.current.value = "";
                            }}
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="field-error">{errors.profilePicture || ""}</p>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary w-full mt-7"
                  disabled={loading}
                >
                  {loading ? "Creating account..." : "Create account"}
                </button>
              </form>

              <p className="mt-6 text-sm text-[var(--text-muted)]">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-medium text-[var(--text)] underline underline-offset-4"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
