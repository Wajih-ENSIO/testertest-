import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Codex — Your Life, Your Campaign",
    short_name: "Codex",
    description: "A welcoming fantasy companion for quests, habits, reflection, and personal progression.",
    start_url: "/",
    display: "standalone",
    background_color: "#f3f1e7",
    theme_color: "#edf1e6",
    orientation: "any",
    icons: [
      {
        src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Crect width='512' height='512' rx='112' fill='%23edf1e6'/%3E%3Cpath d='M350 86 205 232l-48-18-48 94 94-48-18-48L350 86z' fill='%23a77c32'/%3E%3Cpath d='M144 390h224' stroke='%23548d69' stroke-width='28' stroke-linecap='round'/%3E%3C/svg%3E",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
