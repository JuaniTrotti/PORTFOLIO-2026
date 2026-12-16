"use client";

import { asset } from "@/lib/asset";
import Image from "next/image";
import { scrollToSection } from "@/components/canvas";
import { SectionRevealContext } from "@/components/canvas/layout-context";
import { DrawLine, MaskedText, RiseIn } from "@/components/home/reveal";
import { Arrow } from "@/components/ui/Arrow";

// Social links. TODO: replace with the real URLs (same as the header menu).
const LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/" },
  { label: "GitHub", href: "https://github.com/" },
];

/**
 * Footer of the scroll (mobile) layout: logo, section links, social links,
 * copyright and a "back to top" button.
 *
 * @param items  `[{ label, frame }]`, `frame` is the id of the section.
 */
export function ScrollFooter({ items = [] }) {
  return (
    // value=false only flags the scroll layout: each piece below reveals itself
    // when it scrolls into view (same primitives as the frames).
    <SectionRevealContext.Provider value={false}>
    <footer className="bg-primary px-[min(4.1667vw,80px)] pt-12 pb-8 text-light">
      <RiseIn className="flex items-start justify-between">
        <Image
          src={asset("/logos/LOGO-AZUL.svg")}
          alt="JT"
          width={680}
          height={340}
          style={{ width: 56, height: 28 }}
        />
        <button
          type="button"
          onClick={() => scrollToSection("home")}
          className="font-mono text-[12px] uppercase tracking-[0.04em] active:text-accent"
        >
          Back to top <Arrow direction="up" />
        </button>
      </RiseIn>

      <ul className="mt-10">
        {items.map((item, i) => (
          <li key={item.frame} className="relative">
            <DrawLine delay={i * 0.1} className="bg-light/20!" />
            <button
              type="button"
              onClick={() => scrollToSection(item.frame)}
              className="w-full py-4 text-left font-inter text-[28px] leading-none font-semibold tracking-[-0.05em] active:text-accent"
            >
              <MaskedText delay={0.1 + i * 0.1}>{item.label}</MaskedText>
            </button>
          </li>
        ))}
      </ul>

      <RiseIn className="flex flex-wrap gap-x-8 gap-y-2 border-t border-light/20 pt-6">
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
      </RiseIn>

      <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.04em] text-light/50">
        © {new Date().getFullYear()} Juan Ignacio Trotti · Buenos Aires
      </p>
    </footer>
    </SectionRevealContext.Provider>
  );
}

export default ScrollFooter;
