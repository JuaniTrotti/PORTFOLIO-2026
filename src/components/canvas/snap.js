import { SNAP_DISTANCE, SNAP_RELEASE_DISTANCE } from "./constants";

/**
 * Magnetic snapping of the camera to the frames that opted in.
 *
 * Works one axis at a time. `lo` / `hi` are the frame edges on that axis
 * (left/right or top/bottom, in world coordinates) and `camera` is the world
 * coordinate shown at the center of the viewport, so the viewport edges sit at
 * `camera - half` and `camera + half`.
 */

/** Distance between the closest pair of matching frame / viewport edges. */
function edgeDistance(lo, hi, camera, half) {
  return Math.min(Math.abs(lo - (camera - half)), Math.abs(hi - (camera + half)));
}

/**
 * Decides whether the camera is snapped on one axis.
 *
 * @param current Previous snap `{ id, center }` for this axis, or `null`.
 * @param raw     Where the camera would be without any magnet.
 * @param edges   `[{ id, lo, hi }]` of the snappable frames on this axis.
 * @param half    Half of the viewport size on this axis.
 * @returns       The snap `{ id, center }` to apply, or `null`.
 */
export function resolveSnap(current, raw, edges, half) {
  // Already snapped: hold until the pointer drifts far enough (hysteresis).
  if (current) {
    const edge = edges.find((candidate) => candidate.id === current.id);
    if (edge && edgeDistance(edge.lo, edge.hi, raw, half) <= SNAP_RELEASE_DISTANCE) {
      return { id: edge.id, center: (edge.lo + edge.hi) / 2 };
    }
  }

  // Otherwise catch the closest frame within range.
  let best = null;
  let bestDistance = SNAP_DISTANCE;
  for (const edge of edges) {
    const distance = edgeDistance(edge.lo, edge.hi, raw, half);
    if (distance <= bestDistance) {
      best = edge;
      bestDistance = distance;
    }
  }

  return best ? { id: best.id, center: (best.lo + best.hi) / 2 } : null;
}
