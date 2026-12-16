"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import { useCanvas, useOptionalCanvas } from "./canvas-context";
import { SectionRevealContext, useLayout } from "./layout-context";

/** Provided by every `CanvasFrame` to its children: the id of the frame. */
export const FrameContext = createContext(null);

// Stand-in store for the scroll layout, where there is no canvas.
const NO_STORE = { subscribe: () => () => {} };

/**
 * Whether the enclosing `CanvasFrame` is on screen (at least 100px of it
 * inside the viewport). Use it to mount / unmount animations:
 *
 *   const inView = useFrameInView();
 *   return inView ? <HeavyAnimation /> : null;
 *
 * Only re-renders when the value flips, not while panning.
 * (Canvas layout only.)
 */
export function useFrameInView() {
  const id = useContext(FrameContext);
  const { frames } = useCanvas();
  if (id === null) {
    throw new Error("useFrameInView must be used inside a <CanvasFrame>");
  }

  return useSyncExternalStore(
    frames.subscribe,
    () => frames.isInView(id),
    () => false,
  );
}

/**
 * Whether the entrance animations of the enclosing `CanvasFrame` should be
 * showing.
 *  - Canvas layout: true once the camera has settled on it (intro or travel
 *    finished, i.e. after the zoom in), false again when a trip starts or the
 *    frame leaves the screen. So the animations replay every time you arrive.
 *  - Scroll layout: true once the section has entered the viewport.
 */
export function useFrameRevealed() {
  const id = useContext(FrameContext);
  const canvas = useOptionalCanvas();
  const sectionRevealed = useContext(SectionRevealContext);
  const frames = canvas?.frames;
  const canvasRevealed = useSyncExternalStore(
    frames ? frames.subscribe : NO_STORE.subscribe,
    () => (frames && id !== null ? frames.isRevealed(id) : false),
    () => false,
  );
  return sectionRevealed ?? canvasRevealed;
}

/**
 * Returns `goToFrame(nameOrId)`.
 *  - Canvas layout: zooms the camera out, travels to the frame and zooms back
 *    in, from wherever the camera is.
 *  - Scroll layout: scrolls to the section with that name.
 */
export function useGoToFrame() {
  const layout = useLayout();
  const canvas = useOptionalCanvas();
  if (layout === "scroll" || !canvas) {
    return scrollToSection;
  }
  return canvas.frames.navigate;
}

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

let cancelScroll = null;

/** The closest ancestor that scrolls (the window if there is none). */
function scrollParent(element) {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (/(auto|scroll)/.test(overflowY) && node.scrollHeight > node.clientHeight) return node;
  }
  return null;
}

/**
 * Scroll to the section whose `name` is `name`, with our own animation: the
 * native `behavior: "smooth"` is skipped by browsers when the OS has
 * animations turned off, and then it jumps. Longer trips take longer; touching
 * or wheeling the page stops it.
 */
export function scrollToSection(name) {
  const target = document.getElementById(name);
  if (!target) return;
  const parent = scrollParent(target);
  const scroller = parent ?? document.scrollingElement;
  const parentTop = parent ? parent.getBoundingClientRect().top : 0;
  const from = scroller.scrollTop;
  const to = Math.max(0, from + target.getBoundingClientRect().top - parentTop);
  const distance = Math.abs(to - from);
  if (distance < 2) return;

  cancelScroll?.();
  const duration = Math.min(1600, Math.max(600, 500 + distance * 0.15));
  const start = performance.now();
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("keydown", stop);
    cancelScroll = null;
  };
  const step = (now) => {
    const t = Math.min((now - start) / duration, 1);
    scroller.scrollTop = from + (to - from) * easeInOutCubic(t);
    if (t < 1) frame = requestAnimationFrame(step);
    else stop();
  };
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("keydown", stop);
  cancelScroll = stop;
  frame = requestAnimationFrame(step);
}

/**
 * `true` once the loading screen and its intro zoom are over. Use it to start
 * the entrance animations of the content.
 */
export function useIntroDone() {
  const { frames } = useCanvas();
  return useSyncExternalStore(
    frames.subscribe,
    frames.isIntroDone,
    () => false,
  );
}

/** `true` (and stays true) once the user has left a frame for the first time. */
export function useHasLeftFrame() {
  const { frames } = useCanvas();
  return useSyncExternalStore(frames.subscribe, frames.hasLeftFrame, () => false);
}

/** Id of the frame the camera is locked to (snapped), or `null` while free. */
export function useSnappedFrame() {
  const { frames } = useCanvas();
  return useSyncExternalStore(
    frames.subscribe,
    frames.getSnapped,
    () => null,
  );
}

/** `[{ id, name, inView }]` of every frame. Meant for debug UI. */
export function useFrames() {
  const { frames } = useCanvas();
  return useSyncExternalStore(
    frames.subscribe,
    frames.getSnapshot,
    frames.getSnapshot,
  );
}
