import {
  NAV_MIN_ZOOM,
  NAV_PAN_MAX,
  NAV_PAN_MIN,
  NAV_ZOOM_DURATION,
  NAV_ZOOM_OUT,
} from "./constants";

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const clamp01 = (t) => Math.min(Math.max(t, 0), 1);

/**
 * Builds the camera trip used by the header buttons: zoom out, pan until the
 * destination is centered, zoom back in.
 *
 * @param from      `{ x, y, scale }` current camera.
 * @param to        `{ x, y }` world point to end up centered on.
 * @param viewport  `{ width, height }` of the viewport in px.
 * @returns         `{ duration, at(t) }`, where `at(ms)` gives the camera pose
 *                  `{ x, y, scale }` after `ms` milliseconds.
 */
export function createNavigation(from, to, viewport) {
  const dx = Math.abs(to.x - from.x);
  const dy = Math.abs(to.y - from.y);
  const distance = Math.hypot(dx, dy);

  // Zoom out far enough to see both the origin and the destination, but
  // always a noticeable amount, even for short trips.
  const fit =
    0.9 *
    Math.min(
      viewport.width / (dx + viewport.width),
      viewport.height / (dy + viewport.height),
    );
  const zoom = Math.max(NAV_MIN_ZOOM, Math.min(fit, NAV_ZOOM_OUT, from.scale));

  const panDuration = Math.min(
    Math.max(NAV_PAN_MIN + distance * 0.12, NAV_PAN_MIN),
    NAV_PAN_MAX,
  );
  const duration = NAV_ZOOM_DURATION * 2 + panDuration;

  // Zoom is interpolated geometrically so it feels even at any scale.
  const lerpScale = (a, b, e) => a * Math.pow(b / a, e);

  return {
    duration,
    at(ms) {
      if (ms < NAV_ZOOM_DURATION) {
        const e = easeInOutCubic(clamp01(ms / NAV_ZOOM_DURATION));
        return { x: from.x, y: from.y, scale: lerpScale(from.scale, zoom, e) };
      }

      if (ms < NAV_ZOOM_DURATION + panDuration) {
        const e = easeInOutCubic(clamp01((ms - NAV_ZOOM_DURATION) / panDuration));
        return {
          x: from.x + (to.x - from.x) * e,
          y: from.y + (to.y - from.y) * e,
          scale: zoom,
        };
      }

      const e = easeInOutCubic(
        clamp01((ms - NAV_ZOOM_DURATION - panDuration) / NAV_ZOOM_DURATION),
      );
      return { x: to.x, y: to.y, scale: lerpScale(zoom, 1, e) };
    },
  };
}
