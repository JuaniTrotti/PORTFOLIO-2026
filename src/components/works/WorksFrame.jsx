"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { CanvasFrame, useFrameRevealed, useGoToFrame, useLayout } from "@/components/canvas";
import { DrawLine, MaskedText } from "@/components/home/reveal";
import { Photo } from "@/components/project/ProjectMedia";
import { CATEGORIES, CATEGORY_LABEL, PROJECTS } from "@/data/projects";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

// Size of the hover photo (the real images should follow this ratio).
const PREVIEW_SIZE = "min(26vw, 480px)";
const PREVIEW_RATIO = "4 / 3";

/**
 * "My works" frame.
 *
 * Title + logo like the other frames, a category filter and, below it, the
 * list of projects. The list scrolls on its own (inside the frame) and each
 * row shows a photo centered on the cursor while hovered.
 */
export function WorksFrame({ x = -3200, y = 2000 }) {
  const [category, setCategory] = useState(null); // null = all
  const [hovered, setHovered] = useState(null);
  const scrollerRef = useRef(null);

  const projects = category
    ? PROJECTS.filter((p) => p.categories.includes(category))
    : PROJECTS;

  const changeCategory = (next) => {
    setCategory(next);
    setHovered(null);
    scrollerRef.current?.scrollTo({ top: 0 });
  };

  return (
    <CanvasFrame
      x={x}
      y={y}
      snap
      name="works"
      className="bg-light text-primary"
      style={{
        "--m": "calc(max(0px, (100vw - 1920px) / 2) + min(4.1667vw, 80px))",
      }}
    >
      <div className="relative h-full w-full overflow-hidden max-md:h-auto max-md:overflow-visible max-md:pt-24 max-md:pb-12">
        {/* Title (h2 for SEO) + logo, inside the margins. */}
        <div
          className="absolute top-[60px] flex justify-between max-md:static max-md:px-[var(--m)]"
          style={{ left: "var(--m)", right: "var(--m)" }}
        >
          <h2 className="relative font-arimo font-bold text-primary leading-[0.9] tracking-[-0.05em] whitespace-nowrap text-[min(8.3333vw,120px)] max-md:text-[13vw]">
            <MaskedText>MY WORKS</MaskedText>
          </h2>
        </div>

        {/* Under the title: filter + scrolling list. */}
        <div
          className="absolute inset-x-0 bottom-0 top-[calc(60px+0.9*min(8.3333vw,120px)+4vh)] flex flex-col max-md:static max-md:mt-6"
        >
          <div
            className="relative z-20 shrink-0 pb-[2.5vh] max-md:pb-4"
            style={{ paddingInline: "var(--m)" }}
          >
            <CategorySelect
              value={category}
              onChange={changeCategory}
              count={(id) =>
                id ? PROJECTS.filter((p) => p.categories.includes(id)).length : PROJECTS.length
              }
            />
          </div>

          {/* Internal scroll. `data-canvas-interactive` keeps the canvas from
              starting a drag here; `touch-pan-y` lets touch scroll the list. */}
          <div
            ref={scrollerRef}
            data-canvas-interactive
            className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain [scrollbar-width:none] max-md:overflow-visible [&::-webkit-scrollbar]:hidden"
          >
            <ul style={{ paddingInline: "var(--m)" }}>
              {projects.map((project, i) => (
                <ProjectRow
                  key={project.id}
                  project={project}
                  number={String(i + 1).padStart(2, "0")}
                  index={i}
                  onHover={setHovered}
                />
              ))}
            </ul>
            <ComingSoon index={projects.length} />
            {projects.length === 0 && (
              <p
                className="font-inter text-[min(24px,2.4vh)] tracking-[-0.03em]"
                style={{ paddingInline: "var(--m)" }}
              >
                No projects in this category yet.
              </p>
            )}
          </div>
        </div>
      </div>

      <HoverPreview project={hovered} />
    </CanvasFrame>
  );
}

/** Sign at the end of the list while the rest of the projects are being prepared. */
function ComingSoon({ index = 0 }) {
  const delay = 0.5 + Math.min(index, 8) * 0.08;
  return (
    <div
      className="relative flex items-center justify-between gap-6 py-6 font-inter leading-none font-semibold tracking-[-0.05em] text-primary/40 max-md:flex-col max-md:items-start max-md:gap-3"
      style={{ marginInline: "var(--m)", marginBottom: "var(--m)" }}
    >
      <DrawLine delay={delay - 0.1} />
      <MaskedText delay={delay}>
        <span className="block text-[min(48px,4.4vh)] max-md:text-[8vw]">More projects coming soon</span>
      </MaskedText>
      <MaskedText delay={delay}>
        <span className="block font-mono text-[11px] font-normal uppercase tracking-[0.04em] md:text-[clamp(10px,0.75vw,13px)]">
          (In progress)
        </span>
      </MaskedText>
    </div>
  );
}

