"use client";

import { asset } from "@/lib/asset";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { UI_MARGIN, UI_TOP } from "./constants";
import { useFrames, useGoToFrame, useIntroDone, useSnappedFrame } from "./frame-context";
import { Arrow } from "@/components/ui/Arrow";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

// Side margin shared with the content of the frames (reference width 1920px).
const MARGIN = UI_MARGIN;
const TOP = UI_TOP;
const HOME_LOGO_W = 83; // the bare logo of the home
const HOME_LOGO_H = 42;
const LOGO_W = 56; // the logo inside the bar
const LOGO_H = 28;
const PAD = 8; // px, space around the logo inside the bar
const BAR_H = LOGO_H + 2 * PAD; // the bar's height, also the side of its button

// Width of the bar: closed, and stretched (towards the left) while the menu is open.
const CLOSED_W = `min(460px, calc(100vw - 2 * ${MARGIN}))`;
const MENU_SHARE = 50; // % of the width taken by the menu when open (the rest is the media)

// Social links at the bottom of the menu. TODO: replace with the real URLs.
const LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/" },
  { label: "GitHub", href: "https://github.com/" },
];

// Opening: 1. the bar stretches, 2. the menu drops down. Closing: the reverse.
const STRETCH_MS = 380;
const DROP_MS = 480;
const OVERLAP = 0.65; // share of a step after which the next one starts

const CLOCK_H = 32; // px, height of the clock bar
const CLOCK_GAP = 8; // px, space between the nav bar and the clock bar
const CTA_FRAME = "contact"; // where "Start project" goes
const HOME_TZ = "America/Argentina/Buenos_Aires";

// One tick per second; the snapshot is the current minute, so it only
// re-renders when the displayed time changes.
function subscribeToClock(onChange) {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
}
const getMinute = () => Math.floor(Date.now() / 60000);

const formatTime = (minute, timeZone) =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  }).format(minute * 60000);

/** Small bar under the nav: the visitor's local time and Buenos Aires time. */
function ClockBar({ hidden }) {
  const minute = useSyncExternalStore(subscribeToClock, getMinute, () => null);
  const now = minute === null ? null : minute;
  const cells = [
    { label: "Local", time: now === null ? "--:--" : formatTime(now) },
    { label: "Buenos Aires", time: now === null ? "--:--" : formatTime(now, HOME_TZ) },
  ];
  return (
    <div
      aria-hidden={hidden}
      className="absolute flex items-center gap-5 bg-primary px-3 font-inter text-[11px] leading-none font-medium tracking-[0.08em] whitespace-nowrap text-light uppercase tabular-nums"
      style={{
        top: TOP + BAR_H + CLOCK_GAP,
        right: MARGIN,
        height: CLOCK_H,
        opacity: hidden ? 0 : 1,
        transition: "opacity 0.4s",
      }}
    >
      {cells.map((cell) => (
        <span key={cell.label} className="flex items-center gap-2">
          <span className="opacity-50">{cell.label}</span>
          {cell.time}
        </span>
      ))}
    </div>
  );
}

const STATUS_PHRASES = ["Available now", "Open for projects"];
const TYPE_MS = 70;
const ERASE_MS = 35;
const HOLD_MS = 2400;

/**
 * Availability tag: a typing animation that writes, holds and erases each
 * phrase, with a blinking caret.
 */
function AvailableTag() {
  const [phrase, setPhrase] = useState(0);
  const [length, setLength] = useState(0);
  const [erasing, setErasing] = useState(false);
  const text = STATUS_PHRASES[phrase];

  useEffect(() => {
    let delay = TYPE_MS;
    let step;
    if (!erasing && length < text.length) {
      step = () => setLength((n) => n + 1);
    } else if (!erasing) {
      delay = HOLD_MS;
      step = () => setErasing(true);
    } else if (length > 0) {
      delay = ERASE_MS;
      step = () => setLength((n) => n - 1);
    } else {
      delay = 300;
      step = () => {
        setErasing(false);
        setPhrase((p) => (p + 1) % STATUS_PHRASES.length);
      };
    }
    const timer = setTimeout(step, delay);
    return () => clearTimeout(timer);
  }, [length, erasing, text]);

  return (
    <span className="flex min-w-0 items-center" aria-label={STATUS_PHRASES[0]}>
      <span aria-hidden className="truncate leading-none">
        {text.slice(0, length)}
      </span>
      <span
        aria-hidden
        className="ml-[3px] h-[1.1em] w-[2px] shrink-0 bg-light"
        style={{ animation: "caret-blink 1s steps(1) infinite" }}
      />
    </span>
  );
}

