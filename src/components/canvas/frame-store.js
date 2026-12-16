import { VISIBLE_MIN_PX } from "./constants";

/**
 * Registry of the frames placed in the world.
 *
 * It keeps, for every frame, its rect in world coordinates (measured only when
 * the frame mounts or resizes, never per animation frame) and whether it is
 * currently on screen. The canvas uses the rects for magnetic snapping and
 * feeds the camera position to compute visibility, without re-rendering
 * anything: only the components subscribed to a value that actually changed
 * re-render (see `useFrameInView` and `useFrames`).
 *
 * A frame counts as "in view" when at least `VISIBLE_MIN_PX` of it is inside
 * the viewport on both axes (or the whole frame, if it is smaller than that).
 */
export function createFrameStore() {
  const entries = new Map();
  const listeners = new Set();
  const camera = { x: 0, y: 0, scale: 1 };

  // Set by the canvas: runs the camera trip to a frame.
  let navigator = null;

  // Set by the canvas: `{ prepare(fromScale), play(durationMs) }` for the
  // intro zoom of the loading screen.
  let intro = null;

  // True once the intro zoom has finished (content entrance animations wait
  // for it).
  let introDone = false;

  // Immutable snapshot, replaced only when something visible changes so it can
  // be used with `useSyncExternalStore`.
  let snapshot = [];

  // Id of the frame the camera is currently locked to (snapped on both axes).
  let snappedId = null;

  // Frames whose entrance animations should be showing: the camera has
  // settled on them (intro / travel finished). Cleared when a trip to it starts
  // or the frame leaves the screen, so the animations play again next time.
  const revealed = new Set();
  let navigating = false;

  // Sticky: becomes true the first time the user leaves a frame (after the
  // intro). The frames' name labels only show from then on.
  let hasLeft = false;

  function reveal(id) {
    if (revealed.has(id)) return;
    revealed.add(id);
    notify();
  }

  function notify() {
    for (const listener of listeners) listener();
  }

  function emit() {
    snapshot = Array.from(entries.values()).map((entry) => ({
      id: entry.id,
      name: entry.name,
      inView: entry.inView,
      rect: entry.rect,
    }));
    notify();
  }

  function overlap(lo, hi, viewLo, viewHi) {
    return Math.min(hi, viewHi) - Math.max(lo, viewLo);
  }

  function computeInView(rect) {
    if (!rect || typeof window === "undefined") return false;

    // While zoomed out the viewport covers more of the world.
    const halfW = window.innerWidth / 2 / camera.scale;
    const halfH = window.innerHeight / 2 / camera.scale;
    const w = overlap(rect.left, rect.right, camera.x - halfW, camera.x + halfW);
    const h = overlap(rect.top, rect.bottom, camera.y - halfH, camera.y + halfH);

    const needW = Math.min(VISIBLE_MIN_PX, rect.right - rect.left);
    const needH = Math.min(VISIBLE_MIN_PX, rect.bottom - rect.top);
    return w >= needW && h >= needH;
  }

  /** Recomputes the visibility of every frame. Returns true if any changed. */
  function refresh() {
    let changed = false;
    for (const entry of entries.values()) {
      const inView = computeInView(entry.rect);
      if (inView !== entry.inView) {
        entry.inView = inView;
        changed = true;
      }
      if (!inView && revealed.delete(entry.id)) changed = true;
    }
    return changed;
  }

  return {
    /**
     * Registers (or replaces) a frame.
     * `getRect()` returns `{ left, top, right, bottom }` in world coordinates.
     */
    register(id, { name, snap, getRect }) {
      entries.set(id, { id, name, snap, getRect, rect: null, inView: false });
      this.measure(id);
    },

    /** Removes a frame from the registry. */
    unregister(id) {
      if (snappedId === id) snappedId = null;
      if (entries.delete(id)) emit();
    },

    /** Measures a frame again (mount, resize, new position...). */
    measure(id) {
      const entry = entries.get(id);
      if (!entry) return;
      entry.rect = entry.getRect();
      refresh();
      emit();
    },

    /** Tells the store where the camera is. Cheap: no DOM reads. */
    setCamera(x, y, scale = 1) {
      camera.x = x;
      camera.y = y;
      camera.scale = scale;
      if (refresh()) emit();
    },

    /** Same camera, but the viewport changed size. */
    refresh() {
      if (refresh()) emit();
    },

    /** All the registered frames (live entries, with their cached `rect`). */
    list() {
      return Array.from(entries.values());
    },

    /** Called by the canvas: how to travel to a frame (or null to clear). */
    setNavigator(fn) {
      navigator = fn;
    },

    /** Called by the canvas: the intro zoom controller (or null to clear). */
    setIntro(controller) {
      intro = controller;
    },

    /** Marks the intro as finished (or not). */
    setIntroDone(value) {
      if (value === introDone) return;
      introDone = value;
      if (introDone && snappedId && !navigating) revealed.add(snappedId);
      notify();
    },

    /** Whether the user has already left a frame once (after the intro). */
    hasLeftFrame() {
      return hasLeft;
    },

    isIntroDone() {
      return introDone;
    },

    /** Intro zoom controller `{ prepare, play }`, or null if no canvas. */
    getIntro() {
      return intro;
    },

    /** Travels the camera to a frame, looked up by `name` (or id). */
    navigate(nameOrId) {
      const entry = Array.from(entries.values()).find(
        (candidate) => candidate.name === nameOrId || candidate.id === nameOrId,
      );
      if (entry && navigator) navigator(entry);
    },

    /** Called by the canvas: the frame the camera is locked to, or null. */
    setSnapped(id) {
      if (id === snappedId) return;
      if (snappedId && !id && introDone) hasLeft = true;
      snappedId = id;
      if (id && introDone && !navigating) revealed.add(id);
      notify();
    },

    /** Id of the frame the camera is locked to, or null while free. */
    getSnapped() {
      return snappedId;
    },

    /**
     * Called by the canvas when a trip starts / ends. On start, every frame
     * but the current one is reset right away (the destination included, so it
     * plays again on arrival); the current one resets once it leaves the
     * screen. Nothing is left tearing down if you click again quickly.
     */
    setNavigating(value) {
      if (value === navigating) return;
      navigating = value;
      if (!value) return;
      if (introDone) hasLeft = true;
      let changed = false;
      for (const id of Array.from(revealed)) {
        if (id !== snappedId) {
          revealed.delete(id);
          changed = true;
        }
      }
      if (changed) notify();
    },

    /** Plays the entrance animations of a frame again (already there). */
    replay(id) {
      if (!revealed.delete(id)) return;
      notify();
      setTimeout(() => {
        if (snappedId === id && !navigating) reveal(id);
      }, 60);
    },

    /** Whether the entrance animations of the frame should be showing. */
    isRevealed(id) {
      return revealed.has(id);
    },

    isInView(id) {
      return entries.get(id)?.inView ?? false;
    },

    /** Stable `[{ id, name, inView, rect }]` snapshot for React. */
    getSnapshot() {
      return snapshot;
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
