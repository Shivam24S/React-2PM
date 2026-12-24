import BrandMark from "./BrandMark";

export default function LoadingPage({ message = "Preparing your next escape..." }) {
  return (
    <div className="w-state-page" role="status" aria-live="polite">
      <div className="w-state-card">
        <div className="d-inline-flex align-items-center gap-2 mb-4">
          <BrandMark size={28} />
          <span
            style={{
              fontFamily: "var(--w-font-display)",
              fontSize: "1.35rem",
              fontWeight: 600,
              color: "var(--w-ink)",
            }}
          >
            Wanderly
          </span>
        </div>

        <div className="w-loader-ring" aria-hidden="true" />

        <h2 className="h4 fw-semibold mb-2">Just a moment</h2>
        <p className="mb-0" style={{ color: "var(--w-muted)", fontSize: "0.95rem" }}>
          {message}
        </p>

        <p className="small mt-4 mb-0" style={{ color: "var(--w-muted-light)" }}>
          © 2026 Wanderly
        </p>
      </div>
    </div>
  );
}
