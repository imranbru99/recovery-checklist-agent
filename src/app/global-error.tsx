"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#fffcf9", color: "#3a2a22", padding: "2rem" }}>
        <h1>Aftercare List needs a moment</h1>
        <p>The page failed before it could render. This is not a care instruction.</p>
        {error.digest ? <p>Reference {error.digest}</p> : null}
        <button type="button" onClick={() => reset()}>
          Try again
        </button>
      </body>
    </html>
  );
}
