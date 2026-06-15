import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Quizbit — Coding Quiz Arcade",
    short_name: "Quizbit",
    description:
      "A fast, fun coding quiz arcade. Test yourself across 16 languages and climb the ranks.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#07060f",
    theme_color: "#07060f",
    categories: ["games", "education", "developer"],
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
