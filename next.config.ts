import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false, // the badge covers buttons on the phone; errors still show
  // The recognition model and runtime are large and rarely change; let phones keep them.
  headers: async () => [
    { source: "/recognize/:file*.onnx", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    { source: "/ort/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
  ],
  images: { remotePatterns: [new URL("https://images.metmuseum.org/CRDImages/**")] },
  // Dev only: lets a phone on the same Wi-Fi use the dev server.
  allowedDevOrigins: ["192.168.1.158"],
};

export default nextConfig;
