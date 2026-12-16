"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Canvas,
  CanvasHeader,
  CanvasMinimap,
  CanvasOverlay,
  CanvasProvider,
  LayoutContext,
  useGoToFrame,
  useIntroDone,
  useIsScrollLayout,
} from "@/components/canvas";
import { IntroGateContext } from "@/components/canvas/layout-context";
import { Loader } from "@/components/loader/Loader";
import { HomeFrame } from "@/components/home/HomeFrame";
// "What I do" section is hidden until it is finished.
// import { WhatIDoFrame } from "@/components/whatido/WhatIDoFrame";
// import { WhatIDoCellsFrame } from "@/components/whatido/WhatIDoCellsFrame";
import { WorksFrame } from "@/components/works/WorksFrame";
import { AboutFrame } from "@/components/about/AboutFrame";
import { ContactFrame } from "@/components/contact/ContactFrame";
import { ProjectFrame } from "@/components/project/ProjectFrame";
import { PROJECTS } from "@/data/projects";
import { ScrollHeader } from "./ScrollHeader";
import { ScrollFooter } from "./ScrollFooter";

// The world is a tree (frame centers, world px): Home is the root, Works / About /
// Contact hang from it, and the projects hang from Works.
const GAP_X = 3200;
const GAP_Y = 2000;
const HOME = { x: 0, y: 0 };
const WORKS = { x: -GAP_X, y: GAP_Y };
const ABOUT = { x: 0, y: GAP_Y };
const CONTACT = { x: GAP_X, y: GAP_Y };
const projectPosition = (i, count) => ({
  x: WORKS.x + (i - (count - 1) / 2) * GAP_X,
  y: WORKS.y + GAP_Y,
});

const SCROLL_ITEMS = [
  { label: "Home", frame: "home" },
  { label: "About", frame: "about" },
  { label: "Works", frame: "works" },
  { label: "Contact", frame: "contact" },
];

/**
 * The site has two layouts built from the same frames:
 *  - Canvas (desktop): the infinite 2D canvas with its header and loader.
 *  - Scroll (below the `md` breakpoint): a normal vertical page, one section
 *    per frame, with a simple header menu.
 *
 * The layout is only known on the client, so nothing is rendered until then.
 */
export function Site() {
  const scroll = useIsScrollLayout();
  if (scroll === null) return null;
  return scroll ? <ScrollSite /> : <CanvasSite />;
}

/**
 * Arriving with a hash (`/#works`, e.g. from "Back to works" on a project
 * page): once the intro is over, travel to that frame.
 */
function HashTarget() {
  const introDone = useIntroDone();
  const goToFrame = useGoToFrame();
  useEffect(() => {
    if (!introDone) return;
    const target = window.location.hash.slice(1);
    if (target) goToFrame(target);
  }, [introDone, goToFrame]);
  return null;
}

function CanvasSite() {
  return (
    <CanvasProvider>
      <HashTarget />
      {/* The world: a huge pannable surface that fills the viewport. */}
      <Canvas>
        <HomeFrame />
        {/* TODO: re-enable when the "What I do" section is finished.
        <WhatIDoFrame />
        <WhatIDoCellsFrame />
        */}
        <WorksFrame {...WORKS} />

        <AboutFrame {...ABOUT} />

        <ContactFrame {...CONTACT} />

        {/* One frame per project, hanging from Works. */}
        {PROJECTS.map((project, i) => (
          <ProjectFrame
            key={project.id}
            project={project}
            next={PROJECTS[(i + 1) % PROJECTS.length]}
            {...projectPosition(i, PROJECTS.length)}
          />
        ))}
      </Canvas>

      {/* The static layer: always locked to the viewport. */}
      <CanvasOverlay>
        <CanvasHeader
          items={[
            { label: "Home", frame: "home" },
            { label: "Works", frame: "works" },
            // TODO: re-enable with the "What I do" frames.
            // { label: "What I do", frame: "what-i-do" },
            // { label: "What I do (cells)", frame: "what-i-do-cells" },
            { label: "About", frame: "about" },
            { label: "Contact", frame: "contact" },
          ]}
        />
        {/* Map of the tree: only visible while the camera is free. */}
        <CanvasMinimap />
        {/* Debug UI (hidden for production): CanvasCoordinates. */}
      </CanvasOverlay>

      {/* Loading screen: grid reveal + intro zoom. */}
      <Loader />
    </CanvasProvider>
  );
}

function ScrollSite() {
  // Entrance animations wait for the loading screen.
  const [introDone, setIntroDone] = useState(false);
  const finishIntro = useCallback(() => setIntroDone(true), []);

  // Arriving with a hash (`/#works`): jump to that section.
  useEffect(() => {
    const target = window.location.hash.slice(1);
    if (target) document.getElementById(target)?.scrollIntoView();
  }, []);

  return (
    <LayoutContext.Provider value="scroll">
      <IntroGateContext.Provider value={introDone}>
        <ScrollHeader items={SCROLL_ITEMS} />
        {/* The page scrolls inside this layer: the body itself is locked for the canvas. */}
        <main className="fixed inset-0 overflow-x-hidden overflow-y-auto overscroll-contain bg-light">
          <HomeFrame />
          <AboutFrame />
          <WorksFrame />
          <ContactFrame />
          <ScrollFooter items={SCROLL_ITEMS} />
        </main>
        <Loader onDone={finishIntro} />
      </IntroGateContext.Provider>
    </LayoutContext.Provider>
  );
}

export default Site;
