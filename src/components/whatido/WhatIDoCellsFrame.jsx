"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CanvasFrame, useFrameRevealed } from "@/components/canvas";
import { MaskedText } from "@/components/home/reveal";

const PLACEHOLDER =
  "Placeholder copy. Replace it with the final text for this area: what I do, how I work and the tools I use.";

/**
 * Outlined cells (accent color border, no fill).
 * `row` / `grow`: the cell's row (0 or 1) and its resting weight inside it, so
 * the grid is not a plain 2x2 of squares.
 */
const AREAS = [
  { label: "front end development", row: 0, grow: 1.5, text: PLACEHOLDER },
  { label: "back end development", row: 0, grow: 1, text: PLACEHOLDER },
  { label: "UX UI design", row: 1, grow: 1, text: PLACEHOLDER },
  { label: "3d design & 3d print", row: 1, grow: 1.5, text: PLACEHOLDER },
];

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const EASE_ARRAY = [0.22, 1, 0.36, 1];
const GROW_TRANSITION = `flex-grow 0.9s ${EASE}`;

// Weights while a cell is open.
const OPEN = 5; // the open cell (and its row)
const SQUEEZED = 1; // everything else

/**
 * "What I do" frame, cells version.
 *
 * Same title / logo and grid rules as the folders version. The four areas are
 * rounded cells; clicking one expands it and squeezes the rest: its row takes
 * most of the height and, inside the row, the cell takes most of the width.
 */
