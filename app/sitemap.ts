import type { MetadataRoute } from "next";
import { reader } from "@/lib/reader";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://chiara.mascellani.it";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    "",
    "/blog",
    "/chi-sono",
    "/community",
    "/corso-universitario",
    "/storytelling-eventi-tango",
    "/contatti",
    "/privacy",
    "/cookie-policy",
  ];
  const staticUrls = staticPaths.map((path) => ({ url: `${SITE_URL}${path}` }));

  const posts = await reader.collections.posts.all();
  const postUrls = posts
    .filter((p) => p.entry.status === "published")
    .map((p) => ({ url: `${SITE_URL}/blog/${p.slug}` }));

  return [...staticUrls, ...postUrls];
}