/** One row of the list, same look as the home menu. */
function ProjectRow({ project, number, index, onHover }) {
  const layout = useLayout();
  const goToFrame = useGoToFrame();
  return (
    <li
      // Touch taps also fire pointerenter: the hover photo is for the mouse only.
      onPointerEnter={(e) => e.pointerType === "mouse" && onHover(project)}
      onPointerLeave={() => onHover(null)}
    >
      <Link
        href={`/works/${project.slug}`}
        data-cursor="ripple"
        // Let the click through: do not start a canvas drag from the row.
        data-canvas-interactive
        // Canvas: the project is a frame, travel the camera to it. Scroll layout
        // (mobile): follow the link to the project page.
        onClick={(e) => {
          if (layout === "scroll") return;
          e.preventDefault();
          goToFrame(`work-${project.slug}`);
        }}
        className="group relative isolate flex w-full items-center justify-between gap-8 py-4 font-inter text-[min(48px,4.4vh)] max-md:flex-wrap max-md:gap-x-4 max-md:gap-y-1 max-md:py-5 max-md:text-[8vw] leading-none font-semibold tracking-[-0.05em] text-accent transition-colors duration-300 hover:text-light">
        {/* Hover: fills with the accent color, full-bleed (past the margins). */}
        <span
          aria-hidden
          className="absolute inset-y-0 -z-10 origin-bottom scale-y-0 bg-accent transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100"
          style={{ left: "calc(-1 * var(--m))", right: "calc(-1 * var(--m))" }}
        />
        <DrawLine delay={0.4 + Math.min(index, 8) * 0.08} />
        <MaskedText delay={0.5 + Math.min(index, 8) * 0.08}>{number}</MaskedText>
        <MaskedText className="flex-1 text-left" delay={0.5 + Math.min(index, 8) * 0.08}>
          {project.title}
          {project.mock && (
            <span className="ml-3 align-middle font-mono text-[11px] font-normal uppercase tracking-[0.04em] text-accent/70 md:text-[clamp(10px,0.75vw,13px)]">
              (Template mockup)
            </span>
          )}
        </MaskedText>
        <MaskedText className="max-md:basis-full" delay={0.5 + Math.min(index, 8) * 0.08}>
          <span className="block text-[min(20px,2vh)] font-medium tracking-[-0.03em] whitespace-nowrap max-md:text-[14px] max-md:whitespace-normal">
            {project.categories.map((c) => CATEGORY_LABEL[c]).join(" · ")}
          </span>
        </MaskedText>
      </Link>
    </li>
  );
}

/**
 * Photo that follows the pointer, centered on it, only while a project is
 * hovered. It's portaled to <body>: inside the canvas world (a transformed
 * element) `position: fixed` would be relative to the world, not the screen.
 */
function HoverPreview({ project }) {
  // false on the server and during hydration, true afterwards.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const x = useMotionValue(-1000);
  const y = useMotionValue(-1000);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.6 });

  useEffect(() => {
    const onMove = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [x, y]);

  if (!mounted) return null;
  return createPortal(
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0"
      style={{ x: sx, y: sy, zIndex: 9000 }}
    >
      <AnimatePresence>
        {project && (
          <motion.div
            key={project.id}
            className="absolute flex items-end overflow-hidden rounded-[20px] p-4 font-inter text-[14px] font-medium tracking-[-0.02em] text-primary"
            style={{
              width: PREVIEW_SIZE,
              aspectRatio: PREVIEW_RATIO,
              left: 0,
              top: 0,
              translateX: "-50%",
              translateY: "-50%",
              backgroundColor: project.color,
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Main photo of the project; without one, the color block. */}
            {project.gallery?.main.src ? (
              <Photo
                src={project.gallery.main.src}
                alt=""
                sizes="(min-width: 1846px) 480px, 26vw"
              />
            ) : (
              `Photo · ${project.title}`
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>,
    document.body,
  );
}

/** Custom dropdown (a native <select> can't be styled, nor does it play with the custom cursor). */
function CategorySelect({ value, onChange, count }) {
  const [openState, setOpen] = useState(false);
  const rootRef = useRef(null);
  const revealed = useFrameRevealed();
  // Leaving the frame closes the dropdown.
  const open = openState && revealed;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const options = [{ id: null, label: "All categories" }, ...CATEGORIES];
  const current = options.find((o) => o.id === value);

  return (
    <motion.div
      ref={rootRef}
      data-canvas-interactive
      className="relative inline-block font-inter tracking-[-0.03em]"
      // Same entrance as the rest: rises in when the frame is entered, and is
      // reset (hidden) when you leave, so it plays again next time.
      initial={{ opacity: 0, y: 24 }}
      animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={
        revealed ? { duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.35 } : { duration: 0 }
      }
    >
      <button
        type="button"
        data-cursor="ripple"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex cursor-pointer items-center gap-4 rounded-full border border-primary py-[1.2vh] pr-5 pl-6 text-[min(22px,2.2vh)] font-medium whitespace-nowrap"
      >
        {current.label}
        <svg
          aria-hidden
          viewBox="0 0 12 8"
          className="h-[0.5em] w-[0.75em]"
          style={{ transform: open ? "rotate(180deg)" : "none", transition: `transform 0.4s ${EASE}` }}
        >
          <path d="M1 1.5l5 5 5-5" stroke="currentColor" strokeWidth="1.6" fill="none" />
        </svg>
      </button>

      <ul
        role="listbox"
        className="absolute top-full left-0 mt-2 min-w-full overflow-hidden rounded-[20px] bg-primary text-light"
        style={{
          opacity: open ? 1 : 0,
          transform: open ? "none" : "translateY(-8px)",
          pointerEvents: open ? "auto" : "none",
          transition: `opacity 0.3s ${EASE}, transform 0.4s ${EASE}`,
        }}
      >
        {options.map((option) => {
          const selected = option.id === value;
          return (
            <li key={option.id ?? "all"} role="option" aria-selected={selected}>
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={() => {
                  onChange(option.id);
                  setOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center justify-between gap-8 px-6 py-[1.2vh] text-left text-[min(22px,2.2vh)] font-medium whitespace-nowrap transition-colors duration-200 hover:bg-accent ${
                  selected ? "text-accent hover:text-light" : ""
                }`}
              >
                {option.label}
                <span className="opacity-60">{count(option.id)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </motion.div>
  );
}

export default WorksFrame;