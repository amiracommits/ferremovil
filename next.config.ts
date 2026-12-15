import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ubucbdnmyamacksfhynh.supabase.co",
        pathname: "/storage/v1/object/public/img_de_productos/**",
      },
      {
        protocol: "https",
        hostname: "ubucbdnmyamacksfhynh.storage.supabase.co",
        pathname: "/storage/v1/object/public/img_de_productos/**",
      },
    ],
  },
  experimental: {
    agentFeedback: true,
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
