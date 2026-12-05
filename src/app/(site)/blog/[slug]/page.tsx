import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDay } from "@/lib/days";
import { prisma } from "@/lib/db";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  return { title: post?.title ?? "Journal" };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) notFound();
  const paragraphs = post.content.split(/\n\n+/).filter(Boolean);
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">
        {formatDay(post.publishedAt)} · {post.authorName}
      </p>
      <h1>{post.title}</h1>
      <p className="lede">{post.excerpt}</p>
      {paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 48)}>{paragraph}</p>
      ))}
      <p>
        <Link href="/blog">All posts</Link>
      </p>
    </article>
  );
}
