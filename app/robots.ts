import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://chiara.mascellani.it";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/keystatic" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
