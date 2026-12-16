import { asset } from "@/lib/asset";
import Image from "next/image";
import { CanvasFrame } from "@/components/canvas";
import { MenuRow } from "./MenuRow";
import { ClipReveal, MaskedText } from "./reveal";

const MENU = [
  { number: "01", label: "about me", frame: "about" },
  { number: "02", label: "works", frame: "works" },
  // TODO: re-enable (as 03, contact becomes 04) when "What I do" is finished.
  // { number: "03", label: "what I do", frame: "what-i-do" },
  { number: "03", label: "contact me", frame: "contact" },
];

/**
 * Home frame (the default one).
 *
 * Layout rules (reference width 1920px):
 *  - Content never grows past 1440px wide, centered.
 *  - Horizontal margin 80px at 1920px (scales with the viewport below that).
 *  - Vertical margin 60px.
 *  - 8-column grid, 20px gap. The photo starts on column 4, the logo is
 *    pinned to the right edge of column 8.
 */
export function HomeFrame() {
  return (
    <CanvasFrame
      x={0}
      y={0}
      snap
      name="home"
      className="bg-light text-primary"
      scrollClassName="min-h-svh"
    >
      <div className="relative mx-auto flex h-full w-full max-w-[1920px] flex-col px-[min(4.1667vw,80px)] py-[60px] max-md:h-auto max-md:min-h-svh max-md:pt-20 max-md:pb-8">
        {/* 8-column grid: photo + logo. */}
        <div className="pointer-events-none absolute inset-x-[min(4.1667vw,80px)] top-[60px] grid grid-cols-8 gap-x-5 max-md:static max-md:order-2 max-md:mt-8 max-md:block">
          {/* Photo: from the left edge of column 4. */}
          <ClipReveal className="relative col-span-4 col-start-4 aspect-[632/617] overflow-hidden">
            <Image
              src={asset("/recursos/RETRATO_BN.jpg")}
              alt="Retrato de Juan Ignacio Trotti"
              fill
              priority
              sizes="(min-width: 1920px) 870px, 45vw"
              quality={90}
              className="object-cover"
            />
          </ClipReveal>
        </div>

        {/* Title: always three lines, above the photo. */}
        <h1 className="relative z-10 font-arimo font-bold text-primary leading-[0.9] tracking-[-0.05em] whitespace-nowrap text-[min(8.3333vw,120px)] max-md:order-1 max-md:text-[14vw]">
          <MaskedText>CREATIVE</MaskedText>
          <MaskedText delay={0.12}>DEVELOPER</MaskedText>
          <MaskedText delay={0.24}>
            <span className="text-accent">&amp;</span> DESIGNER
          </MaskedText>
        </h1>

        {/* Menu: one block stuck to the bottom. */}
        {/* Hidden on mobile: the header menu does the same. */}
        <nav className="relative z-10 mt-auto max-md:hidden">
          <ul>
            {MENU.map((item, i) => (
              <MenuRow key={item.number} index={i} {...item} />
            ))}
          </ul>
        </nav>
      </div>
    </CanvasFrame>
  );
}

export default HomeFrame;
