import { agents } from "@/lib/agents";
import type { MetadataRoute } from "next";

const PAGES = ["", "/research", "/vertex", ...agents.map((a) => `/vertex/${a.slug}`), "/play", "/contact"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: `https://singuron.com${path}`, lastModified: new Date() }));
}
