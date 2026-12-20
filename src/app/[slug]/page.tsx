import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import LocalRoutePage from "@/components/LocalRoutePage";
import {
  GEO_META,
  LOCAL_ROUTE_PAGES,
  SITE_URL,
  buildLocalRouteJsonLd,
  getLocalRouteBySlug,
} from "@/data/seoConfig";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCAL_ROUTE_PAGES.map((route) => ({
    slug: route.slug,
  }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const route = getLocalRouteBySlug(slug);

  if (!route) {
    return {};
  }

  const canonicalPath = `/${route.slug}`;
  const fullUrl = `${SITE_URL}${canonicalPath}`;

  return {
    title: route.metaTitle,
    description: route.metaDescription,
    keywords: route.keywords,
    alternates: {
      canonical: canonicalPath,
      languages: {
        "es-UY": canonicalPath,
        "es": canonicalPath,
      },
    },
    openGraph: {
      title: `${route.metaTitle} | JM Traslados Uruguay`,
      description: route.metaDescription,
      url: fullUrl,
      siteName: "JM Traslados Uruguay",
      locale: GEO_META.locale,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${route.metaTitle} | JM Traslados`,
      description: route.metaDescription,
    },
  };
}

export default async function LocalSeoRoute({ params }: PageProps) {
  const { slug } = await params;
  const route = getLocalRouteBySlug(slug);

  if (!route) {
    notFound();
  }

  return (
    <>
      <JsonLd data={buildLocalRouteJsonLd(route)} />
      <LocalRoutePage route={route} />
    </>
  );
}
