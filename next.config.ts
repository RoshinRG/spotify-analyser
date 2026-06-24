import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.scdn.co',
      },
      {
        protocol: 'https',
        hostname: '*.spotifycdn.com',
      },
      {
        protocol: 'https',
        hostname: 'platform-lookaside.fbsbx.com',
      },
    ],
  },
  // Ensure native modules are excluded from bundle chunks and loaded as external dependencies
  serverExternalPackages: ['@resvg/resvg-js', 'sharp'],
};

export default nextConfig;
