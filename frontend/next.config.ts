import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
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
  async redirects() {
    return [
      {
        source: "/issues",
        destination: "/dashboard/issues",
        permanent: false,
      },
      {
        source: "/issues/:id",
        destination: "/dashboard/issues/:id",
        permanent: false,
      },
      {
        source: "/investigations",
        destination: "/dashboard/investigations",
        permanent: false,
      },
      {
        source: "/settings",
        destination: "/dashboard/settings",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
