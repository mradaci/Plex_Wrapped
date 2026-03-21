import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.plex.direct" },
      { protocol: "http", hostname: "**" },
    ],
  },
};

export default nextConfig;
