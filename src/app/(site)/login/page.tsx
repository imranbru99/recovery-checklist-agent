import Link from "next/link";
import { LoginForm } from "@/components/forms";
import { safeNext } from "@/lib/validators";
import { getSessionUser } from "@/server/session";
import { redirect } from "next/navigation";

export const metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
  const query = await searchParams;
  const next = safeNext(typeof query.next === "string" ? query.next : "/dashboard");
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem", maxWidth: 560 }}>
      <p className="kicker">Account</p>
      <h1>Sign in to the list.</h1>
      <p className="lede">Patients tick. Staff keep the labels. Admins also manage roles.</p>
      <div className="panel">
        <LoginForm next={next} />
      </div>
      <p>
        New here? <Link href="/register">Create a patient account</Link>
      </p>
    </article>
  );
}
