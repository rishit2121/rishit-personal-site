import type { NextConfig } from "next";

// Static export → plain HTML/CSS/JS in `out/`, deployable to Netlify or any static host.
// (cacheComponents / partialPrefetching aren't supported with `output: "export"`.)
// GitHub Pages serves the site under /<repo>, so the deploy workflow sets PAGES_BASE_PATH.
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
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
