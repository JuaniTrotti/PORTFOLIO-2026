/**
 * Shared constants for the canvas world.
 *
 * The world is a big square surface whose center is the origin (0, 0).
 * Coordinates are expressed in "world pixels" and can be negative, so a frame
 * can be placed anywhere around the origin.
 */

/** Size (in world pixels) of each side of the canvas surface. */
export const WORLD_SIZE = 32000;

/** Distance from the world origin to the edge of the surface. */
export const WORLD_HALF = WORLD_SIZE / 2;

/**
 * Margin kept between the camera and the edge of the surface, big enough for
 * the surface to always cover the viewport.
 */
export const WORLD_MARGIN = 4000;

/**
 * Time constant (ms) of the exponential easing that makes the camera follow
 * the pointer while dragging.
 */
export const EASE_TAU = 55;

/** Decay time constant (ms) of the inertia glide after releasing the pointer. */
export const INERTIA_TAU = 320;

/** Minimum velocity (world px per ms) before the inertia is considered over. */
export const MIN_VELOCITY = 0.02;

/** Window (ms) used to measure the pointer velocity on release. */
export const VELOCITY_WINDOW = 100;

/**
 * If the pointer hasn't moved for this long (ms) before being released, it is
 * considered stopped and no inertia is applied.
 */
export const STOP_THRESHOLD = 60;

/** Duration (ms) of each zoom phase (out / in) of a header navigation. */
export const NAV_ZOOM_DURATION = 500;

/** Bounds (ms) of the pan phase of a header navigation. */
export const NAV_PAN_MIN = 600;
export const NAV_PAN_MAX = 1400;

/** Zoom level the camera reaches at most while travelling (1 = no zoom). */
export const NAV_ZOOM_OUT = 0.6;

/** The camera never zooms out further than this while travelling. */
export const NAV_MIN_ZOOM = 0.1;

/** Side (px) of the square minimap. */
export const MINIMAP_SIZE = 240;

/**
 * How much of the world (world px per side) the minimap shows, centered on the
 * camera. Much bigger than a viewport, so the minimap zooms way out.
 */
export const MINIMAP_RANGE = 10000;

/**
 * Minimum amount (px, on both axes) of a frame that has to be inside the
 * viewport for the frame to count as "in view".
 */
export const VISIBLE_MIN_PX = 100;

/**
 * How close (in px) a frame border has to be to the viewport border for the
 * frame to snap to it.
 */
export const SNAP_DISTANCE = 40;

/**
 * How far (in px) the pointer has to drift away from a snapped frame before
 * the magnet lets go. Bigger than {@link SNAP_DISTANCE} to avoid flickering
 * right on the threshold.
 */
export const SNAP_RELEASE_DISTANCE = 60;

/**
 * Spring used to pull the camera to a snapped frame. Slightly underdamped so
 * the frame "clicks" into place instead of sliding.
 */
export const SNAP_SPRING = {
  type: "spring",
  stiffness: 300,
  damping: 30,
  mass: 1,
};

/**
 * Margins of the fixed UI, shared with the content of the frames (reference
 * width 1920px): the side margin, and the top margin (reused at the bottom).
 */
export const UI_MARGIN = "calc(max(0px, (100vw - 1920px) / 2) + min(4.1667vw, 80px))";
export const UI_TOP = 60;
