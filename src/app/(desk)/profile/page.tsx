import { SavedNote } from "@/components/bits";
import { PasswordForm, ProfileForm } from "@/components/forms";
import { one } from "@/lib/days";
import { requireUser } from "@/server/session";

export const metadata = { title: "Profile" };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const flag = one(query.saved);
  return (
    <>
      <p className="kicker">{user.role}</p>
      <h1>{user.name}</h1>
      <SavedNote flag={flag} text={flag === "password" ? "Password changed." : "Profile saved."} />
      <p className="muted">{user.email}</p>
      <div className="split">
        <section className="panel">
          <h2>Contact details</h2>
          <ProfileForm name={user.name} phone={user.phone} address={user.address} />
        </section>
        <section className="panel">
          <h2>Password</h2>
          <PasswordForm />
        </section>
      </div>
    </>
  );
}
