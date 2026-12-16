/**
 * Prefixes a file from /public with the `basePath`: Next.js does it for links,
 * but not for the `src` of images and videos.
 */
export const asset = (path) =>
  path?.startsWith("/") ? `${process.env.NEXT_PUBLIC_BASE_PATH}${path}` : path;
