import type { NextConfig } from "next";
import path from "path";
import withPWA from "next-pwa";

const nextConfig: NextConfig = {
  /* config options here */
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Ensure that all imports of 'yjs' resolve to the same instance
      config.resolve.alias["yjs"] = path.resolve(__dirname, "node_modules/yjs");
    }
    return config;
  },
  // trailingSlash: true,
  images: {
    remotePatterns: [
      {
        hostname: "ui-avatars.com",
      },
      {
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default withPWA({
  // ...nextConfig,
  dest: "public",
  // disable: process.env.NODE_ENV === "development",        // disable PWA in the development environment
  register: true, // register the PWA service worker
  skipWaiting: true,
});
