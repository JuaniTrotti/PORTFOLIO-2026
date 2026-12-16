"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

/**
 * How the site is laid out:
 *  - "canvas": the infinite 2D canvas (desktop).
 *  - "scroll": a normal vertical page (mobile). The same frames are rendered
 *    as stacked sections (see `CanvasFrame`).
 */
export const LayoutContext = createContext("canvas");

export function useLayout() {
  return useContext(LayoutContext);
}

/**
 * In the scroll layout every frame is a <section> that provides, to its
 * children, whether it has entered the viewport (`true` / `false`). The
 * entrance animations (`useFrameRevealed`) read it.
 */
export const SectionRevealContext = createContext(undefined);

/**
 * Canvas layout: a frame whose content scrolls inside it (a project frame).
 * Its entrance animations wait for the camera to settle on the frame and then
 * play per element, as each one scrolls into view.
 */
export const FrameScrollContext = createContext(false);

/**
 * Scroll layout: `false` while the loading screen is on, so the entrance
 * animations wait for it to end. Always `true` in the canvas.
 */
export const IntroGateContext = createContext(true);

// Matches Tailwind's `md` breakpoint: below it the scroll layout is used, so
// the `md:` / `max-md:` classes of the frames line up with the layout.
export const SCROLL_QUERY = "(max-width: 767px)";

function subscribe(onChange) {
  const media = window.matchMedia(SCROLL_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * `true` for the scroll layout, `false` for the canvas, `null` on the server
 * and during hydration (the layout is not known yet).
 */
export function useIsScrollLayout() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(SCROLL_QUERY).matches,
    () => null,
  );
}

