import Link from "next/link";

export const metadata = { title: "FAQ" };

const ITEMS = [
  [
    "What does the big number mean?",
    "It is ticks done / tasks. If 11 boxes are ticked and the clinic entered 21 tasks, the list shows 11 / 21.",
  ],
  [
    "Who writes the tasks?",
    "The clinic desk enters them. A new list starts with Walk, Medication taken, and Wound photo note on each of seven days. Staff can rename a label. The patient ticks.",
  ],
  [
    "Does a tick change my medication?",
    "No. Medication taken means the patient marked that the doses the clinic already listed were taken. The app does not name a drug and does not change a dose.",
  ],
  [
    "Where is the wound photo?",
    "It is not uploaded here. Wound photo note is a tick, plus any words the patient types. The list does not look at a picture.",
  ],
  [
    "What if I type fever or bleeding?",
    "The page shows: contact your clinic or emergency services. That is the whole notice. The list does not add steps.",
  ],
  [
    "What is RECOVERY_PROGRESS?",
    "A job that stores the same fraction when listEnabled is on. The clipboard still shows the live fraction if the job has not run.",
  ],
  [
    "Can staff delete my account?",
    "No. Staff cannot delete users and cannot edit role permissions. An admin can.",
  ],
];

export default function FaqPage() {
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">FAQ</p>
      <h1>Questions the desk already hears.</h1>
      <div className="fields">
        {ITEMS.map(([title, body]) => (
          <section key={title} className="panel">
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
      </div>
      <p>
        <Link href="/guide">The in-app guide says the same thing</Link>
      </p>
    </article>
  );
}
