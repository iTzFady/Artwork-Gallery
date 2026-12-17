function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function Avatar({ src, name = "", size = 40, className = "" }) {
  const initials = getInitials(name);
  const dimension = typeof size === "number" ? `${size}px` : size;

  if (src) {
    return (
      <img
        src={src}
        alt={name ? `${name}'s avatar` : "Avatar"}
        width={size}
        height={size}
        className={`rounded-full object-cover border border-[var(--border)] bg-[var(--bg-muted)] ${className}`}
        style={{ width: dimension, height: dimension }}
      />
    );
  }

  return (
    <div
      aria-label={name ? `${name}'s avatar` : "Avatar"}
      className={`inline-flex items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-muted)] text-[var(--text)] font-semibold ${className}`}
      style={{
        width: dimension,
        height: dimension,
        fontSize: Math.max(12, Number(size) * 0.38),
      }}
    >
      {initials}
    </div>
  );
}
