import type { MetadataRoute } from "next";
import { CONFIRMED_EVENTS } from "@/data/events";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const eventRoutes: MetadataRoute.Sitemap = CONFIRMED_EVENTS.map((event) => ({
    url: `${SITE_URL}/events/${event.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    {
      url: SITE_URL,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...eventRoutes,
  ];
}
