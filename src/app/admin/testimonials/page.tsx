import { ErrorNote, SavedNote } from "@/components/bits";
import { one } from "@/lib/days";
import { prisma } from "@/lib/db";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const rows = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <p className="kicker">Quotes</p>
      <h1>Public quotes</h1>
      <SavedNote flag={one(query.saved)} text="Quotes updated." />
      <ErrorNote text={one(query.error) === "fields" ? "Name, role, and quote are required." : ""} />
      <div className="fields">
        {rows.map((row) => (
          <form key={row.id} className="panel fields" action={saveTestimonial}>
            <input type="hidden" name="id" value={row.id} />
            <div className="inline-fields">
              <label>
                Name line
                <input name="name" defaultValue={row.name} required />
              </label>
              <label>
                Role line
                <input name="role" defaultValue={row.role} required />
              </label>
            </div>
            <label>
              Quote
              <textarea name="quote" defaultValue={row.quote} required />
            </label>
            <div className="inline-fields">
              <label>
                Order
                <input name="sortOrder" type="number" defaultValue={row.sortOrder} />
              </label>
              <label>
                <span>
                  <input type="checkbox" name="published" defaultChecked={row.published} /> Published
                </span>
              </label>
            </div>
            <div className="row-actions">
              <button className="btn" type="submit">
                Save quote
              </button>
            </div>
          </form>
        ))}
        {rows.map((row) => (
          <form key={`${row.id}-delete`} action={deleteTestimonial}>
            <input type="hidden" name="id" value={row.id} />
            <button className="btn btn-ghost" type="submit">
              Remove “{row.name}”
            </button>
          </form>
        ))}
      </div>
      <form className="panel fields" action={saveTestimonial} style={{ marginTop: "1rem" }}>
        <h2>New quote</h2>
        <label>
          Name line
          <input name="name" required />
        </label>
        <label>
          Role line
          <input name="role" required />
        </label>
        <label>
          Quote
          <textarea name="quote" required />
        </label>
        <label>
          Order
          <input name="sortOrder" type="number" defaultValue={rows.length + 1} />
        </label>
        <label>
          <span>
            <input type="checkbox" name="published" defaultChecked /> Published
          </span>
        </label>
        <button className="btn" type="submit">
          Add quote
        </button>
      </form>
    </>
  );
}
