"use client";

import { animate } from "motion";
import { useEffect, useRef } from "react";

const RING_SIZE = 30; // outer ring diameter (px)
const DOT_SIZE = 6; // inner dot diameter (px)
const DOT_RANGE = 24; // diameter of the area the dot can travel in (px)
const RING_EASE = 0.12; // slow follower
const DOT_EASE = 0.45; // fast follower
// Elements with this attribute trigger the ripple animation: <button data-cursor="ripple">
const RIPPLE_SELECTOR = '[data-cursor="ripple"]';
// The cursor is dark inside the canvas frames and light everywhere else.
// (`data-cursor-dark` marks fixed UI that sits on the light frames, e.g. the header logo.)
const FRAME_SELECTOR = "[data-canvas-frame], [data-cursor-dark]";
const COLOR_IN_FRAME = "var(--color-primary)";
const COLOR_OUTSIDE = "var(--color-light)";
const RIPPLE_COUNT = 3;
const RIPPLE_DURATION = 1.4; // seconds per ripple
const RIPPLE_SCALE = 1.8; // final scale of each ripple
const IDLE_DELAY = 400; // ms without moving before the ring starts pulsing

export default function Cursor() {
  const ringRef = useRef(null);
  const ringInnerRef = useRef(null);
  const ripplesRef = useRef([]);
  const dotRef = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const ring = ringRef.current;
    const ringInner = ringInnerRef.current;
    const dot = dotRef.current;
    const mouse = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    const dotPos = { x: -100, y: -100 };
    let first = true;
    let raf;
    let idleTimer;
    let pulse = null;
    let hovering = false;
    let insideFrame = false;
    let frameCounter = 0;
    let ripples = [];

    // The stagger is done with timeouts instead of animation `delay`: during a
    // delay the element would sit on its first keyframe (opacity 1) and show
    // up as a stray full-opacity circle.
    let rippleTimers = [];
    const startRipples = () => {
      ripplesRef.current.forEach((el, i) => {
        if (!el) return;
        el.style.opacity = "0";
        rippleTimers.push(
          setTimeout(() => {
            ripples.push(
              animate(
                el,
                { scale: [1, RIPPLE_SCALE], opacity: [1, 0] },
                { duration: RIPPLE_DURATION, ease: "easeOut", repeat: Infinity },
              ),
            );
          }, (i * RIPPLE_DURATION * 1000) / RIPPLE_COUNT),
        );
      });
    };
    const stopRipples = () => {
      rippleTimers.forEach(clearTimeout);
      rippleTimers = [];
      ripples.forEach((a) => a.cancel());
      ripples = [];
      ripplesRef.current.forEach((el) => {
        if (!el) return;
        el.style.opacity = "0";
        el.style.transform = "none";
      });
    };
    // Looks at the element under the pointer: picks the cursor color (dark
    // inside a frame, light outside) and whether the ripples play.
    const sync = (target) => {
      const el = target?.closest ? target : null;
      const inFrame = !!el?.closest(FRAME_SELECTOR);
      if (inFrame !== insideFrame) {
        insideFrame = inFrame;
        ring.style.color = dot.style.color = inFrame
          ? COLOR_IN_FRAME
          : COLOR_OUTSIDE;
      }

      const hit = !!el?.closest(RIPPLE_SELECTOR);
      if (hit === hovering) return;
      hovering = hit;
      if (hit) {
        clearTimeout(idleTimer);
        stopPulse();
        startRipples();
      } else {
        stopRipples();
        armIdle();
      }
    };

    const onOver = (e) => sync(e.target);

    const stopPulse = () => {
      if (!pulse) return;
      pulse.cancel();
      pulse = null;
      animate(ringInner, { scale: 1 }, { duration: 0.2, ease: "easeOut" });
    };
    const startPulse = () => {
      if (pulse || hovering) return;
      pulse = animate(
        ringInner,
        { scale: [1, 1.08, 1] },
        { duration: 1.4, ease: "easeInOut", repeat: Infinity },
      );
    };
    const armIdle = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(startPulse, IDLE_DELAY);
    };

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      stopPulse();
      armIdle();
      if (first) {
        first = false;
        ringPos.x = dotPos.x = mouse.x;
        ringPos.y = dotPos.y = mouse.y;
        ring.style.opacity = dot.style.opacity = "1";
      }
    };
    const onLeave = () => {
      ring.style.opacity = dot.style.opacity = "0";
      first = true;
      clearTimeout(idleTimer);
      stopPulse();
      if (hovering) {
        hovering = false;
        stopRipples();
      }
    };

    const tick = () => {
      ringPos.x += (mouse.x - ringPos.x) * RING_EASE;
      ringPos.y += (mouse.y - ringPos.y) * RING_EASE;

      dotPos.x += (mouse.x - dotPos.x) * DOT_EASE;
      dotPos.y += (mouse.y - dotPos.y) * DOT_EASE;

      // Keep the dot within DOT_RANGE/2 of the ring's center.
      let dx = dotPos.x - ringPos.x;
      let dy = dotPos.y - ringPos.y;
      const max = DOT_RANGE / 2;
      const dist = Math.hypot(dx, dy);
      if (dist > max) {
        dx = (dx / dist) * max;
        dy = (dy / dist) * max;
      }

      ring.style.transform = `translate3d(${ringPos.x - RING_SIZE / 2}px, ${ringPos.y - RING_SIZE / 2}px, 0)`;
      dot.style.transform = `translate3d(${ringPos.x + dx - DOT_SIZE / 2}px, ${ringPos.y + dy - DOT_SIZE / 2}px, 0)`;
      // The camera can move under a still pointer: look again every few frames.
      if (!first && ++frameCounter % 6 === 0) {
        sync(document.elementFromPoint(mouse.x, mouse.y));
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerover", onOver);
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(idleTimer);
      stopPulse();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      stopRipples();
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const base = {
    position: "fixed",
    top: 0,
    left: 0,
    borderRadius: "50%",
    pointerEvents: "none",
    zIndex: 9999,
    opacity: 0,
    color: COLOR_OUTSIDE,
    transition: "opacity 0.2s, color 0.2s",
    willChange: "transform",
  };

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden
        style={{ ...base, width: RING_SIZE, height: RING_SIZE }}
      >
        {Array.from({ length: RIPPLE_COUNT }, (_, i) => (
          <div
            key={i}
            ref={(el) => {
              ripplesRef.current[i] = el;
            }}
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              border: "1px solid currentColor",
              boxSizing: "border-box",
              opacity: 0,
            }}
          />
        ))}
        <div
          ref={ringInnerRef}
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            border: "1px solid currentColor",
            boxSizing: "border-box",
          }}
        />
      </div>
      <div
        ref={dotRef}
        aria-hidden
        style={{ ...base, width: DOT_SIZE, height: DOT_SIZE, background: "currentColor" }}
      />
    </>
  );
}
