import { ErrorNote, SavedNote } from "@/components/bits";
import { one } from "@/lib/days";
import { prisma } from "@/lib/db";
import { deletePricing, savePricing } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Tiers" };

export default async function PricingAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <p className="kicker">Tiers</p>
      <h1>Install prices</h1>
      <SavedNote flag={one(query.saved)} text="Tiers updated." />
      <ErrorNote text={one(query.error) === "fields" ? "Name and price are required." : ""} />
      <p className="muted">Separate features with a vertical bar. These prices are for software, not for care.</p>
      {rows.map((row) => (
        <form key={row.id} className="panel fields" action={savePricing} style={{ marginBottom: "0.8rem" }}>
          <input type="hidden" name="id" value={row.id} />
          <div className="inline-fields">
            <label>
              Name
              <input name="name" defaultValue={row.name} required />
            </label>
            <label>
              Price
              <input name="price" defaultValue={row.price} required />
            </label>
          </div>
          <div className="inline-fields">
            <label>
              Period
              <input name="period" defaultValue={row.period} />
            </label>
            <label>
              Order
              <input name="sortOrder" type="number" defaultValue={row.sortOrder} />
            </label>
          </div>
          <label>
            Description
            <textarea name="description" defaultValue={row.description} />
          </label>
          <label>
            Features
            <textarea name="features" defaultValue={row.features} />
          </label>
          <label>
            <span>
              <input type="checkbox" name="highlighted" defaultChecked={row.highlighted} /> Highlighted
            </span>
          </label>
          <button className="btn" type="submit">
            Save tier
          </button>
        </form>
      ))}
      {rows.map((row) => (
        <form key={`${row.id}-delete`} action={deletePricing}>
          <input type="hidden" name="id" value={row.id} />
          <button className="btn btn-ghost" type="submit">
            Remove {row.name}
          </button>
        </form>
      ))}
      <form className="panel fields" action={savePricing} style={{ marginTop: "1rem" }}>
        <h2>New tier</h2>
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Price
          <input name="price" required />
        </label>
        <label>
          Period
          <input name="period" defaultValue="install" />
        </label>
        <label>
          Description
          <textarea name="description" />
        </label>
        <label>
          Features
          <textarea name="features" placeholder="One line|Another line" />
        </label>
        <button className="btn" type="submit">
          Add tier
        </button>
      </form>
    </>
  );
}
