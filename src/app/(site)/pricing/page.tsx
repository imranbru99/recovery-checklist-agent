import Link from "next/link";
import { prisma } from "@/lib/db";

export const metadata = { title: "Tiers" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Tiers</p>
      <h1>Install it where the clinic already keeps its desk.</h1>
      <p className="lede">
        Prices are for the software install. They are not a clinical package and they do not include a change to
        anyone&apos;s care.
      </p>
      <div className="plan-grid">
        {plans.map((plan) => (
          <article key={plan.id} className="card" style={plan.highlighted ? { outline: "2px solid var(--clay-deep)" } : undefined}>
            <p className="kicker">{plan.period}</p>
            <h2>
              {plan.name} · {plan.price}
            </h2>
            <p>{plan.description}</p>
            <ul>
              {plan.features.split("|").map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <p>
        <Link href="/contact">Ask the desk about an install</Link>
      </p>
    </article>
  );
}