export function WhatIDoCellsFrame() {
  const [open, setOpen] = useState(null);

  // Escape closes the open cell.
  useEffect(() => {
    if (open === null) return;
    const onKey = (e) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const openRow = open === null ? null : AREAS[open].row;

  return (
    <CanvasFrame
      x={2800}
      y={1600}
      snap
      name="what-i-do-cells"
      className="bg-light text-primary"
      style={{
        "--m": "calc(max(0px, (100vw - 1920px) / 2) + min(4.1667vw, 80px))",
        "--gap": "10px",
      }}
    >
      <div className="relative h-full w-full overflow-hidden">
        {/* Title (h2 for SEO) + logo, inside the margins. */}
        <div
          className="absolute top-[60px] flex justify-between"
          style={{ left: "var(--m)", right: "var(--m)" }}
        >
          <h2 className="relative font-arimo font-bold text-primary leading-[0.9] tracking-[-0.05em] whitespace-nowrap text-[min(8.3333vw,120px)]">
            <MaskedText>
              WHAT I DO <span className="text-accent">&amp;</span> HOW
            </MaskedText>
          </h2>
        </div>

        {/* Cells: two rows, each one a flex row. Weights animate with CSS. */}
        <div
          className="absolute flex flex-col"
          style={{
            left: "var(--m)",
            right: "var(--m)",
            bottom: "var(--m)",
            // Under the title (one line of 0.9 line-height) plus some air.
            top: "calc(60px + 0.9 * min(8.3333vw, 120px) + 4vh)",
            gap: "var(--gap)",
          }}
        >
          {[0, 1].map((row) => (
            <ul
              key={row}
              className="flex min-h-0 basis-0"
              style={{
                gap: "var(--gap)",
                flexGrow: openRow === null ? 1 : openRow === row ? OPEN : SQUEEZED,
                transition: GROW_TRANSITION,
              }}
            >
              {AREAS.map((area, i) => {
                if (area.row !== row) return null;
                const isOpen = open === i;
                // Short and wide strip: another row is the open one.
                const strip = openRow !== null && openRow !== row;
                const grow = open === null ? area.grow : isOpen ? OPEN : SQUEEZED;
                return (
                  <CellItem key={area.label} index={i} grow={grow}>
                    <Cell
                      area={area}
                      index={i}
                      isOpen={isOpen}
                      strip={strip}
                      narrow={openRow === row && !isOpen}
                      onToggle={() => setOpen(isOpen ? null : i)}
                    />
                  </CellItem>
                );
              })}
            </ul>
          ))}
        </div>
      </div>
    </CanvasFrame>
  );
}

/** Flex item of a cell: sizes it and plays the entrance (rises when revealed). */
function CellItem({ index, grow, children }) {
  // Must live inside the CanvasFrame to read its "revealed" state.
  const revealed = useFrameRevealed();
  return (
    <motion.li
      className="min-h-0 min-w-0 basis-0"
      style={{ flexGrow: grow, transition: GROW_TRANSITION }}
      initial={{ opacity: 0, y: 40 }}
      animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={
        revealed
          ? { duration: 0.9, ease: EASE_ARRAY, delay: 0.3 + index * 0.1 }
          : { duration: 0 }
      }
    >
      {children}
    </motion.li>
  );
}

function Cell({ area, index, isOpen, strip, narrow, onToggle }) {
  const number = String(index + 1).padStart(2, "0");
  return (
    <button
      type="button"
      data-cursor="ripple"
      // Let the click through: don't start a canvas drag from the cell.
      data-canvas-interactive
      aria-expanded={isOpen}
      onClick={onToggle}
      className="grid h-full w-full cursor-pointer overflow-hidden rounded-[28px] border-[3px] border-accent p-[clamp(16px,1.6vw,28px)] text-left font-inter text-primary"
      style={{
        // A tall cell: number + icon on top, label at the bottom. A strip:
        // everything on a single line.
        gridTemplateAreas: strip ? '"num label icon"' : '"num icon" "label label"',
        gridTemplateColumns: strip ? "auto 1fr auto" : "1fr auto",
        gridTemplateRows: strip ? "1fr" : "auto 1fr",
        alignItems: strip ? "center" : "start",
        columnGap: strip ? "clamp(16px,2vw,40px)" : 0,
      }}
    >
      <span
        className="text-[min(20px,2vh)] font-medium leading-none tracking-[-0.03em]"
        style={{ gridArea: "num" }}
      >
        {number}
      </span>

      <svg
        aria-hidden
        viewBox="0 0 20 20"
        className="h-[clamp(18px,2vh,28px)] w-[clamp(18px,2vh,28px)]"
        style={{
          gridArea: "icon",
          transform: isOpen ? "rotate(45deg)" : "none",
          transition: `transform 0.6s ${EASE}`,
        }}
      >
        <path d="M10 1v18M1 10h18" stroke="currentColor" strokeWidth="2" fill="none" />
      </svg>

      <div style={{ gridArea: "label", alignSelf: strip ? "center" : "end", minWidth: 0 }}>
        <h3
          className="font-semibold leading-[1.02] tracking-[-0.05em]"
          style={{
            fontSize: strip
              ? "min(32px, 3vh)"
              : narrow
                ? "min(30px, 2.8vh)" // squeezed next to the open cell
                : "min(48px, 4.4vh)",
            transition: `font-size 0.6s ${EASE}`,
          }}
        >
          {area.label}
        </h3>

        {/* Text: its row grows from 0 to its natural height. */}
        <div
          className="grid"
          style={{
            gridTemplateRows: isOpen ? "1fr" : "0fr",
            opacity: isOpen ? 1 : 0,
            transition: isOpen
              ? `grid-template-rows 0.8s ${EASE} 0.35s, opacity 0.6s ${EASE} 0.5s`
              : "grid-template-rows 0.3s, opacity 0.15s",
          }}
        >
          {/* The padding lives inside the clipped box, so it collapses with it. */}
          <div className="min-h-0 overflow-hidden">
            <p className="max-w-[36em] pt-[2vh] pr-[0.1em] text-[min(24px,2.4vh)] leading-[1.3] tracking-[-0.03em]">
              {area.text}
            </p>
          </div>
        </div>
      </div>
    </button>
  );
}

export default WhatIDoCellsFrame;
