import type { NextConfig } from "next";

// Static export → plain HTML/CSS/JS in `out/`, deployable to Netlify or any static host.
// (cacheComponents / partialPrefetching aren't supported with `output: "export"`.)
const nextConfig: NextConfig = {
  output: "export",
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
