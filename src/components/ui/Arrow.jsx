const ROTATION = { right: 0, "down-right": 45, down: 90, left: 180, up: -90, "up-right": -45 };

/**
 * Arrow drawn as an SVG, sized and colored like the text around it
 * (`1em`, `currentColor`). Text arrows (→ ↗ ↑) turn into color emojis on iOS.
 *
 * @param direction  right (default), left, up, down, up-right, down-right.
 */
export function Arrow({ direction = "right", className = "" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={`inline-block size-[0.9em] shrink-0 align-[-0.1em] ${className}`}
      style={{ transform: `rotate(${ROTATION[direction] ?? 0}deg)` }}
    >
      <path d="M3 12h18M14 5l7 7-7 7" />
    </svg>
  );
}

/** Solid triangle (replaces ▶ / ▼, which also become emojis on iOS). */
export function Triangle({ direction = "right", className = "" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`inline-block size-[1em] shrink-0 ${className}`}
      style={{ transform: `rotate(${ROTATION[direction] ?? 0}deg)` }}
    >
      <path d="M6 3l15 9-15 9z" />
    </svg>
  );
}
