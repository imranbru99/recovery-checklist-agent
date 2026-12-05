import Link from "next/link";
import { formatDay } from "@/lib/days";
import { prisma } from "@/lib/db";

export const metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Journal</p>
      <h1>Notes about the clipboard.</h1>
      <p className="lede">Short pieces on ticks, the fraction, and what the list refuses to do.</p>
      <div className="fields">
        {posts.map((post) => (
          <article key={post.id} className="panel">
            <p className="kicker">
              {formatDay(post.publishedAt)} · {post.authorName}
            </p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
          </article>
        ))}
        {posts.length === 0 ? <p>No posts are published yet.</p> : null}
      </div>
    </article>
  );
}
