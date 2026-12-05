import { ContactForm } from "@/components/forms";
import { SavedNote } from "@/components/bits";
import { one } from "@/lib/days";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Contact" };

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [user, brand, query] = await Promise.all([getSessionUser(), publicBrand(), searchParams]);
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem", maxWidth: 720 }}>
      <p className="kicker">Contact</p>
      <h1>Write to the desk.</h1>
      <p className="lede">
        Questions about the software go to {brand.supportEmail}. This form does not reach a clinician and it is not a
        way to report fever or bleeding. For those words, contact your clinic or emergency services.
      </p>
      <SavedNote flag={one(query.sent)} text="The desk has the message." />
      <div className="panel">
        <ContactForm name={user?.name || ""} email={user?.email || ""} />
      </div>
      <p>
        Software author: Imran Ahmed, <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>.
      </p>
    </article>
  );
}
