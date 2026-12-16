"use client";

import { asset } from "@/lib/asset";
import { useEffect, useState } from "react";
import Image from "next/image";
import { scrollToSection } from "@/components/canvas";
import { Arrow } from "@/components/ui/Arrow";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

// Social links at the bottom of the menu. TODO: replace with the real URLs.
const LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/" },
  { label: "GitHub", href: "https://github.com/" },
];

/**
 * Header of the scroll (mobile) layout: fixed bar with the logo and a burger
 * button that opens a full-screen menu. Each entry scrolls to its section.
 *
 * @param items  `[{ label, frame }]`, `frame` is the id of the section.
 */
export function ScrollHeader({ items = [] }) {
  const [open, setOpen] = useState(false);

  // Escape closes; the page behind does not scroll while the menu is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (frame) => {
    setOpen(false);
    // Let the menu start closing first, then scroll.
    setTimeout(() => scrollToSection(frame), 50);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between px-[min(4.1667vw,80px)] backdrop-blur-sm transition-colors duration-500 ${
          open ? "bg-primary" : "bg-light/90"
        }`}
      >
        <button
          type="button"
          aria-label="Go to home"
          onClick={() => go("home")}
          className="flex items-center"
        >
          <Image
            src={asset("/logos/LOGO-AZUL.svg")}
            alt="JT"
            width={680}
            height={340}
            priority
            style={{ width: 56, height: 28 }}
          />
        </button>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
          className="relative z-50 flex h-10 w-10 items-center justify-center bg-accent"
        >
          {[-4, 4].map((y) => (
            <span
              key={y}
              className="absolute h-[2px] w-[22px] bg-light"
              style={{
                transform: open ? `rotate(${y < 0 ? 45 : -45}deg)` : `translateY(${y}px)`,
                transition: `transform 0.5s ${EASE}`,
              }}
            />
          ))}
        </button>
      </header>

      {/* Menu: slides down over the page. */}
      <nav
        id="mobile-menu"
        aria-label="Main"
        aria-hidden={!open}
        inert={!open}
        className="fixed inset-0 z-30 flex flex-col justify-between bg-primary px-[min(4.1667vw,80px)] pt-24 pb-10 text-light"
        style={{
          transform: open ? "none" : "translateY(-100%)",
          transition: `transform 0.6s ${EASE}`,
        }}
      >
        <ul>
          {items.map((item) => (
            <li key={item.frame} className="border-t border-light/20">
              <button
                type="button"
                onClick={() => go(item.frame)}
                className="w-full py-5 text-left font-inter text-[min(12vw,56px)] leading-none font-semibold tracking-[-0.05em] active:text-accent"
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-x-8 gap-y-2 border-t border-light/20 pt-6">
          {LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-inter text-[15px] font-medium tracking-[0.06em] uppercase"
            >
              {link.label} <Arrow direction="up-right" />
            </a>
          ))}
        </div>
      </nav>
    </>
  );
}

export default ScrollHeader;
