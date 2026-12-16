"use client";

import { CanvasFrame, useFrameInView } from "@/components/canvas";
import { FrameScrollContext } from "@/components/canvas/layout-context";
import { ProjectContent } from "./ProjectPage";

/**
 * A project as a frame of the canvas (name: `work-<slug>`), like the other
 * pages. The content is the project template, scrolling inside the frame.
 *
 * @param project  Project data (see `src/data/projects.js`).
 * @param next     The project that follows (for the "Next project" link).
 * @param x        World X (center of the frame).
 * @param y        World Y (center of the frame).
 */
export function ProjectFrame({ project, next, x, y }) {
  return (
    <CanvasFrame
      x={x}
      y={y}
      snap
      name={`work-${project.slug}`}
      className="bg-light text-primary"
      style={{
        "--m": "calc(max(0px, (100vw - 1920px) / 2) + min(4.1667vw, 80px))",
      }}
    >
      <FrameBody project={project} next={next} />
    </CanvasFrame>
  );
}

/**
 * Only mounted while the frame is on screen: there are a dozen of them in the
 * world, and leaving it resets the scroll and the entrance animations.
 */
function FrameBody({ project, next }) {
  const inView = useFrameInView();
  if (!inView) return null;
  return (
    <FrameScrollContext.Provider value>
      {/* Internal scroll. `data-canvas-interactive="touch"` keeps the canvas from
          starting a touch drag here (the mouse can still drag the frame away); `touch-pan-y` lets touch scroll the page. */}
      <div
        data-canvas-interactive="touch"
        className="h-full w-full touch-pan-y overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <ProjectContent project={project} next={next} />
      </div>
    </FrameScrollContext.Provider>
  );
}

export default ProjectFrame;
