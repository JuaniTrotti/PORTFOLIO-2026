"use client";

import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { CanvasContext } from "./canvas-context";
import { createCameraStore } from "./camera-store";
import { createFrameStore } from "./frame-store";
import { createNavigation } from "./navigation";
import { resolveSnap } from "./snap";
import {
  EASE_TAU,
  INERTIA_TAU,
  MIN_VELOCITY,
  STOP_THRESHOLD,
  VELOCITY_WINDOW,
  WORLD_HALF,
  WORLD_MARGIN,
  WORLD_SIZE,
} from "./constants";

/**
 * A very large, pannable surface that always covers the whole viewport.
 *
 * - Drag with the pointer (mouse, touch or pen) to move around the world.
 * - The movement is smoothed while dragging and keeps gliding a little
 *   further in the direction of the last movement once you release.
 * - The camera (x, y) is the world coordinate shown at the center of the
 *   viewport, so the world origin sits in the middle of the screen by default.
 *
 * Children are rendered inside the world, positioned in world coordinates
 * (see `CanvasFrame`).
 */
export function Canvas({ children, className = "", showGrid = true }) {
  const context = useContext(CanvasContext);
  // Fallback store so a single canvas can also be used without a provider.
  const [fallback] = useState(() => ({
    store: createCameraStore(),
    frames: createFrameStore(),
  }));
  const { store, frames } = context ?? fallback;

  const worldRef = useRef(null);
  const startLoopRef = useRef(() => {});
  const [isDragging, setIsDragging] = useState(false);

  // All the mutable motion state lives in a ref: it changes on every frame
  // and must never trigger a React re-render.
  const motionRef = useRef({
    x: 0,
    y: 0,
    // Zoom of the camera: 1 normally, less than 1 while a header navigation
    // is zooming out.
    scale: 1,
    // Running header navigation (see `createNavigation`), or null.
    nav: null,
    // Running intro zoom (see `frames.setIntro`), or null.
    intro: null,
    // Where the pointer / inertia wants the camera (no magnet applied).
    targetX: 0,
    targetY: 0,
    // Where the camera is actually heading: the target, or a snapped frame.
    goalX: 0,
    goalY: 0,
    snapX: null,
    snapY: null,
    vx: 0,
    vy: 0,
    dragging: false,
    pointerId: null,
    startClientX: 0,
    startClientY: 0,
    startTargetX: 0,
    startTargetY: 0,
    samples: [],
    lastTime: 0,
  });

  const applyTransform = useCallback(
    (x, y, scale = 1) => {
      const element = worldRef.current;
      if (element) {
        // The world origin is the center of the viewport, so scaling the
        // world zooms around the center of the screen.
        element.style.transform = `scale(${scale}) translate3d(${-x}px, ${-y}px, 0)`;
      }
      store.setCamera({ x, y });
      frames.setCamera(x, y, scale);
    },
    [store, frames],
  );

  // The animation loop lives in an effect: it only runs while there is
  // something to animate (dragging, easing or inertia).
  useEffect(() => {
    let raf = 0;

    function frame(now) {
      const motion = motionRef.current;
      const dt = Math.min(Math.max(now - motion.lastTime, 1), 64);
      motion.lastTime = now;

      // Intro: the camera starts zoomed out and eases in to scale 1. While
      // `start` is in the future it just holds the starting scale.
      if (motion.intro) {
        const { from, start, duration } = motion.intro;
        if (now < start) {
          motion.scale = from;
        } else {
          const t = Math.min((now - start) / duration, 1);
          // easeInOutQuint: a slow start, then a very fast fall into the page.
          const e =
            t < 0.5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2;
          motion.scale = from * Math.pow(1 / from, e);
          if (t >= 1) {
            motion.intro = null;
            motion.scale = 1;
            frames.setIntroDone(true);
          }
        }
      }

      // Header navigation: zoom out, pan, zoom in. It drives the camera
      // directly, ignoring the pointer, the inertia and the magnets.
      if (motion.nav) {
        const elapsed = Math.max(now - motion.nav.start, 0);
        const pose = motion.nav.trip.at(elapsed);
        motion.x = pose.x;
        motion.y = pose.y;
        motion.scale = pose.scale;
        applyTransform(pose.x, pose.y, pose.scale);
        frames.setSnapped(null);

        if (elapsed < motion.nav.trip.duration) {
          raf = requestAnimationFrame(frame);
          return;
        }

        // Arrived: hand the camera back to the regular loop, which will pick
        // the magnet up if the frame has `snap`.
        motion.nav = null;
        frames.setNavigating(false);
        if (worldRef.current) worldRef.current.style.pointerEvents = "";
        motion.scale = 1;
        motion.targetX = motion.goalX = pose.x;
        motion.targetY = motion.goalY = pose.y;
        motion.snapX = null;
        motion.snapY = null;
      }

      // Inertia: the target keeps travelling in the direction of the last
      // movement, losing speed exponentially until it becomes negligible.
      if (!motion.dragging && (motion.vx !== 0 || motion.vy !== 0)) {
        motion.targetX += motion.vx * dt;
        motion.targetY += motion.vy * dt;

        const decay = Math.exp(-dt / INERTIA_TAU);
        motion.vx *= decay;
        motion.vy *= decay;

        if (Math.hypot(motion.vx, motion.vy) < MIN_VELOCITY) {
          motion.vx = 0;
          motion.vy = 0;
        }
      }

      // Keep the camera inside the surface.
      const limit = WORLD_HALF - WORLD_MARGIN;
      if (motion.targetX < -limit) {
        motion.targetX = -limit;
        motion.vx = 0;
      }
      if (motion.targetX > limit) {
        motion.targetX = limit;
        motion.vx = 0;
      }
      if (motion.targetY < -limit) {
        motion.targetY = -limit;
        motion.vy = 0;
      }
      if (motion.targetY > limit) {
        motion.targetY = limit;
        motion.vy = 0;
      }

      // Magnetic snapping to the frames that opted in.
      const snapFrames = frames
        .list()
        .filter((entry) => entry.snap && entry.rect);
      if (snapFrames.length > 0) {
        const rects = snapFrames;
        const halfW = window.innerWidth / 2;
        const halfH = window.innerHeight / 2;

        const nextX = resolveSnap(
          motion.snapX,
          motion.targetX,
          rects.map(({ id, rect }) => ({ id, lo: rect.left, hi: rect.right })),
          halfW,
        );
        const nextY = resolveSnap(
          motion.snapY,
          motion.targetY,
          rects.map(({ id, rect }) => ({ id, lo: rect.top, hi: rect.bottom })),
          halfH,
        );

        // Let a gliding camera "click" into place instead of sliding past.
        if (!motion.dragging) {
          if (nextX && !motion.snapX) motion.vx = 0;
          if (nextY && !motion.snapY) motion.vy = 0;
        }
        // Frames in the same column (or row) share the same edges on one axis,
        // so each axis can pick a different one of them. In a grid, look for
        // the frame that matches both axes and make both agree on it.
        const sameEdges = (id, other, axis) => {
          const a = rects.find((r) => r.id === id)?.rect;
          const b = rects.find((r) => r.id === other)?.rect;
          if (!a || !b) return false;
          const [lo, hi] = axis === "x" ? ["left", "right"] : ["top", "bottom"];
          // Rects are measured (with the camera scale in the way): they can differ
          // by a sub-pixel rounding even when the frames are aligned.
          return Math.abs(a[lo] - b[lo]) < 0.5 && Math.abs(a[hi] - b[hi]) < 0.5;
        };
        if (nextX && nextY && nextX.id !== nextY.id) {
          const match = rects.find(
            ({ id }) =>
              sameEdges(id, nextX.id, "x") && sameEdges(id, nextY.id, "y"),
          );
          if (match) {
            nextX.id = match.id;
            nextY.id = match.id;
          }
        }
        motion.snapX = nextX;
        motion.snapY = nextY;
      } else {
        motion.snapX = null;
        motion.snapY = null;
      }

      // Locked to a frame only when both axes hold the same one.
      frames.setSnapped(
        motion.snapX && motion.snapY && motion.snapX.id === motion.snapY.id
          ? motion.snapX.id
          : null,
      );

      motion.goalX = motion.snapX ? motion.snapX.center : motion.targetX;
      motion.goalY = motion.snapY ? motion.snapY.center : motion.targetY;

      // Smoothed follow of the goal.
      const alpha = 1 - Math.exp(-dt / EASE_TAU);
      motion.x += (motion.goalX - motion.x) * alpha;
      motion.y += (motion.goalY - motion.y) * alpha;

      if (Math.abs(motion.goalX - motion.x) < 0.05) motion.x = motion.goalX;
      if (Math.abs(motion.goalY - motion.y) < 0.05) motion.y = motion.goalY;

      applyTransform(motion.x, motion.y, motion.scale);

      const easing =
        Math.abs(motion.goalX - motion.x) > 0.05 ||
        Math.abs(motion.goalY - motion.y) > 0.05;

      if (
        motion.dragging ||
        motion.nav ||
        motion.intro ||
        motion.vx !== 0 ||
        motion.vy !== 0 ||
        easing
      ) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = 0;
      }
    }

    startLoopRef.current = () => {
      if (raf) return;
      motionRef.current.lastTime = performance.now();
      raf = requestAnimationFrame(frame);
    };

    applyTransform(motionRef.current.x, motionRef.current.y);

    // Run the loop once on mount so the camera can lock onto the frame it
    // starts on (otherwise the snapped state only updates after a first
    // interaction). Frames register before this parent effect runs.
    startLoopRef.current();

    // Lets the loading screen drive an intro zoom: `prepare` puts the camera
    // at the starting zoom right away, `play` makes it ease in to scale 1.
    frames.setIntro({
      prepare(from) {
        motionRef.current.intro = { from, start: Infinity, duration: 1 };
        startLoopRef.current();
      },
      play(duration) {
        const motion = motionRef.current;
        if (!motion.intro) return;
        motion.intro.start = performance.now();
        motion.intro.duration = duration;
        startLoopRef.current();
      },
    });

    // Lets the header buttons send the camera to a frame.
    frames.setNavigator((entry) => {
      const motion = motionRef.current;
      if (motion.dragging || !entry.rect) return;
      // Already there.
      if (frames.getSnapped() === entry.id && !motion.nav) {
        frames.replay(entry.id);
        return;
      }

      const to = {
        x: (entry.rect.left + entry.rect.right) / 2,
        y: (entry.rect.top + entry.rect.bottom) / 2,
      };
      motion.vx = 0;
      motion.vy = 0;
      frames.setNavigating(true);
      // The world slides under a still pointer: without this, the hover
      // states of whatever passes below it flash on and off.
      if (worldRef.current) worldRef.current.style.pointerEvents = "none";
      motion.nav = {
        start: performance.now(),
        trip: createNavigation(
          { x: motion.x, y: motion.y, scale: motion.scale },
          to,
          { width: window.innerWidth, height: window.innerHeight },
        ),
      };
      startLoopRef.current();
    });

    // A resized viewport changes which frames are on screen.
    const onResize = () => frames.refresh();
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      frames.setNavigator(null);
      frames.setIntro(null);
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
  }, [applyTransform, frames]);

  const handlePointerDown = useCallback((event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    // Opt-out for interactive elements living inside a frame.
    // `data-canvas-interactive="touch"`: only for touch (an internal scroller:
    // the finger scrolls it, but the mouse can still drag the canvas).
    const optOut = event.target.closest?.("[data-canvas-interactive]");
    if (
      optOut &&
      !(optOut.dataset.canvasInteractive === "touch" && event.pointerType === "mouse")
    ) {
      return;
    }

    const motion = motionRef.current;
    // The camera is busy travelling: ignore the drag until it arrives.
    if (motion.nav || motion.intro) return;
    motion.dragging = true;
    // Start from where the camera is heading (it may be held by a magnet), so
    // grabbing a snapped frame doesn't make the view jump.
    motion.targetX = motion.goalX;
    motion.targetY = motion.goalY;
    motion.pointerId = event.pointerId;
    motion.startClientX = event.clientX;
    motion.startClientY = event.clientY;
    motion.startTargetX = motion.targetX;
    motion.startTargetY = motion.targetY;
    motion.vx = 0;
    motion.vy = 0;
    motion.samples = [{ t: event.timeStamp, x: event.clientX, y: event.clientY }];

    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    startLoopRef.current();
  }, []);

  const handlePointerMove = useCallback((event) => {
    const motion = motionRef.current;
    if (!motion.dragging || event.pointerId !== motion.pointerId) return;

    const dx = event.clientX - motion.startClientX;
    const dy = event.clientY - motion.startClientY;

    // Dragging to the right moves the world to the right.
    motion.targetX = motion.startTargetX - dx;
    motion.targetY = motion.startTargetY - dy;

    motion.samples.push({
      t: event.timeStamp,
      x: event.clientX,
      y: event.clientY,
    });

    while (
      motion.samples.length > 2 &&
      event.timeStamp - motion.samples[0].t > VELOCITY_WINDOW
    ) {
      motion.samples.shift();
    }
  }, []);

  const endDrag = useCallback((event, withInertia = true) => {
    const motion = motionRef.current;
    if (!motion.dragging) return;
    if (event.pointerId !== undefined && event.pointerId !== motion.pointerId) {
      return;
    }

    const pointerId = motion.pointerId;
    motion.dragging = false;
    motion.pointerId = null;

    if (event.currentTarget.hasPointerCapture?.(pointerId)) {
      event.currentTarget.releasePointerCapture(pointerId);
    }

    // Measure the velocity of the last moments to know how far to glide.
    if (withInertia) {
      const last = motion.samples[motion.samples.length - 1];
      // If the pointer stayed still before release (no move events lately),
      // there is no momentum to carry over.
      const idleTime = last ? event.timeStamp - last.t : Infinity;
      if (last && idleTime <= STOP_THRESHOLD) {
        const cutoff = event.timeStamp - VELOCITY_WINDOW;
        const first = motion.samples.find((sample) => sample.t >= cutoff) ?? last;
        const dt = last.t - first.t;

        if (dt > 0) {
          // Negated: moving the pointer right moves the camera to the left.
          motion.vx = -(last.x - first.x) / dt;
          motion.vy = -(last.y - first.y) / dt;
        }
      }

      if (Math.hypot(motion.vx, motion.vy) < MIN_VELOCITY) {
        motion.vx = 0;
        motion.vy = 0;
      }
    }

    motion.samples = [];
    setIsDragging(false);
    startLoopRef.current();
  }, []);

  return (
    <div
      className={`fixed inset-0 touch-none select-none overflow-hidden bg-neutral-950 ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      } ${className}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => endDrag(event, true)}
      onPointerCancel={(event) => endDrag(event, false)}
      onLostPointerCapture={(event) => endDrag(event, false)}
    >
      {/* World space: the origin (0, 0) is the center of the viewport. */}
      <div
        ref={worldRef}
        className="absolute left-1/2 top-1/2 h-0 w-0 will-change-transform"
        style={{ transform: "translate3d(0px, 0px, 0)" }}
      >
        {/* Grid surface, used as the visual background of the world. */}
        <div
          className="absolute"
          style={{
            left: -WORLD_HALF,
            top: -WORLD_HALF,
            width: WORLD_SIZE,
            height: WORLD_SIZE,
            ...(showGrid
              ? {
                  backgroundImage:
                    "radial-gradient(circle, rgba(255,255,255,0.16) 1px, transparent 1px), radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)",
                  backgroundSize: "160px 160px, 32px 32px",
                }
              : null),
          }}
        />
        <CanvasContext.Provider value={context ?? fallback}>
          {children}
        </CanvasContext.Provider>
      </div>
    </div>
  );
}

export default Canvas;
