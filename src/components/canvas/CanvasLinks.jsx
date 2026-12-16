/**
 * The lines of the "tree" of the canvas: elbow connectors between frames,
 * drawn in world space (they show while the camera travels zoomed out).
 *
 * Each link goes from the bottom of the parent frame, down to a horizontal bus
 * halfway to the children, and from there down to the top of each child.
 *
 * @param links  `[{ from: {x, y}, to: [{x, y}, ...] }]` frame centers. Frames
 *               are viewport sized, so the edges are found with `50vh`.
 */
export function CanvasLinks({ links }) {
  const line = "pointer-events-none absolute bg-white/30";
  const dot = "pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/60";
  const T = 3; // line thickness (world px)

  return (
    <div aria-hidden>
      {links.map(({ from, to }, i) => {
        const midY = (from.y + Math.min(...to.map((c) => c.y))) / 2;
        const xs = [from.x, ...to.map((c) => c.x)];
        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);
        return (
          <div key={i}>
            {/* Parent -> bus. */}
            <span
              className={line}
              style={{
                left: from.x - T / 2,
                width: T,
                top: `calc(${from.y}px + 50vh)`,
                height: `calc(${midY - from.y}px - 50vh)`,
              }}
            />
            {/* Bus. */}
            <span
              className={line}
              style={{ left: minX - T / 2, width: maxX - minX + T, top: midY - T / 2, height: T }}
            />
            {/* Bus -> each child. */}
            {to.map((c, j) => (
              <span key={j}>
                <span
                  className={line}
                  style={{
                    left: c.x - T / 2,
                    width: T,
                    top: midY,
                    height: `calc(${c.y - midY}px - 50vh)`,
                  }}
                />
                <span className={dot} style={{ left: c.x, top: `calc(${c.y}px - 50vh)` }} />
              </span>
            ))}
            <span className={dot} style={{ left: from.x, top: `calc(${from.y}px + 50vh)` }} />
          </div>
        );
      })}
    </div>
  );
}
