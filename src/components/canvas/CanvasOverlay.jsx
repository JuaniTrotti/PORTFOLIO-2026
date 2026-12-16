"use client";

import { useCamera } from "./canvas-context";
import { MINIMAP_RANGE, MINIMAP_SIZE, UI_MARGIN, UI_TOP } from "./constants";
import { useFrames, useSnappedFrame } from "./frame-context";

/**
 * A static layer that sits on top of the canvas, locked to the viewport.
 *
 * Use it for the UI that must always be visible (menu, header, HUD...) no
 * matter where the user pans the world to.
 *
 * It does not swallow pointer events by default, so the canvas below stays
 * pannable. Add `pointer-events-auto` to the interactive children.
 */
export function CanvasOverlay({ children, className = "" }) {
  return (
    <div className={`pointer-events-none fixed inset-0 z-10 ${className}`}>
      {children}
    </div>
  );
}

/**
 * Small readout of the current camera position, useful to validate that the
 * world is really moving while the overlay stays still.
 */
export function CanvasCoordinates({ className = "" }) {
  const camera = useCamera();
  const frames = useFrames();

  return (
    <div
      className={`pointer-events-none fixed bottom-4 left-4 rounded-md bg-black/60 px-2 py-1 font-mono text-xs text-white/80 backdrop-blur ${className}`}
    >
      <div>
        x: {Math.round(camera.x)} · y: {Math.round(camera.y)}
      </div>
      {frames.length > 0 && (
        <ul className="mt-1 border-t border-white/15 pt-1">
          {frames.map((frame) => (
            <li key={frame.id}>
              {frame.name}:{" "}
              <span className={frame.inView ? "text-green-400" : "text-red-400"}>
                {String(frame.inView)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** "what-i-do-cells" -> "what i do cells". */
const prettyName = (name) => String(name ?? "").replace(/[-_]+/g, " ");

/**
 * Minimap fixed at the bottom right of the viewport. Only shown while the
 * camera is free: it fades out when it is locked to a snapped frame.
 * Frames on screen are highlighted and labeled with their name.
 */
export function CanvasMinimap({ className = "" }) {
  const snapped = useSnappedFrame();
  const camera = useCamera();
  const frames = useFrames();
  const visible = snapped === null;

  // The camera is always at the center of the minimap (the dot), so the
  // frames are drawn relative to it.
  const scale = MINIMAP_SIZE / MINIMAP_RANGE;
  const half = MINIMAP_SIZE / 2;

  return (
    <div
      aria-hidden={!visible}
      className={`pointer-events-none fixed bg-primary text-light shadow-[0_8px_32px_rgba(0,0,0,0.25)] transition-all duration-500 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      } ${className}`}
      style={{ width: MINIMAP_SIZE, right: UI_MARGIN, bottom: UI_TOP }}
    >
      {/* Title bar. */}
      <div className="flex items-center justify-between border-b border-light/15 px-3 py-2 font-inter text-[10px] leading-none font-medium tracking-[0.12em] uppercase">
        <span>Map</span>
        <span className="tabular-nums opacity-50">
          {Math.round(camera.x)}, {Math.round(camera.y)}
        </span>
      </div>

      {/* Map area, with a grid for scale. */}
      <div
        className="relative overflow-hidden"
        style={{
          width: MINIMAP_SIZE,
          height: MINIMAP_SIZE,
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: `${MINIMAP_SIZE / 4}px ${MINIMAP_SIZE / 4}px`,
          backgroundPosition: "center",
        }}
      >
        {frames.map((frame) => {
          if (!frame.rect) return null;
          const left = half + (frame.rect.left - camera.x) * scale;
          const top = half + (frame.rect.top - camera.y) * scale;
          const width = (frame.rect.right - frame.rect.left) * scale;
          const height = (frame.rect.bottom - frame.rect.top) * scale;
          return (
            <div
              key={frame.id}
              className={`absolute flex items-center justify-center overflow-hidden border p-[3px] transition-colors duration-300 ${
                frame.inView
                  ? "border-accent bg-accent/40"
                  : "border-light/25 bg-light/5"
              }`}
              style={{ left, top, width, height }}
            >
              {/* Name, inside the frame, only for the ones you can see. */}
              <span
                className="text-center font-inter text-[8px] leading-[1.1] font-medium tracking-[0.06em] uppercase transition-opacity duration-300"
                style={{ opacity: frame.inView ? 1 : 0 }}
              >
                {prettyName(frame.name)}
              </span>
            </div>
          );
        })}

        {/* You are here. */}
        <div
          className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 bg-light"
          style={{ left: half, top: half }}
        />
      </div>
    </div>
  );
}

export default CanvasOverlay;
