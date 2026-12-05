import { notFound } from "next/navigation";
import { SavedNote } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { one } from "@/lib/days";
import { prisma } from "@/lib/db";
import { deletePost } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Edit post" };

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <>
      <p className="kicker">Journal</p>
      <h1>{post.title}</h1>
      <SavedNote flag={one(query.saved)} text="Post saved." />
      <div className="panel">
        <PostForm post={post} />
      </div>
      <form action={deletePost} style={{ marginTop: "0.8rem" }}>
        <input type="hidden" name="id" value={post.id} />
        <button className="btn btn-bad" type="submit">
          Delete post
        </button>
      </form>
    </>
  );
}
