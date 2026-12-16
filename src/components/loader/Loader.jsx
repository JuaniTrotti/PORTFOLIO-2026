"use client";

import { useEffect, useRef, useState } from "react";
import { useOptionalCanvas } from "@/components/canvas/canvas-context";

const CELL = 60; // grid cell size (css px)
const LOAD_MS = 2000; // simulated loading time (cells get painted)
const FALL_MS = 500; // time one column takes to fall off the screen
const FALL_STAGGER_MS = 0; // delay between columns (0: all fall at once)
const FALL_POWER = 2.2; // >1: columns start slowly and accelerate (gravity)
const ZOOM_FROM = 0.85; // starting zoom of the camera (slightly zoomed out, already on the home)
const ZOOM_MS = 1000; // duration of the zoom in (starts once every column fell)
const MAX_WAIT_MS = 4000; // never wait longer than this for real assets
const FALLBACK_ACCENT = "#ff3725";

// Simulated progress: [time 0..1, progress 0..1]. Uneven on purpose so it
// feels like a real load (bursts and stalls).
const PROGRESS = [
  [0, 0],
  [0.12, 0.14],
  [0.3, 0.22],
  [0.45, 0.55],
  [0.62, 0.6],
  [0.8, 0.9],
  [1, 1],
];

function simulatedProgress(t) {
  for (let i = 1; i < PROGRESS.length; i++) {
    const [t1, p1] = PROGRESS[i];
    if (t <= t1) {
      const [t0, p0] = PROGRESS[i - 1];
      return p0 + ((p1 - p0) * (t - t0)) / (t1 - t0);
    }
  }
  return 1;
}

// If true, the loader is skipped for users with "reduce motion" enabled in
// their OS. Off for now: on Windows, disabling "Animation effects" turns it on.
const RESPECT_REDUCED_MOTION = false;

/**
 * Loading screen. A black layer split into a grid:
 *  1. The cells get painted with the accent color as the (simulated) load
 *     advances: column by column, left to right, each column bottom to top.
 *  2. When it's complete, the columns fall off the screen one by one, from
 *     right to left, revealing the page.
 *  3. Once there are no columns left, the camera zooms in to the home frame.
 *
 * In the canvas layout it must be rendered inside a `<CanvasProvider>`, after
 * the `<Canvas>`. In the scroll layout (mobile) there is no camera: it just
 * ends (no zoom) and calls `onDone`, which unlocks the page animations.
 *
 * @param onDone  Called once the loader is over. Must be a stable function.
 */
export function Loader({ onDone }) {
  const frames = useOptionalCanvas()?.frames;
  const canvasRef = useRef(null);
  const [drawn, setDrawn] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (
      RESPECT_REDUCED_MOTION &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      frames?.setIntroDone(true);
      setDone(true);
      onDone?.();
      return;
    }

    const canvas = canvasRef.current;
    // The loader already finished: when you come back to this page from another
    // route (e.g. a project page) its state is kept and this effect runs again.
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const width = Math.ceil(window.innerWidth * dpr);
    const height = Math.ceil(window.innerHeight * dpr);
    canvas.width = width;
    canvas.height = height;

    const accent =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--color-accent")
        .trim() || FALLBACK_ACCENT;

    const cell = Math.round(CELL * dpr);
    const cols = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);
    const total = cols * rows;

    // Black from the start.
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);
    setDrawn(true);

    // Camera starts zoomed out, hidden behind the loader.
    const intro = frames?.getIntro();
    intro?.prepare(ZOOM_FROM);

    let cancelled = false;
    let raf = 0;
    let assetsReady = false;

    // Real assets (fonts, images), with a ceiling so we never hang.
    const loaded = Promise.all([
      document.fonts?.ready,
      document.readyState === "complete"
        ? null
        : new Promise((resolve) =>
            window.addEventListener("load", resolve, { once: true }),
          ),
    ]);
    const ceiling = new Promise((resolve) => setTimeout(resolve, MAX_WAIT_MS));
    Promise.race([loaded, ceiling]).then(() => {
      assetsReady = true;
    });

    // Phase 1: cells get painted, column by column, bottom to top.
    const start = performance.now();
    let fallStart = 0;

    const paint = (painted) => {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = accent;
      const fullColumns = Math.floor(painted / rows);
      if (fullColumns > 0) ctx.fillRect(0, 0, fullColumns * cell, height);
      const partial = painted - fullColumns * rows;
      if (partial > 0) {
        // Bottom to top inside the column.
        ctx.fillRect(fullColumns * cell, height - partial * cell, cell, partial * cell);
      }
    };

    // Phase 2: the full (painted) columns fall, right to left.
    const fall = (now) => {
      const elapsed = now - fallStart;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = accent;
      let remaining = 0;
      for (let col = 0; col < cols; col++) {
        const order = cols - 1 - col; // rightmost column goes first
        const t = (elapsed - order * FALL_STAGGER_MS) / FALL_MS;
        if (t >= 1) continue;
        remaining++;
        const offset = t > 0 ? Math.pow(t, FALL_POWER) * height : 0;
        ctx.fillRect(col * cell, offset, cell, height);
      }

      if (remaining > 0) {
        raf = requestAnimationFrame(fall);
      } else {
        // No columns left: only now the camera falls into the page.
        intro?.play(ZOOM_MS);
        setDone(true);
        onDone?.();
      }
    };

    const load = (now) => {
      if (cancelled) return;
      const t = Math.min((now - start) / LOAD_MS, 1);
      const painted = Math.min(Math.floor(simulatedProgress(t) * total), total);
      paint(painted);

      if (painted >= total && assetsReady) {
        fallStart = now;
        raf = requestAnimationFrame(fall);
      } else {
        raf = requestAnimationFrame(load);
      }
    };
    raf = requestAnimationFrame(load);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [frames, onDone]);

  if (done) return null;

  return (
    // Black from the very first paint (server render), then the canvas takes over.
    <div
      aria-hidden
      className={`fixed inset-0 z-[9000] ${drawn ? "" : "bg-black"}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

export default Loader;
