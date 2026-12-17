/**
 * Works data: the categories, the project list (used by the Works frame) and
 * the content of each project page (`/works/[slug]`, see `ProjectPage`).
 *
 * MOCK CONTENT for now. A project only needs `id`, `slug`, `title`,
 * `categories` and `color`; everything else falls back to `DEFAULT_DETAIL`.
 * To use real material set `src` on the images, video and 3D model (files in
 * /public) and override the texts. `gallery: null` / `intro: null` hide those
 * sections.
 */

export const CATEGORIES = [
  { id: "design", label: "Design" },
  { id: "branding", label: "Branding" },
  { id: "3d", label: "3D" },
  { id: "printing", label: "Printing" },
  { id: "electronics", label: "Electronics" },
  { id: "backend", label: "Back end development" },
  { id: "frontend", label: "Front end development" },
];

export const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));

/**
 * What a project page shows when the project does not define it.
 *
 * - `gallery`: main (big, left) + top / bottom (small, stacked on the right).
 *   Each is `{ src?, alt }`. Without `src` a solid color block is drawn.
 * - `intro`: the photo headline and its text blocks.
 * - `blocks`: extra content, in order. `type`: "model" (3D, `.glb` in `src`),
 *   "video" (`src` + optional `poster`) or "image". `caption` is optional.
 */
const DEFAULT_DETAIL = {
  year: "2026",
  role: "Design & development",
  client: "Personal project",
  intro: {
    headline: ["A short headline", "about the project."],
    paragraphs: [
      "Placeholder text. Explain what the project is, who it was made for and what the brief asked for in two or three sentences.",
      "A second block for the process: the decisions that shaped the result, the tools used and what changed along the way.",
    ],
  },
  gallery: {
    main: { alt: "Main photo of the project" },
    top: { alt: "Detail of the project, top" },
    bottom: { alt: "Detail of the project, bottom" },
  },
  blocks: [
    { type: "model", caption: "3D model. Drag to rotate." },
    { type: "video", caption: "Video of the project." },
    { type: "image", alt: "Additional photo of the project", caption: "One more photo." },
  ],
};

