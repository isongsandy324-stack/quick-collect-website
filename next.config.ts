import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85, 90, 94, 95],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/contact-us",
        destination: "/help-center",
        permanent: true,
      },
      {
        source: "/bulk-transfer",
        destination: "/international-transfers",
        permanent: true,
      },
      {
        source: "/bulk-transfers",
        destination: "/international-transfers",
        permanent: true,
      },
      {
        source: "/education",
        destination: "/international-transfers",
        permanent: true,
      },
      {
        source: "/school-fees",
        destination: "/international-transfers",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
