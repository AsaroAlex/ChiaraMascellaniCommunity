import type { Metadata } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://chiara.mascellani.it";
const SITE_NAME = "Chiara Mascellani Tango";
const AUTHOR = "Chiara Mascellani";

// Helper per Metadata (title/description/canonical/OG) coerenti.
export function buildMetadata({
  title,
  description,
  path = "/",
}: {
  title: string;
  description?: string;
  path?: string;
}): Metadata {
  const url = new URL(path, SITE_URL).toString();
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: "it_IT",
      type: "website",
    },
  };
}

// JSON-LD Schema.org — solo Person + BlogPosting (niente LocalBusiness: no sede/P.IVA).
export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: AUTHOR,
    url: SITE_URL,
  };
}

export function blogPostingJsonLd({
  title,
  description,
  slug,
  datePublished,
}: {
  title: string;
  description?: string;
  slug: string;
  datePublished?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished,
    url: new URL(`/blog/${slug}`, SITE_URL).toString(),
    author: { "@type": "Person", name: AUTHOR },
  };
}
