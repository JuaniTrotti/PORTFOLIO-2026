"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useOptionalCanvas } from "./canvas-context";
import { FrameContext, useFrameRevealed, useHasLeftFrame } from "./frame-context";
import { SectionRevealContext, useLayout } from "./layout-context";

/**
 * A "frame" of the canvas: a rectangular area placed at a given position of
 * the world, like an artboard in Figma.
 *
 * The frame is just a container: you can build any UI inside it.
 *
 * @param x       World X coordinate. With `center` (default) it is the center
 *                of the frame, otherwise its top-left corner.
 * @param y       World Y coordinate. With `center` (default) it is the center
 *                of the frame, otherwise its top-left corner.
 * @param width   Frame width. Any CSS length. Defaults to the viewport width.
 * @param height  Frame height. Any CSS length. Defaults to the viewport height.
 * @param center  Position the frame by its center instead of its top-left corner.
 * @param snap    Magnetic snapping: when a frame edge gets within 40px of the
 *                matching viewport edge, the camera snaps to center the frame
 *                (per axis). Meant for frames that fill the viewport.
 * @param name    Label shown in the debug list. Defaults to a generated id.
 *                Also the `id` of the section in the scroll layout (anchor).
 * @param scrollClassName  Extra classes used only in the scroll layout.
 *
 * In the scroll layout (mobile) the frame is just a <section> in the normal
 * flow: position and size props are ignored, and the section reveals its
 * entrance animations when it scrolls into view.
 *
 * Inside the frame, `useFrameInView()` tells whether it is on screen (at least
 * 100px of it visible), to mount / unmount animations.
 */
export function CanvasFrame({
  x = 0,
  y = 0,
  width = "100vw",
  height = "100vh",
  center = true,
  snap = false,
  name,
  children,
  className = "",
  scrollClassName = "",
  style,
  ...rest
}) {
  const layout = useLayout();
  const frames = useOptionalCanvas()?.frames;
  const id = useId();
  const frameName = name ?? id;
  const elementRef = useRef(null);

  // Every frame is registered: the store tracks whether it is on screen, and
  // `snap` only decides if it also attracts the camera.
  useEffect(() => {
    if (!frames) return;

    // Rect in world coordinates, measured against the world element (the
    // offset parent) so the current camera transform cancels out.
    frames.register(id, {
      name: frameName,
      snap,
      getRect() {
        const element = elementRef.current;
        const world = element?.offsetParent;
        if (!element || !world) return null;
        const rect = element.getBoundingClientRect();
        const origin = world.getBoundingClientRect();
        // The world can be scaled (intro / navigation zoom): undo it so the
        // rect is always in world pixels, whatever the camera zoom is.
        const k = element.offsetWidth ? rect.width / element.offsetWidth : 1;
        return {
          left: (rect.left - origin.left) / k,
          top: (rect.top - origin.top) / k,
          right: (rect.right - origin.left) / k,
          bottom: (rect.bottom - origin.top) / k,
        };
      },
    });

    // Sizes can depend on the viewport (vw / vh): measure again on resize.
    const observer = new ResizeObserver(() => frames.measure(id));
    observer.observe(elementRef.current);

    return () => {
      observer.disconnect();
      frames.unregister(id);
    };
  }, [frames, id, frameName, snap]);

  // Position / size props changed.
  useEffect(() => {
    frames?.measure(id);
  }, [frames, id, x, y, width, height, center]);

  const transform = [
    center ? "translate(-50%, -50%)" : null,
    style?.transform ?? null,
  ]
    .filter(Boolean)
    .join(" ");

  if (layout === "scroll") {
    return (
      <ScrollSection
        id={frameName}
        className={`${className} ${scrollClassName}`}
        style={style}
        {...rest}
      >
        {children}
      </ScrollSection>
    );
  }

  return (
    <div
      ref={elementRef}
      data-canvas-frame
      className={`absolute ${className}`}
      style={{
        left: x,
        top: y,
        width,
        height,
        ...style,
        ...(transform ? { transform } : null),
      }}
      {...rest}
    >
      <FrameContext.Provider value={id}>
        {children}
        <FrameLabel name={frameName} />
      </FrameContext.Provider>
    </div>
  );
}

/**
 * A frame in the scroll layout: a regular section that tells its children
 * (through `SectionRevealContext`) when it has entered the viewport.
 */
function ScrollSection({ id, className, style, children, ...rest }) {
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      // A tall section only needs a part of it on screen to start.
      { threshold: 0.15 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id={id}
      data-canvas-frame
      className={`relative ${className}`}
      style={style}
      {...rest}
    >
      <SectionRevealContext.Provider value={revealed}>{children}</SectionRevealContext.Provider>
    </section>
  );
}

/**
 * The frame's name, centered, in the title typography. Visible while the frame
 * is not "entered" (zoomed out, travelling); it fades out once the camera
 * settles on it. It stays hidden until the user leaves a frame for the first
 * time, so the loading animation does not show it.
 */
function FrameLabel({ name }) {
  const revealed = useFrameRevealed();
  const hasLeft = useHasLeftFrame();
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center"
      style={{ opacity: revealed || !hasLeft ? 0 : 1, transition: "opacity 0.4s" }}
    >
      <span className="font-arimo text-[min(8.3333vw,120px)] leading-[0.9] font-bold tracking-[-0.05em] whitespace-nowrap text-primary uppercase">
        {String(name).replace(/[-_]+/g, " ")}
      </span>
    </div>
  );
}

export default CanvasFrame;
