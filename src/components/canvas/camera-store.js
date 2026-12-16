/**
 * Minimal external store for the canvas camera.
 *
 * The camera is stored outside of the React state on purpose: it changes on
 * every animation frame while panning, and re-rendering the whole tree 60
 * times per second would be wasteful. Components that need to react to camera
 * changes subscribe to it explicitly (see `useCamera`).
 */
export function createCameraStore(initial = { x: 0, y: 0 }) {
  let camera = { x: 0, y: 0, ...initial };
  const listeners = new Set();

  return {
    getCamera() {
      return camera;
    },
    setCamera(next) {
      if (next.x === camera.x && next.y === camera.y) {
        return;
      }
      camera = next;
      for (const listener of listeners) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
