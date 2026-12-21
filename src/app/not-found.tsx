import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

// Inside the installed app there is no browser back button, so always offer a way home.
export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        padding: "2rem 1rem",
        background: "#0e1029",
        color: "#ece7d8",
        fontFamily: "\"Readex Pro\", \"Segoe UI\", system-ui, sans-serif",
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: "26rem" }}>
        <h1 style={{ margin: "0 0 0.75rem", fontSize: "1.5rem" }}>This page isn&rsquo;t here</h1>
        <p style={{ margin: "0 0 1.5rem", color: "#aab0d4", lineHeight: 1.6 }}>
          The link may be old or mistyped. The six products, my story and how to reach me are all on
          the home page.
        </p>
        <Link
          href="/"
          style={{
            display: "inline-block",
            padding: "0.75rem 1.25rem",
            borderRadius: "999px",
            background: "#9fd3e6",
            color: "#0e1029",
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          Back to the portfolio
        </Link>
      </div>
    </main>
  );
}
