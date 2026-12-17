"use client";

import { asset } from "@/lib/asset";
import { useContext } from "react";
import Image from "next/image";
import Link from "next/link";
import { useGoToFrame } from "@/components/canvas";
import { FrameContext } from "@/components/canvas/frame-context";
import { SectionRevealContext } from "@/components/canvas/layout-context";
import {
  ClipReveal,
  DrawLine,
  MaskedText,
  RiseIn,
} from "@/components/home/reveal";
import { CATEGORY_LABEL } from "@/data/projects";
import { ModelMedia, Photo, VideoMedia } from "./ProjectMedia";
import { Arrow } from "@/components/ui/Arrow";

// Same side margin as the frames of the site (reference width 1920px).
const MARGIN = "calc(max(0px, (100vw - 1920px) / 2) + min(4.1667vw, 80px))";

const TITLE =
  "font-arimo font-bold uppercase leading-[0.9] tracking-[-0.05em] text-[min(8.3333vw,120px)] max-md:text-[13vw]";
const HEADLINE =
  "font-inter font-semibold leading-[1] tracking-[-0.05em] text-[min(9vw,7vh)] max-md:text-[10vw] md:text-[min(4.4vw,8.2vh,88px)]";
const BODY =
  "font-inter tracking-[-0.03em] leading-[1.35] max-md:text-base md:text-[clamp(14px,min(1.35vw,2.3vh),26px)]";
const CAPTION =
  "font-mono text-[11px] uppercase tracking-[0.04em] text-primary/70 md:text-[clamp(10px,0.75vw,13px)]";

/**
 * Project template. It is used in two places:
 *  - `ProjectPage`: the route `/works/[slug]` (mobile, direct links, SEO).
 *  - `ProjectFrame`: a frame of the canvas, one per project (desktop).
 *
 * Content (`ProjectContent`):
 *
 *   header      title + meta row (role / year / client / categories)
 *   gallery     one big photo + two small ones stacked on its right
 *   intro       photo headline on the left, text blocks on the right
 *   blocks      content blocks in order: 3D model, video, photo...
 *   next        link to the next project
 *
 * `gallery` and `intro` are left out when the project sets them to `null`.
 *
 * The route is a normal scrolling page. Inside the canvas the frame scrolls on
 * its own. The entrance animations are triggered as each piece scrolls into
 * view.
 */
export function ProjectPage({ project, next }) {
  return (
    // `data-cursor-dark`: the custom cursor is dark on light backgrounds.
    <div
      data-cursor-dark
      className="fixed inset-0 overflow-x-hidden overflow-y-auto bg-light text-primary"
      style={{ "--m": MARGIN }}
    >
      {/* value=false only flags "scroll layout": every piece reveals itself when it scrolls into view. */}
      <SectionRevealContext.Provider value={false}>
        <ProjectHeader />

        <ProjectContent project={project} next={next} />
      </SectionRevealContext.Provider>
    </div>
  );
}

/** The template itself: header, gallery, intro, blocks and next project. */
export function ProjectContent({ project, next }) {
  const { title, color, gallery, intro, blocks } = project;
  const inFrame = useContext(FrameContext) !== null;
  // Mobile: the two small photos go side by side (portrait), or full width when
  // the gallery is made of landscape images.
  const smallShape = gallery?.landscape ? "col-span-2 aspect-[3/2]" : "aspect-[4/5]";

  return (
    <main
      style={{ paddingInline: "var(--m)" }}
      className={`pb-[min(10vh,96px)] ${inFrame ? "pt-[60px]" : "pt-24 md:pt-[120px]"}`}
    >
      {/* In the canvas there is no page header: the way back lives here. */}
      {inFrame && (
        <NavLink
          href="/#works"
          frame="works"
          className="mb-[3vh] block font-mono text-[12px] uppercase tracking-[0.04em] transition-colors duration-300 hover:text-accent"
        >
          <MaskedText><Arrow direction="left" /> Back to works</MaskedText>
        </NavLink>
      )}
      {project.mock && (
        <RiseIn className="mb-[2vh]">
          <p className={`${CAPTION} max-w-[60ch] text-accent!`}>
            (Mockup) Placeholder project, only to preview the project template.
            Real projects are coming soon.
          </p>
        </RiseIn>
      )}
      {/* Header: title + meta. */}
      <h1 className={TITLE}>
        <MaskedText>{title}</MaskedText>
      </h1>

      <dl className="relative mt-[5vh] grid grid-cols-2 gap-x-5 gap-y-6 pt-5 md:grid-cols-4">
        <DrawLine delay={0.2} />
        <Meta label="Role" delay={0.3}>
          {project.role}
        </Meta>
        <Meta label="Year" delay={0.35}>
          {project.year}
        </Meta>
        <Meta label="Client" delay={0.4}>
          {project.client}
        </Meta>
        <Meta label="Categories" delay={0.45}>
          {project.categories.map((c) => CATEGORY_LABEL[c]).join(" · ")}
        </Meta>
      </dl>

      {/* Gallery: big photo + two small ones stacked on its right. */}
      {gallery && (
      <section
        aria-label="Gallery"
        className="mt-[6vh] grid grid-cols-2 gap-5 md:grid-cols-8"
      >
        <GalleryPhoto
          photo={gallery.main}
          color={color}
          label="Photo 01"
          shade={0}
          priority
          sizes="(min-width: 768px) 62vw, 100vw"
          className="col-span-2 aspect-[4/3] md:col-span-5 md:row-span-2 md:aspect-auto md:min-h-[min(46vw,720px)]"
        />
        <GalleryPhoto
          photo={gallery.top}
          color={color}
          label="Photo 02"
          shade={35}
          delay={0.1}
          sizes="(min-width: 768px) 37vw, 100vw"
          className={`${smallShape} md:col-span-3 md:aspect-auto`}
        />
        <GalleryPhoto
          photo={gallery.bottom}
          color={color}
          label="Photo 03"
          shade={60}
          delay={0.2}
          sizes="(min-width: 768px) 37vw, 100vw"
          className={`${smallShape} md:col-span-3 md:aspect-auto`}
        />
      </section>
      )}

      {/* Intro: photo headline (columns 1-4) + text blocks (columns 5-8). */}
      {intro && (
      <section className="mt-[10vh] grid grid-cols-1 items-start gap-x-5 gap-y-[3vh] md:grid-cols-8">
        <h2 className={`${HEADLINE} md:col-span-4`}>
          <MaskedText>{intro.headline[0]}</MaskedText>
          <MaskedText delay={0.1} className="text-accent">
            {intro.headline[1]}
          </MaskedText>
        </h2>
        <div
          className={`${BODY} space-y-[1.6vh] max-md:space-y-4 md:col-span-4`}
        >
          {intro.paragraphs.map((text, i) => (
            <RiseIn key={i} delay={0.1 * i}>
              <p>{text}</p>
            </RiseIn>
          ))}
        </div>
      </section>
      )}

      {/* Content blocks: 3D model, video, extra photo... */}
      <div className="mt-[10vh] flex flex-col gap-[8vh]">
        {blocks.map((block, i) => (
          <Block key={i} block={block} color={color} />
        ))}
      </div>

      {/* Next project (not shown when it is the only one). */}
      {next && next.slug !== project.slug && (
        <NavLink
          href={`/works/${next.slug}`}
          frame={`work-${next.slug}`}
          className="w-full text-left group relative isolate mt-[12vh] flex items-end justify-between gap-6 py-6 font-inter leading-none font-semibold tracking-[-0.05em] text-accent transition-colors duration-300 hover:text-light max-md:flex-col max-md:items-start max-md:gap-3"
        >
          <span
            aria-hidden
            className="absolute inset-y-0 -z-10 origin-bottom scale-y-0 bg-accent transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100"
            style={{
              left: "calc(-1 * var(--m))",
              right: "calc(-1 * var(--m))",
            }}
          />
          <DrawLine />
          <span className="font-mono text-[11px] font-normal uppercase tracking-[0.04em] md:text-[clamp(10px,0.75vw,13px)]">
            <MaskedText delay={0.1}>Next project</MaskedText>
          </span>
          <span className="text-[min(10vw,72px)] md:text-[min(5vw,96px)]">
            <MaskedText delay={0.15}>{next.title} <Arrow /></MaskedText>
          </span>
        </NavLink>
      )}
    </main>
  );
}

