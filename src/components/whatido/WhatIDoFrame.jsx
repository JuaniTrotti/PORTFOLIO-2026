"use client";

import { useEffect, useState } from "react";
import { CanvasFrame } from "@/components/canvas";
import { MaskedText, SlideUp } from "@/components/home/reveal";

/**
 * Outlined folders: an accent-colored outline (no fill).
 * `col` is the column (0-based, out of 8) where the folder title starts.
 */
const PLACEHOLDER =
  "Placeholder copy. Replace it with the final text for this area: what I do, how I work and the tools I use.";

const FOLDERS = [
  { label: "front end development", col: 1, text: PLACEHOLDER },
  { label: "back end development", col: 2, text: PLACEHOLDER },
  { label: "UX UI design", col: 3, text: PLACEHOLDER },
  { label: "3d design & 3d print", col: 1, text: PLACEHOLDER },
];

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * Top (in vh, from the frame top) of folder `i` given the open one (or null).
 * - Closed: every folder sits at its resting position.
 * - The open folder rises to the very top, covering the ones behind it.
 * - Folders in front of it drop to the bottom as a stack of tabs, so they
 *   never cover its content.
 */
function folderTop(i, open) {
  const rest = FOLDERS_TOP + i * STEP;
  if (open === null || i <= open) return i === open ? 0 : rest;
  return 100 - TAB - (FOLDERS.length - 1 - i) * STEP;
}

// Folder geometry, as share of the viewport height (from the design).
const STEP = 12.2; // vh between the top of one tab and the next
const TAB = 9.1; // vh, tab height
const SLANT = 0.75; // horizontal run of the tab's slanted sides, as a share of TAB
const FOLDERS_TOP = 43.4; // vh from the frame top to the first tab
const BORDER = 3; // px, outline width

/**
 * "What I do" frame.
 *
 * Same rules as the home (reference width 1920px): 8-column grid, 20px gap,
 * 80px side margin (scales below 1920px), 60px top margin.
 * The folders are full-bleed (100% of the viewport), but their titles always
 * sit inside the 8 columns.
 */
export function WhatIDoFrame() {
  const [open, setOpen] = useState(null);

  // Escape closes the open folder.
  useEffect(() => {
    if (open === null) return;
    const onKey = (e) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <CanvasFrame
      x={0}
      y={1600}
      snap
      name="what-i-do"
      className="bg-light text-primary"
      style={{
        // Grid maths shared by everything inside (all in CSS, so it follows the viewport).
        "--m": "calc(max(0px, (100vw - 1920px) / 2) + min(4.1667vw, 80px))",
        "--gap": "20px",
        "--col": "calc((100vw - 2 * var(--m) - 7 * var(--gap)) / 8)",
        "--tab": `${TAB}vh`,
        "--slant": `${TAB * SLANT}vh`,
      }}
    >
      <div className="relative h-full w-full overflow-hidden">
        {/* Title (h2 for SEO) + logo, inside the margins. */}
        <div
          className="absolute top-[60px] flex justify-between"
          style={{
            left: "var(--m)",
            right: "var(--m)",
            // Fades out while a folder is open, and back in when it closes.
            opacity: open === null ? 1 : 0,
            transition: `opacity 0.5s ${EASE}`,
          }}
        >
          <h2 className="relative font-arimo font-bold text-primary leading-[0.9] tracking-[-0.05em] whitespace-nowrap text-[min(8.3333vw,120px)]">
            <MaskedText>WHAT I DO</MaskedText>
            <MaskedText delay={0.12}>
              <span className="text-accent">&amp;</span> HOW
            </MaskedText>
          </h2>
        </div>

        {/* Folders: stacked, each one on top of the previous (z-index = order). */}
        <ul className="absolute inset-0">
          {FOLDERS.map((folder, i) => {
            // Left of the title and right end of the tab top edge.
            const text = `calc(var(--m) + ${folder.col} * (var(--col) + var(--gap)))`;
            const left = `calc(${text} - var(--tab) * 0.4)`;
            const right = `calc(${text} + 4 * (var(--col) + var(--gap)))`;
            // Outer shape: the whole folder, painted with the outline color.
            const clip = `polygon(0 var(--tab), calc(${left} - var(--slant)) var(--tab), ${left} 0, ${right} 0, calc(${right} + var(--slant)) var(--tab), 100% var(--tab), 100% 100%, 0 100%)`;
            // Inner shape: the same one pulled in by the outline width, painted
            // with the background. Only the visible edges get an outline (the
            // slanted sides move 1.25 * B horizontally for B of thickness, and
            // their corners 0.5 * B).
            const b = BORDER;
            const inner = `polygon(0 calc(var(--tab) + ${b}px), calc(${left} - var(--slant) + ${b * 0.5}px) calc(var(--tab) + ${b}px), calc(${left} + ${b * 0.5}px) ${b}px, calc(${right} - ${b * 0.5}px) ${b}px, calc(${right} + var(--slant) - ${b * 0.5}px) calc(var(--tab) + ${b}px), 100% calc(var(--tab) + ${b}px), 100% 100%, 0 100%)`;
            const isOpen = open === i;
            return (
              <li
                key={folder.label}
                className="absolute inset-x-0 bottom-0"
                style={{
                  top: `${folderTop(i, open)}vh`,
                  // The z-order never changes: a folder only covers the ones behind it.
                  zIndex: (i + 1) * 2,
                  transition: `top 0.9s ${EASE}`,
                }}
              >
                <SlideUp
                  delay={0.2 + i * 0.1}
                  className="relative h-full w-full"
                  style={{ backgroundColor: "var(--color-accent)", clipPath: clip }}
                >
                  {/* Opaque inner shape: hides the folders behind and leaves the outline. */}
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-light"
                    style={{ clipPath: inner }}
                  />
                  <button
                    type="button"
                    data-cursor="ripple"
                    // Let the click through: don't start a canvas drag from the tab.
                    data-canvas-interactive
                    aria-expanded={isOpen}
                    aria-controls={`folder-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="absolute top-0 cursor-pointer text-left"
                    style={{
                      left,
                      width: `calc(${right} - ${left})`,
                      height: "var(--tab)",
                    }}
                  >
                    <h3
                      className="absolute flex items-center font-inter font-semibold leading-none tracking-[-0.05em] whitespace-nowrap text-primary text-[min(48px,4.4vh)]"
                      style={{ left: "calc(var(--tab) * 0.4)", top: 0, height: "var(--tab)" }}
                    >
                      {folder.label}
                    </h3>
                  </button>

                  <div
                    id={`folder-${i}`}
                    inert={!isOpen}
                    className="absolute text-primary"
                    style={{
                      left: text,
                      width: "calc(4 * var(--col) + 3 * var(--gap))",
                      top: "calc(var(--tab) + 8vh)",
                      opacity: isOpen ? 1 : 0,
                      transform: isOpen ? "none" : "translateY(24px)",
                      transition: isOpen
                        ? `opacity 0.6s ${EASE} 0.5s, transform 0.8s ${EASE} 0.5s`
                        : "opacity 0.2s, transform 0.2s",
                    }}
                  >
                    <p className="font-inter text-[min(28px,2.6vh)] leading-[1.3] tracking-[-0.03em]">
                      {folder.text}
                    </p>
                  </div>
                </SlideUp>
              </li>
            );
          })}
        </ul>
      </div>
    </CanvasFrame>
  );
}

export default WhatIDoFrame;
