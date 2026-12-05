import { PostForm } from "@/components/forms";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New post" };

export default async function NewPostPage() {
  await requirePermission("blog.write");
  return (
    <>
      <p className="kicker">Journal</p>
      <h1>New post</h1>
      <p>Write about the clipboard. Do not add surgical steps or treatment changes.</p>
      <div className="panel">
        <PostForm />
      </div>
    </>
  );
}
