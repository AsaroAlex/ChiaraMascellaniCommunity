import { reader } from "@/lib/reader";

// Blog index — stub: verifica che il reader Keystatic legga la collection (anche vuota).
export default async function BlogPage() {
  const posts = await reader.collections.posts.all();
  const published = posts.filter((p) => p.entry.status === "published");
  return <main>Blog ({published.length})</main>;
}
