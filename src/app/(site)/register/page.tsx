import Link from "next/link";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/forms";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Create account" };

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem", maxWidth: 560 }}>
      <p className="kicker">Account</p>
      <h1>Create a patient account.</h1>
      <p className="lede">
        A new account can sign in and wait for the clinic to open a seven-day list. Registration does not start care
        and does not name a procedure.
      </p>
      <div className="panel">
        <RegisterForm />
      </div>
      <p>
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </article>
  );
}
