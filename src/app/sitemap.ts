import type { MetadataRoute } from "next";
import { CONFIRMED_EVENTS } from "@/data/events";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/events`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/experiences`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/universe`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/contact`, changeFrequency: "weekly", priority: 0.7 },
  ];

  const eventRoutes: MetadataRoute.Sitemap = CONFIRMED_EVENTS.map((event) => ({
    url: `${SITE_URL}/events/${event.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...eventRoutes];
}
