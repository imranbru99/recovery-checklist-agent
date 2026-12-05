import Link from "next/link";
import { prisma } from "@/lib/db";
import { publicBrand } from "@/lib/settings";

export default async function HomePage() {
  const [brand, quotes, plans] = await Promise.all([
    publicBrand(),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);

  const sample = [
    ["Day 1", "3 / 3", "All ticks done"],
    ["Day 2", "3 / 3", "Note watched"],
    ["Day 3", "3 / 3", "All ticks done"],
    ["Day 4", "2 / 3", "One tick open"],
    ["Day 5", "0 / 3", "Today on the sample"],
    ["Day 6", "0 / 3", "Still ahead"],
    ["Day 7", "0 / 3", "Last clipboard day"],
  ];

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <p className="kicker">{brand.clinicLabel}</p>
          <h1>Tick the tasks the clinic already wrote down.</h1>
          <p className="lede">
            {brand.companyName} keeps a seven-day clipboard after a procedure the clinic has already named. Each day
            holds the labels the desk entered, such as a walk, medication taken, and a wound photo note. Progress is
            ticks done / tasks.
          </p>
          <div className="row-actions">
            <Link className="btn" href="/register">
              Create an account
            </Link>
            <Link className="btn btn-ghost" href="/how-it-works">
              See the fraction
            </Link>
          </div>
          <p className="quiet-note">
            The list does not describe the procedure, does not give surgical steps, and does not change treatment. If a
            note contains fever or bleeding, the page shows: contact your clinic or emergency services.
          </p>
        </div>
        <article className="sheet">
          <p className="kicker">Sample day, not a patient record</p>
          <p className="fraction">
            2 <span>/ 3</span>
          </p>
          <p>Ticks done / tasks on one sample day.</p>
          <ul className="fields" style={{ listStyle: "none", padding: 0 }}>
            <li className="tick">
              <span className="tick-label">
                <span className="dot" data-on="true" /> Walk
              </span>
            </li>
            <li className="tick">
              <span className="tick-label">
                <span className="dot" data-on="true" /> Medication taken
              </span>
            </li>
            <li className="tick">
              <span className="tick-label">
                <span className="dot" /> Wound photo note
              </span>
            </li>
          </ul>
        </article>
      </section>

      <section className="day-strip" aria-label="Sample seven days" style={{ marginTop: "0.4rem" }}>
        {sample.map(([day, fraction, note]) => (
          <article key={day} className="day-pill">
            <span className="muted">{day}</span>
            <strong>{fraction}</strong>
            <span className="muted">{note}</span>
          </article>
        ))}
      </section>

      <section className="split" style={{ marginTop: "1.6rem" }}>
        <article className="panel">
          <h2>The clinic names it. The patient ticks it.</h2>
          <p>
            Staff type the procedure name the clinic already uses, then the daily labels. The patient marks each label
            done or not done. A wound photo note is a tick that a note was made. The photo itself stays off this list.
          </p>
          <Link href="/ticks">What a tick means</Link>
        </article>
        <article className="panel">
          <h2>One fraction for the whole clipboard.</h2>
          <p>
            Add the ticks that are done. Divide by the number of tasks the clinic entered. Empty boxes stay in the
            count. They are not dropped and they are not treated as a new care plan.
          </p>
          <Link href="/clinic">Where the procedure name comes from</Link>
        </article>
      </section>

      <section style={{ marginTop: "1.6rem" }}>
        <h2>Notes from people who use a paper card</h2>
        <div className="card-grid">
          {quotes.map((quote) => (
            <blockquote key={quote.id} className="card">
              <p className="quote">“{quote.quote}”</p>
              <p>
                {quote.name}
                <br />
                <span className="muted">{quote.role}</span>
              </p>
            </blockquote>
          ))}
        </div>
      </section>

      <section style={{ marginTop: "1.6rem", marginBottom: "2rem" }}>
        <h2>Self-hosted tiers</h2>
        <div className="plan-grid">
          {plans.map((plan) => (
            <article key={plan.id} className="card" style={plan.highlighted ? { outline: "2px solid var(--clay-deep)" } : undefined}>
              <p className="kicker">{plan.period}</p>
              <h3>
                {plan.name} · {plan.price}
              </h3>
              <p>{plan.description}</p>
            </article>
          ))}
        </div>
        <p>
          <Link href="/pricing">Compare tiers</Link>
        </p>
      </section>
    </div>
  );
}
