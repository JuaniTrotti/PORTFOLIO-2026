// Sub-path del dominio donde se publica el sitio (jtrotti.com/portfolio)
const basePath = "/portfolio";

/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  experimental: {
    agentFeedback: true,
  },
  images: {
    qualities: [75, 90],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
