import { reader } from "@/lib/reader";

// Pre-render statico degli articoli pubblicati (params async — convenzione Next 16).
export async function generateStaticParams() {
  const posts = await reader.collections.posts.all();
  return posts
    .filter((p) => p.entry.status === "published")
    .map((p) => ({ slug: p.slug }));
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  // Stub: il rendering del contenuto MDX + SEO/JSON-LD verrà in fase UI.
  return <main>{slug}</main>;
}