/**
 * A link between projects / back to works. Inside the canvas it travels the
 * camera to `frame`; on the route it is a normal link to `href`.
 */
function NavLink({ href, frame, className = "", children }) {
  const inFrame = useContext(FrameContext) !== null;
  const goToFrame = useGoToFrame();
  if (inFrame) {
    return (
      <button
        type="button"
        data-cursor="ripple"
        data-canvas-interactive
        onClick={() => goToFrame(frame)}
        className={className}
      >
        {children}
      </button>
    );
  }
  return (
    <Link href={href} data-cursor="ripple" className={className}>
      {children}
    </Link>
  );
}

function ProjectHeader() {
  return (
    <header
      className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between bg-light/90 backdrop-blur-sm"
      style={{ paddingInline: "var(--m)" }}
    >
      <Link
        href="/"
        aria-label="Go to home"
        data-cursor="ripple"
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
      </Link>
      <Link
        href="/#works"
        data-cursor="ripple"
        className="font-mono text-[12px] uppercase tracking-[0.04em] transition-colors duration-300 hover:text-accent"
      >
        <Arrow direction="left" /> Back to works
      </Link>
    </header>
  );
}

function Meta({ label, children, delay }) {
  return (
    <div>
      <dt className={CAPTION}>
        <MaskedText delay={delay}>({label})</MaskedText>
      </dt>
      <dd className="mt-2 font-inter font-medium tracking-[-0.03em] text-[clamp(15px,min(1.5vw,2.5vh),28px)]">
        <MaskedText delay={delay}>{children}</MaskedText>
      </dd>
    </div>
  );
}

function GalleryPhoto({
  photo,
  color,
  label,
  shade,
  sizes,
  priority,
  delay = 0,
  className,
}) {
  return (
    <ClipReveal
      delay={delay}
      className={`relative overflow-hidden ${className}`}
    >
      <Photo
        src={photo.src}
        alt={photo.alt}
        color={color}
        label={label}
        shade={shade}
        sizes={sizes}
        priority={priority}
      />
    </ClipReveal>
  );
}

/** One content block: its media (16:9) and an optional caption under it. */
function Block({ block, color }) {
  return (
    <figure>
      <ClipReveal className="relative aspect-video overflow-hidden max-md:aspect-[4/5]">
        {block.type === "model" && <ModelMedia src={block.src} color={color} />}
        {block.type === "video" && (
          <VideoMedia src={block.src} poster={block.poster} color={color} />
        )}
        {block.type === "image" && (
          <Photo
            src={block.src}
            alt={block.alt}
            color={color}
            label="Photo"
            shade={45}
            sizes="(min-width: 768px) 92vw, 100vw"
          />
        )}
      </ClipReveal>
      {block.caption && (
        <RiseIn>
          <figcaption className={`mt-3 ${CAPTION}`}>{block.caption}</figcaption>
        </RiseIn>
      )}
    </figure>
  );
}

export default ProjectPage;
