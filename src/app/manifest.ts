import type { MetadataRoute } from "next";

/** Keeps every page inside the app when it is opened from the home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lang",
    short_name: "Lang",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f3eddf",
    theme_color: "#f3eddf",
    icons: [{ src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
  };
}
