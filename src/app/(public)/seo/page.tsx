import { Metadata } from "next";
import SeoLandingPage from "@/components/public/seo-landing/SeoLandingPage";
import "@/styles/seo-platform-landing.css";

export const metadata: Metadata = {
  title: "All-in-One SEO Platform & Cloud Intelligence Suite | FusionTools",
  description:
    "Supercharge your organic search traffic with enterprise-grade keyword intelligence, deep technical crawler audits, daily SERP rank tracking, and real-time AI content optimization.",
  keywords: [
    "seo platform",
    "keyword intelligence",
    "keyword research tool",
    "technical site audit",
    "serp rank tracker",
    "ai content optimizer",
    "search intent analyzer",
    "domain overview",
    "white label seo reports",
    "semrush alternative",
    "ahrefs alternative",
    "fusiontools seo",
  ],
  alternates: {
    canonical: "/seo",
  },
  openGraph: {
    title: "All-in-One SEO Platform & Cloud Intelligence Suite | FusionTools",
    description:
      "Enterprise-grade keyword intelligence, deep technical site health crawls, automated rank tracking, and AI content scoring in one blazing-fast workspace.",
    url: "/seo",
    type: "website",
    siteName: "FusionTools",
  },
  twitter: {
    card: "summary_large_image",
    title: "All-in-One SEO Platform & Cloud Intelligence Suite | FusionTools",
    description:
      "Enterprise-grade keyword intelligence, deep technical site health crawls, automated rank tracking, and AI content scoring in one blazing-fast workspace.",
  },
};

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "FusionTools SEO Cloud Intelligence Suite",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description:
      "All-in-one SEO intelligence platform featuring keyword research, technical site audits, daily SERP tracking, and AI content optimization.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      ratingCount: "5240",
      bestRating: "5",
      worstRating: "1",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SeoLandingPage />
    </>
  );
}
