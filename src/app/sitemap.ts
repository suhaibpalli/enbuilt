import type { MetadataRoute } from "next";
import { PROJECTS_DATA } from "@/lib/projects-data";

const SITE_URL = "https://enbuiltdesign.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/projects`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/services`, changeFrequency: "yearly", priority: 0.8 },
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.6 },
  ];

  const projects: MetadataRoute.Sitemap = Object.keys(PROJECTS_DATA).map((slug) => ({
    url: `${SITE_URL}/projects/${slug}`,
    changeFrequency: "yearly",
    priority: 0.7,
  }));

  return [...pages, ...projects];
}
