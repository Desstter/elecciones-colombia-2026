import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/api/snapshot",
        headers: [
          {
            key: "Cache-Control",
            // CDN cache: serve fast, revalidate in background, tolerate source outages
            value: "public, s-maxage=20, stale-while-revalidate=120",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
