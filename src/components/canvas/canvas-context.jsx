"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { createCameraStore } from "./camera-store";
import { createFrameStore } from "./frame-store";

export const CanvasContext = createContext(null);

/**
 * Provides the camera store to the canvas and to the UI that reacts to it.
 *
 * The camera is kept outside of the React state on purpose: it changes on
 * every animation frame while panning, and re-rendering the whole tree 60
 * times per second would be wasteful. Only the components that explicitly
 * subscribe to it re-render (see `useCamera`).
 */
export function CanvasProvider({ children }) {
  const value = useMemo(
    () => ({ store: createCameraStore(), frames: createFrameStore() }),
    [],
  );

  return (
    <CanvasContext.Provider value={value}>{children}</CanvasContext.Provider>
  );
}

/**
 * Access to the canvas context (camera store).
 * Must be used inside a `<CanvasProvider>`.
 */
export function useCanvas() {
  const context = useContext(CanvasContext);
  if (!context) {
    throw new Error(
      "useCanvas must be used within a <CanvasProvider> component",
    );
  }
  return context;
}

/**
 * Same as `useCanvas`, but returns `null` instead of throwing when there is
 * no provider. Useful for components that can work standalone.
 */
export function useOptionalCanvas() {
  return useContext(CanvasContext);
}

/**
 * Subscribes to the camera position. Re-renders the caller on every camera
 * change, so only use it on small, isolated pieces of UI (hud, minimap...).
 */
export function useCamera() {
  const { store } = useCanvas();
  return useSyncExternalStore(
    store.subscribe,
    store.getCamera,
    store.getCamera,
  );
}
