import type { MetadataRoute } from "next";
import { LOCAL_ROUTE_PAGES, SITE_URL } from "@/data/seoConfig";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const localEntries: MetadataRoute.Sitemap = LOCAL_ROUTE_PAGES.map((route) => ({
    url: `${SITE_URL}/${route.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  return [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...localEntries,
  ];
}
