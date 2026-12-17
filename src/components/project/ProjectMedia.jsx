"use client";

import { asset } from "@/lib/asset";
import Image from "next/image";
import { Triangle } from "@/components/ui/Arrow";
import { ModelViewer } from "./ModelViewer";

/**
 * Solid color block that stands in for a photo / video / model until the real
 * file exists. `label` says what goes there.
 */
function Placeholder({ color, label, shade = 0, children }) {
  return (
    <div
      className="absolute inset-0 flex items-end p-4 font-mono text-[11px] uppercase tracking-[0.04em] text-primary/70 md:text-[clamp(10px,0.75vw,13px)]"
      // `shade` mixes the color with white so the three gallery photos differ.
      style={{ backgroundColor: `color-mix(in srgb, ${color} ${100 - shade}%, white)` }}
    >
      {label}
      {children}
    </div>
  );
}

/**
 * A photo that fills its (relatively positioned) parent. With `src` it is a
 * real image, without it a solid color block.
 */
export function Photo({ src, alt, color, label, shade, sizes, priority = false }) {
  if (!src) return <Placeholder color={color} label={label ?? alt} shade={shade} />;
  return (
    <Image
      src={asset(src)}
      alt={alt}
      fill
      sizes={sizes}
      quality={90}
      priority={priority}
      className="object-cover"
    />
  );
}

/** Video block. `src` is an mp4 / webm in /public; `poster` is optional. */
export function VideoMedia({ src, poster, color }) {
  if (!src) {
    return (
      <Placeholder color={color} label="Video" shade={30}>
        <span
          aria-hidden
          className="absolute top-1/2 left-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-light"
        >
          <Triangle className="size-11! translate-x-[2px]" />
        </span>
      </Placeholder>
    );
  }
  return (
    <video
      src={asset(src)}
      poster={asset(poster)}
      controls
      playsInline
      preload="metadata"
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

/**
 * 3D model block. `src` is a .glb in /public; without it a solid color block.
 */
export function ModelMedia({ src, color }) {
  if (src) {
    return (
      <div
        className="absolute inset-0"
        style={{ backgroundColor: `color-mix(in srgb, ${color} 40%, white)` }}
      >
        <ModelViewer src={asset(src)} />
      </div>
    );
  }
  return (
    <Placeholder color={color} label="3D model" shade={55}>
      <span
        aria-hidden
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-inter text-[min(14vw,120px)] leading-none font-semibold tracking-[-0.05em] text-primary/15"
      >
        3D
      </span>
    </Placeholder>
  );
}