/**
 * Header of the fixed UI layer, at the top right, at the same height as the
 * frames' titles.
 *
 * - On the `homeFrame` it is just the logo, as it has always been.
 * - Everywhere else it is a bar: the logo, a "Start project / Available" label
 *   and a square accent button. Opening the menu is done in two steps: the bar
 *   stretches to the left and then the menu opens downwards with the bar's
 *   width. Closing plays it backwards: the menu rolls up into the bar and then
 *   the bar goes back to its width. Each entry sends the camera to a frame
 *   (matched by the frame's `name`): zoom out, travel there, zoom in.
 *
 * @param items      `[{ label, frame }]`.
 * @param homeFrame  Name of the frame where the header is just the logo.
 */
export function CanvasHeader({ items = [], homeFrame = "home" }) {
  const goToFrame = useGoToFrame();
  const frames = useFrames();
  const snappedId = useSnappedFrame();
  const introDone = useIntroDone();
  const snappedName = frames.find((frame) => frame.id === snappedId)?.name;

  const isHome = snappedName === homeFrame;
  const [open, setOpen] = useState(false);
  const isOpen = open && !isHome;
  const rootRef = useRef(null);

  // Escape / click outside close the menu.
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

  const renderLogo = (width, height) => (
    <Image
      src={asset("/logos/LOGO-AZUL.svg")}
      alt="JT"
      width={680}
      height={340}
      priority
      style={{ width, height }}
    />
  );

  // The two steps, one right after the other (reversed when closing). The second
  // one starts a bit before the first ends, so it does not feel step by step.
  const stretchDelay = isOpen ? 0 : DROP_MS * OVERLAP;
  const dropDelay = isOpen ? STRETCH_MS * OVERLAP : 0;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10"
      style={{
        opacity: introDone ? 1 : 0,
        transition: `opacity 0.7s ${EASE} 0.5s`,
      }}
    >
      {/* Home: the logo as always, not a button. */}
      <div
        className="absolute"
        style={{
          top: TOP,
          right: MARGIN,
          opacity: isHome ? 1 : 0,
          transition: "opacity 0.4s",
        }}
      >
        {renderLogo(HOME_LOGO_W, HOME_LOGO_H)}
      </div>

      {/* Under the bar: local time and Buenos Aires time. */}
      <ClockBar hidden={isHome} />

      {/* Everywhere else: the bar. Open, it grows into a full-screen panel:
          menu on the right, media on the left. */}
      <div
        ref={rootRef}
        inert={isHome}
        className="absolute overflow-hidden bg-primary text-light"
        style={{
          top: isOpen ? 0 : TOP,
          right: isOpen ? 0 : MARGIN,
          width: isOpen ? "100vw" : CLOSED_W,
          height: isOpen ? "100dvh" : BAR_H,
          opacity: isHome ? 0 : 1,
          pointerEvents: isHome ? "none" : "auto",
          // 1. width (and right), 2. height (and top); reversed when closing.
          transition: `width ${STRETCH_MS}ms ${EASE} ${stretchDelay}ms, right ${STRETCH_MS}ms ${EASE} ${stretchDelay}ms, height ${DROP_MS}ms ${EASE} ${dropDelay}ms, top ${DROP_MS}ms ${EASE} ${dropDelay}ms, opacity 0.4s`,
        }}
      >
        {/* Media: a solid color for now (image or short video later). */}
        <div
          aria-hidden
          className="absolute top-0 bottom-0 left-0 bg-accent"
          style={{ width: `${100 - MENU_SHARE}%` }}
        />

        {/* Column with the bar and the menu. */}
        <div
          className="absolute top-0 right-0 flex flex-col bg-primary"
          style={{
            width: isOpen ? `${MENU_SHARE}%` : "100%",
            height: "100dvh",
            paddingTop: isOpen ? TOP : 0,
            paddingLeft: isOpen ? MARGIN : 0,
            paddingRight: isOpen ? MARGIN : 0,
            transition: `width ${STRETCH_MS}ms ${EASE} ${stretchDelay}ms, padding ${STRETCH_MS}ms ${EASE} ${stretchDelay}ms`,
          }}
        >
          <div className="flex shrink-0 items-stretch" style={{ height: BAR_H }}>
            {/* Logo: takes you home. */}
            <button
              type="button"
              data-cursor="ripple"
              aria-label="Go to home"
              onClick={() => {
                setOpen(false);
                goToFrame(homeFrame);
              }}
              className="flex shrink-0 cursor-pointer items-center"
              style={{ padding: PAD, paddingLeft: isOpen ? 0 : PAD }}
            >
              {renderLogo(LOGO_W, LOGO_H)}
            </button>

            {/* Call to action: sends you to the contact frame. */}
            <button
              type="button"
              data-cursor="ripple"
              tabIndex={isOpen ? -1 : 0}
              onClick={() => {
                setOpen(false);
                goToFrame(CTA_FRAME);
              }}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 overflow-hidden pr-4 pl-4 text-left font-inter text-[15px] leading-none font-medium tracking-[0.06em] whitespace-nowrap uppercase"
              style={{ pointerEvents: isOpen ? "none" : "auto" }}
            >
              {!isOpen && (
                <AvailableTag />
              )}
            </button>

            {/* Square accent button: burger that turns into a cross. */}
            <button
              type="button"
              data-cursor="ripple"
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-haspopup="true"
              aria-expanded={isOpen}
              aria-controls="main-menu"
              onClick={() => setOpen((o) => !o)}
              className="relative flex shrink-0 cursor-pointer items-center justify-center bg-accent"
              style={{ width: BAR_H }}
            >
              {[-4, 4].map((y) => (
                <span
                  key={y}
                  className="absolute h-[2px] w-[22px] bg-light"
                  style={{
                    transform: isOpen
                      ? `rotate(${y < 0 ? 45 : -45}deg)`
                      : `translateY(${y}px)`,
                    transition: `transform 0.5s ${EASE}`,
                  }}
                />
              ))}
            </button>
          </div>

          {/* The menu: the list at the top, the contact links at the bottom. */}
          <nav
            id="main-menu"
            aria-label="Main"
            aria-hidden={!isOpen}
            inert={!isOpen}
            className="flex min-h-0 flex-1 flex-col justify-between pt-[min(6vh,64px)] pb-[min(6vh,64px)]"
          >
            <ul>
              {items.map((item, i) => {
                const active = snappedName === item.frame;
                const delay = dropDelay + 150 + i * 40;
                return (
                  <li
                    key={item.frame}
                    className="border-t border-light/20"
                    style={{
                      opacity: isOpen ? 1 : 0,
                      transform: isOpen ? "none" : "translateY(16px)",
                      transition: isOpen
                        ? `opacity 0.35s ${EASE} ${delay}ms, transform 0.5s ${EASE} ${delay}ms`
                        : "opacity 0.2s, transform 0.2s",
                    }}
                  >
                    <button
                      type="button"
                      data-cursor="ripple"
                      onClick={() => {
                        setOpen(false);
                        goToFrame(item.frame);
                      }}
                      className={`flex w-full cursor-pointer items-center py-[min(2.2vh,22px)] text-left font-inter text-[min(64px,6.4vh)] leading-none font-semibold tracking-[-0.05em] transition-colors duration-300 hover:text-accent ${
                        active ? "text-accent" : ""
                      }`}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div
              className="flex flex-wrap gap-x-[clamp(20px,2.4vw,40px)] gap-y-2 border-t border-light/20 pt-[min(2.6vh,24px)]"
              style={{
                opacity: isOpen ? 1 : 0,
                transition: isOpen
                  ? `opacity 0.4s ${EASE} ${dropDelay + 150 + items.length * 40}ms`
                  : "opacity 0.2s",
              }}
            >
              {LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  data-cursor="ripple"
                  className="font-inter text-[15px] font-medium tracking-[0.06em] uppercase transition-colors duration-300 hover:text-accent"
                >
                  {link.label} <Arrow direction="up-right" />
                </a>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}

export default CanvasHeader;