const RAW_PROJECTS = [
  {
    id: "p13",
    slug: "handwired-keyboard",
    title: "Handwired Keyboard",
    categories: ["3d", "printing", "electronics"],
    color: "#a8c4e8",
    role: "3D design, hand wiring & firmware",
    description: "A compact 36-key Alice keyboard prototype: 3D printed, wired and soldered by hand, running QMK on a Raspberry Pi Pico.",
    gallery: {
      // Landscape renders: on mobile they are not cropped to portrait.
      landscape: true,
      main: { src: "/projects/handwired-keyboard/teclado.jpg", alt: "The handwired keyboard with its keycaps, seen from the front" },
      top: { src: "/projects/handwired-keyboard/teclado-planta.jpg", alt: "The keyboard seen from above" },
      bottom: { src: "/projects/handwired-keyboard/cableado.jpg", alt: "Underside of the keyboard: copper row wires and diodes" },
    },
    intro: {
      headline: ["A small keyboard,", "built by hand."],
      paragraphs: [
        "The goal was a compact keyboard with an Alice layout, which angles each half to give the hands and wrists a more natural position. With only 36 keys it takes up very little space, and the rest of the characters and functions live on layers, within reach without moving the hands around.",
        "It is handwired: instead of a custom PCB, every switch has its diode and is connected with wire, soldered one joint at a time into a 3D printed body. A Raspberry Pi Pico reads the matrix, and the firmware, keymap and layers are programmed with QMK.",
        "Each layer of the body was designed in Fusion 360, with the tolerances needed for 3D printing, so that the parts and switches fit together. The renders on this page were made in Blender.",
        "This is a prototype, made to practise and to understand how a keyboard works from the inside, from the layout and the printed parts to the wiring and the code. It is a first step to learn on before building the next one.",
      ],
    },
    blocks: [{ type: "model", src: "/models/teclado.glb", caption: "3D model. Drag to rotate." }],
  },
  { draft: true, id: "p01", slug: "aurora-coffee", title: "Aurora Coffee", categories: ["branding", "design"], color: "#ffd100" },
  { draft: true, id: "p02", slug: "nimbus-dashboard", title: "Nimbus Dashboard", categories: ["frontend", "backend", "design"], color: "#9a9a2a" },
  { draft: true, id: "p03", slug: "orbit-lamp", title: "Orbit Lamp", categories: ["3d", "printing", "electronics"], color: "#ff4a0a" },
  {
    id: "p04",
    slug: "kilo-studio",
    title: "Kilo Studio",
    categories: ["branding", "design", "frontend"],
    color: "#9b6fd0",
    // Invented content, only to see the template with a real-looking page.
    // `mock` shows a "template mockup" notice (remove it with the real project).
    mock: true,
    year: "2025",
    role: "Brand identity, UI design & front end",
    client: "Kilo Studio",
    intro: {
      headline: ["A studio that builds", "with less, on purpose."],
      paragraphs: [
        "Kilo is a small architecture studio in Buenos Aires that works with prefabricated timber. They asked for an identity and a website that felt as precise and as light as their buildings, and that could be explained in a single sentence to a client who had never heard of modular construction.",
        "We started from the unit they use to measure everything, the kilo: a heavy word for a studio obsessed with lightness. The logotype is built on a modular grid, the palette is a violet that only appears where something is built, and the site presents every project as a set of parts that you can take apart.",
        "On the front end the site is static and fast: Next.js, a handful of CSS animations instead of a library, and images served in modern formats. It scores 100 on Lighthouse for performance and accessibility, and the studio edits the projects themselves from a plain Markdown folder.",
      ],
    },
    gallery: {
      main: { alt: "Kilo Studio website on a laptop, project page open" },
      top: { alt: "Kilo Studio logotype on its modular grid" },
      bottom: { alt: "Kilo Studio business cards in violet and off-white" },
    },
    blocks: [
      {
        type: "model",
        caption: "The logotype as a 3D object, built in Blender for the studio's motion pieces. Drag to rotate.",
      },
      {
        type: "video",
        caption: "Launch film: the identity applied to site signage, stationery and the website.",
      },
      {
        type: "image",
        alt: "Kilo Studio stationery set on a desk",
        caption: "Stationery set, printed on uncoated paper with two spot colors.",
      },
    ],
  },
  { draft: true, id: "p05", slug: "pulse-sensor", title: "Pulse Sensor", categories: ["electronics", "backend"], color: "#ff3725" },
  { draft: true, id: "p06", slug: "marea-ceramics", title: "Marea Ceramics", categories: ["branding", "3d"], color: "#4fb3a6" },
  { draft: true, id: "p07", slug: "atlas-api", title: "Atlas API", categories: ["backend"], color: "#3b6fd0" },
  { draft: true, id: "p08", slug: "totem-chess-set", title: "Totem Chess Set", categories: ["3d", "printing", "design"], color: "#d0a06f" },
  { draft: true, id: "p09", slug: "fauna-magazine", title: "Fauna Magazine", categories: ["design", "branding"], color: "#7ac24f" },
  { draft: true, id: "p10", slug: "vento-store", title: "Vento Store", categories: ["frontend", "backend"], color: "#e86fa0" },
  { draft: true, id: "p11", slug: "rack-controller", title: "Rack Controller", categories: ["electronics", "printing"], color: "#6fb8d0" },
  { draft: true, id: "p12", slug: "solar-poster-series", title: "Solar Poster Series", categories: ["design", "printing"], color: "#c9c9c9" },
];

// Only Kilo Studio is published for now: the rest are mock projects (`draft`).
// Remove `draft: true` from a project to show it again.
export const PROJECTS = RAW_PROJECTS.filter((project) => !project.draft).map((project) => ({ ...DEFAULT_DETAIL, ...project }));

export function getProject(slug) {
  return PROJECTS.find((project) => project.slug === slug) ?? null;
}

/** The project after `slug` in the list (wraps around). */
export function getNextProject(slug) {
  const index = PROJECTS.findIndex((project) => project.slug === slug);
  return PROJECTS[(index + 1) % PROJECTS.length];
}
