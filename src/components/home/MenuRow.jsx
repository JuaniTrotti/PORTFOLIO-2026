"use client";

import { useGoToFrame } from "@/components/canvas";
import { DrawLine, MaskedText } from "./reveal";

/**
 * One row of the home menu. It's a button: the cursor shows its ripple
 * animation (`data-cursor="ripple"`) and, when it has a `frame`, clicking it
 * sends the camera to that frame.
 *
 * @param number  Row number ("01").
 * @param label   Row label.
 * @param frame   Name of the canvas frame it leads to (optional for now).
 * @param index   Position in the list, used to stagger the entrance.
 */
export function MenuRow({ number, label, frame, index }) {
  const goToFrame = useGoToFrame();

  return (
    <li>
      <button
        type="button"
        data-cursor="ripple"
        // Let the click through: don't start a canvas drag from the button.
        data-canvas-interactive
        onClick={() => frame && goToFrame(frame)}
        className="group relative isolate flex w-full items-center justify-between py-4 font-inter text-[48px] leading-none max-md:text-[clamp(28px,8vw,40px)] font-semibold tracking-[-0.05em] text-accent transition-colors duration-300 hover:text-light"
      >
        {/* Hover: the row fills with the accent color from the bottom, full-bleed (edge to edge of the viewport). */}
        <span
          aria-hidden
          className="absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 origin-bottom scale-y-0 bg-accent transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100"
        />
        <DrawLine delay={0.4 + index * 0.1} />
        <MaskedText delay={0.5 + index * 0.1}>{number}</MaskedText>
        <MaskedText delay={0.5 + index * 0.1}>{label}</MaskedText>
      </button>
    </li>
  );
}

export default MenuRow;
