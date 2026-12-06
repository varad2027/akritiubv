import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventDetailView } from "@/components/events/EventDetailView";
import {
  CONFIRMED_EVENTS,
  getEventBySlug,
  getRelatedEvents,
} from "@/data/events";
import { SITE_INFO } from "@/lib/navigation";

interface EventPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return CONFIRMED_EVENTS.map((event) => ({
    slug: event.slug,
  }));
}

export async function generateMetadata({
  params,
}: EventPageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = getEventBySlug(slug);

  if (!event) {
    return {
      title: "Event Not Found",
      description: `The requested event could not be found on ${SITE_INFO.name} — ${SITE_INFO.institution}.`,
    };
  }

  const description =
    event.description ??
    `${event.name} at ${SITE_INFO.name} (${SITE_INFO.theme}), organized by ${SITE_INFO.institution}. Official event details pending release.`;

  return {
    title: `${event.name} (${event.code})`,
    description,
    alternates: {
      canonical: `/events/${event.slug}`,
    },
    openGraph: {
      title: `${event.name} (${event.code}) | ${SITE_INFO.name}`,
      description,
      type: "article",
      images: [
        {
          url: "/images/nebula-genesis-hero.jpg",
          width: 1408,
          height: 768,
          alt: `${event.name} — ${SITE_INFO.name} (${SITE_INFO.theme})`,
        },
      ],
    },
  };
}

export default async function EventDetailPage({ params }: EventPageProps) {
  const { slug } = await params;
  const event = getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const relatedEvents = getRelatedEvents(event.slug, 3);

  return <EventDetailView event={event} relatedEvents={relatedEvents} />;
}
