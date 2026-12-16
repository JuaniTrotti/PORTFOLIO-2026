import { CanvasFrame } from "@/components/canvas";
import { DrawLine, MaskedText, RiseIn } from "@/components/home/reveal";

// Each list goes from the most complex tool to the simplest.
const TOOLBOX = [
  {
    label: "Frontend",
    tools: ["Next.js", "Three.js", "React", "TypeScript", "Redux", "GSAP", "Motion", "JavaScript", "CSS / SASS"],
  },
  {
    label: "Backend",
    tools: ["Node.js", "Docker", "MySQL", "MongoDB", "Express", "Strapi"],
  },
  {
    label: "Design & 3D",
    tools: ["Blender", "Fusion", "After Effects", "Illustrator", "Photoshop", "Figma"],
  },
  {
    label: "AI",
    tools: ["MCP", "llama.cpp", "Claude", "OpenCode", "Ollama", "Antigravity", "LM Studio"],
  },
  {
    label: "Testing & CI",
    tools: ["GitHub Actions", "Cypress"],
  },
];

/**
 * "About me" frame.
 *
 * Same title and grid rules as the other frames (8 columns, 20px gap, shared
 * side margin). Under the title: the headline on the left half and the bio on
 * the right half. The toolbox is stuck to the bottom, one row per area, with
 * the same lines as the home menu.
 */
export function AboutFrame({ x = 0, y = 2000 }) {
  return (
    <CanvasFrame
      x={x}
      y={y}
      snap
      name="about"
      className="bg-light text-primary"
      style={{
        "--m": "calc(max(0px, (100vw - 1920px) / 2) + min(4.1667vw, 80px))",
      }}
    >
      <div
        className="relative flex h-full w-full flex-col overflow-hidden pt-[60px] pb-[60px] max-md:h-auto max-md:pt-24 max-md:pb-12"
        style={{ paddingInline: "var(--m)" }}
      >
        <h2 className="relative shrink-0 font-arimo font-bold text-primary leading-[0.9] tracking-[-0.05em] whitespace-nowrap text-[min(8.3333vw,120px)] max-md:text-[13vw]">
          <MaskedText>ABOUT ME</MaskedText>
        </h2>

        {/* Headline (columns 1-4) + bio (columns 5-8). Stacked on narrow screens. */}
        <div className="mt-[5vh] grid shrink-0 grid-cols-1 items-start gap-x-5 gap-y-[2.5vh] md:grid-cols-8">
          <p className="font-inter font-semibold leading-[1] tracking-[-0.05em] text-[min(9vw,7vh)] max-md:text-[10vw] md:col-span-4 md:text-[min(4.4vw,8.2vh,88px)]">
            <MaskedText delay={0.12}>Developer brain,</MaskedText>
            <MaskedText delay={0.22} className="text-accent">
              designer eye.
            </MaskedText>
          </p>

          <RiseIn
            delay={0.35}
            className="space-y-[1.6vh] font-inter text-[min(3.6vw,1.8vh)] max-md:space-y-4 max-md:text-base leading-[1.35] tracking-[-0.03em] md:col-span-4 md:text-[clamp(14px,min(1.35vw,2.3vh),26px)]"
          >
            <p>
              I&apos;m Juan Ignacio Trotti, a Full Stack Developer and UX/UI Designer based in
              Buenos Aires. I started out in video games and robotics, and since 2020 I&apos;ve
              been turning complex technical challenges into digital experiences that look
              sharp and feel effortless.
            </p>
            <p>
              From the first Figma frame to the final deploy, I bring interfaces to life with
              GSAP animation and web 3D, back them with solid full stack development, keep
              performance and SEO in check, and use AI to ship faster.
            </p>
          </RiseIn>
        </div>

        {/* Toolbox: one block stuck to the bottom. */}
        <dl className="mt-auto shrink-0 max-md:mt-12">
          {TOOLBOX.map((group, i) => (
            <div
              key={group.label}
              className="relative grid grid-cols-1 items-baseline gap-x-5 gap-y-1 py-[min(1.7vh,18px)] font-inter leading-[1.15] md:grid-cols-8"
            >
              <DrawLine delay={0.4 + i * 0.08} />
              <dt className="text-[min(5vw,2.6vh)] max-md:text-[22px] font-semibold tracking-[-0.05em] text-accent md:col-span-2 md:text-[min(2.5vw,3.6vh,40px)]">
                <MaskedText delay={0.5 + i * 0.08}>{group.label}</MaskedText>
              </dt>
              <dd className="text-[min(3.4vw,1.7vh)] max-md:text-[15px] font-medium tracking-[-0.03em] md:col-span-6 md:text-[min(1.5vw,2.5vh,28px)]">
                <MaskedText delay={0.55 + i * 0.08}>{group.tools.join(" / ")}</MaskedText>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </CanvasFrame>
  );
}

export default AboutFrame;
