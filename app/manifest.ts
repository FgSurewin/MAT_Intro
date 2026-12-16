import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "大都会私人导览",
    short_name: "大都会导览",
    description: "纽约大都会艺术博物馆 · 中文随身导览",
    start_url: "/",
    display: "standalone",
    background_color: "#171b18",
    theme_color: "#171b18",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
