"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Fills its (relatively positioned) parent with a rotatable 3D model.
 * `src` is the public URL of a `.glb`.
 */
export function ModelViewer({ src, label = "3D model. Drag to rotate." }) {
  const ref = useRef(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let dispose;
    let cancelled = false;
    const fail = (error) => {
      console.error(error);
      if (!cancelled) setStatus("error");
    };

    import("./model-viewer")
      .then(({ createModelViewer }) => {
        if (cancelled) return;
        dispose = createModelViewer(ref.current, src, {
          onLoad: () => setStatus("ready"),
          onError: fail,
        });
      })
      .catch(fail);

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [src]);

  return (
    // `data-canvas-interactive`: dragging here rotates the model instead of
    // moving the canvas.
    <div
      ref={ref}
      role="img"
      aria-label={label}
      data-canvas-interactive
      className="absolute inset-0 cursor-grab active:cursor-grabbing"
    >
      {status !== "ready" && (
        <p className="absolute inset-0 flex items-center justify-center p-4 text-center font-mono text-[11px] uppercase tracking-[0.04em] text-primary/70">
          {status === "error" ? "The 3D model could not be loaded." : "Loading 3D model…"}
        </p>
      )}
    </div>
  );
}

export default ModelViewer;
