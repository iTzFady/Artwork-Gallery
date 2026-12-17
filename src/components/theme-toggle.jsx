"use client";

import { useTheme } from "./theme-provider";

export function ThemeToggle({ className = "" }) {
  const { resolved, toggle } = useTheme();
  const isDark = resolved === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition-colors hover:bg-[var(--bg-muted)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)] ${className}`}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="4.25"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M12 2.5v2.2M12 19.3v2.2M4.22 4.22l1.55 1.55M18.23 18.23l1.55 1.55M2.5 12h2.2M19.3 12h2.2M4.22 19.78l1.55-1.55M18.23 5.77l1.55-1.55"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M14.5 2.5a8.5 8.5 0 1 0 7 13.1 7 7 0 0 1-7-13.1Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  );
}
