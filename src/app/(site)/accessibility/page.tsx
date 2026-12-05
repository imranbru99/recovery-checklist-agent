export const metadata = { title: "Access" };

export default function AccessibilityPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">Access</p>
      <h1>The clipboard is text first.</h1>
      <p>
        Pages use a white sheet and soft clay marks. Body text is dark brown on white in the light theme. Buttons and
        links show a visible focus ring. A skip link jumps to the main region.
      </p>
      <p>
        Ticks are buttons with text, not color alone. The fraction is written as numbers, for example 11 / 21, and
        also exposed to assistive tech as a count. The clinic contact line uses a text alert, not only a color.
      </p>
      <p>
        The desk navigation lists the same pages on a narrow screen, in a row you can scroll. A night paper theme is
        available from the header. Printing hides the navigation and keeps the list.
      </p>
      <p>If a control is hard to use, write through the contact form and name the page.</p>
    </article>
  );
}
