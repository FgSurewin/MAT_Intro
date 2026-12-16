import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { remotePatterns: [new URL("https://images.metmuseum.org/CRDImages/**")] },
  // Dev only: lets a phone on the same Wi-Fi use the dev server.
  allowedDevOrigins: ["192.168.1.158"],
};

export default nextConfig;
