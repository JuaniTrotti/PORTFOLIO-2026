"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useFrameRevealed } from "@/components/canvas";
import {
  FrameScrollContext,
  IntroGateContext,
  SectionRevealContext,
} from "@/components/canvas/layout-context";

// Fast start, soft landing.
const EASE = [0.22, 1, 0.36, 1];

// NOTE: "reduce motion" is deliberately not honored, same as the loader
// (RESPECT_REDUCED_MOTION = false): on Windows, turning off "Animation effects"
// enables it, and the whole site would show up with no animation at all.

// Scroll layout: each element plays its entrance by itself, when it scrolls into
// view (a bit after its top edge shows up), so the page animates as you go.
// The frame-wide delays are shortened to keep only a small stagger between
// elements that appear together.
const SCROLL_ROOT_MARGIN = "0px 0px -12% 0px";
const SCROLL_DELAY_SCALE = 0.5;
const SCROLL_DELAY_MAX = 0.3;

// Going back to hidden is instant: nothing should be seen tearing down.
const INSTANT = { duration: 0 };

/**
 * Drives the entrance of an element: returns `[ref, { show, delay }]`.
 *
 *  - Canvas layout: `show` is "show" while the enclosing frame is "revealed"
 *    (the camera has settled on it), "hidden" otherwise. It replays on every
 *    arrival.
 *  - Scroll layout: `show` becomes "show" once the element itself has entered
 *    the viewport (a single time).
 *
 * Attach `ref` to the element, or to a wrapper that is not transformed.
 */
function useReveal(delay) {
  const ref = useRef(null);
  const scrollLayout = useContext(SectionRevealContext) !== undefined;
  const frameScroll = useContext(FrameScrollContext);
  const frameRevealed = useFrameRevealed();
  const introDone = useContext(IntroGateContext);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    // Scroll layout: watch from the start. Scrolling frame (canvas): only once
    // the camera has settled on it, so the zoomed-out trip does not count as
    // "everything is in view".
    if (!(scrollLayout && introDone) && !(frameScroll && frameRevealed)) return;
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin: SCROLL_ROOT_MARGIN },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [scrollLayout, frameScroll, frameRevealed, introDone]);

  if (frameScroll) {
    return [
      ref,
      { show: frameRevealed && seen ? "show" : "hidden", delay: Math.min(delay * SCROLL_DELAY_SCALE, SCROLL_DELAY_MAX) },
    ];
  }

  if (scrollLayout) {
    return [
      ref,
      {
        show: seen ? "show" : "hidden",
        delay: Math.min(delay * SCROLL_DELAY_SCALE, SCROLL_DELAY_MAX),
      },
    ];
  }
  return [ref, { show: frameRevealed ? "show" : "hidden", delay }];
}

/** Props of the timed entrance. */
function motionProps({ show, delay }, variants, duration) {
  return {
    initial: "hidden",
    animate: show,
    variants,
    transition: show === "show" ? { duration, ease: EASE, delay } : INSTANT,
  };
}

/**
 * Text that slides up from behind a mask (one line at a time).
 * The mask has a bit of vertical room so tall glyphs aren't clipped.
 */
export function MaskedText({ children, delay = 0, className = "" }) {
  const [ref, reveal] = useReveal(delay);
  return (
    // Room on every side: the negative letter-spacing of the titles makes the
    // last glyph stick out of its box, and the mask would cut it.
    <span
      ref={ref}
      className={`block overflow-hidden py-[0.08em] -my-[0.08em] pr-[0.1em] -mr-[0.1em] ${className}`}
    >
      <motion.span
        className="block"
        {...motionProps(reveal, { hidden: { y: "110%" }, show: { y: "0%" } }, 0.9)}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Block revealed from the top down with a clip-path. */
export function ClipReveal({ children, delay = 0, className = "" }) {
  const [ref, reveal] = useReveal(delay);
  return (
    <motion.div
      ref={ref}
      className={className}
      {...motionProps(
        reveal,
        {
          hidden: { clipPath: "inset(0 0 100% 0)" },
          show: { clipPath: "inset(0 0 0% 0)" },
        },
        1.1,
      )}
    >
      {children}
    </motion.div>
  );
}

/** Simple fade + small scale. */
export function FadeIn({ children, delay = 0, className = "" }) {
  const [ref, reveal] = useReveal(delay);
  return (
    <motion.div
      ref={ref}
      className={className}
      {...motionProps(
        reveal,
        { hidden: { opacity: 0, scale: 0.8 }, show: { opacity: 1, scale: 1 } },
        0.7,
      )}
    >
      {children}
    </motion.div>
  );
}

/** Fade + short rise, for blocks of running text. */
export function RiseIn({ children, delay = 0, className = "" }) {
  const [ref, reveal] = useReveal(delay);
  return (
    <motion.div
      ref={ref}
      className={className}
      {...motionProps(
        reveal,
        { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } },
        0.9,
      )}
    >
      {children}
    </motion.div>
  );
}

/** Horizontal line that draws itself from the left. */
export function DrawLine({ delay = 0, className = "" }) {
  const [ref, reveal] = useReveal(delay);
  return (
    <motion.span
      ref={ref}
      aria-hidden
      className={`absolute inset-x-0 top-0 block h-px origin-left bg-accent ${className}`}
      {...motionProps(
        reveal,
        { hidden: { scaleX: 0 }, show: { scaleX: 1 } },
        1,
      )}
    />
  );
}

/** Block that slides up from below its own height. */
export function SlideUp({ children, delay = 0, className = "", style }) {
  const [ref, reveal] = useReveal(delay);
  return (
    <motion.div
      ref={ref}
      className={className}
      {...motionProps(
        reveal,
        { hidden: { y: "100%" }, show: { y: "0%" } },
        1,
      )}
      style={style}
    >
      {children}
    </motion.div>
  );
}
