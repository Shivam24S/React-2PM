import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";
import BrandMark from "./BrandMark";
import { IconArrowRight, IconChevronLeft } from "./Icons";

export default function ErrorPage({ notFound = false }) {
  const error = useRouteError();
  const isRouterError = isRouteErrorResponse(error);
  const status = notFound ? 404 : isRouterError ? error.status : 500;
  const is404 = status === 404;

  const heading = is404
    ? "This route wandered off the map"
    : "We hit an unexpected detour";

  const description = is404
    ? "The page you're looking for doesn't exist or may have moved. Let's get you back to exploring."
    : (isRouterError ? error.statusText : error?.message) ||
      "Something went wrong on our end. Please try again in a moment.";

  return (
    <div className="w-state-page">
      <div className="w-state-card">
        <div className="d-inline-flex align-items-center gap-2 mb-4">
          <BrandMark size={26} />
          <span
            style={{
              fontFamily: "var(--w-font-display)",
              fontSize: "1.25rem",
              fontWeight: 600,
              color: "var(--w-ink)",
            }}
          >
            Wanderly
          </span>
        </div>

        <div className="w-error-code">{is404 ? "404" : "Oops"}</div>
        <h1 className="h4 fw-semibold mb-2">{heading}</h1>
        <p className="mb-4 mx-auto" style={{ color: "var(--w-muted)", maxWidth: 380, fontSize: "0.95rem" }}>
          {description}
        </p>

        <div className="d-flex justify-content-center gap-2 flex-wrap">
          <Link to="/" className="w-btn w-btn-primary">
            <span>Back to Home</span>
            <IconArrowRight size={15} />
          </Link>
          <button
            type="button"
            className="w-btn w-btn-outline"
            onClick={() => window.history.back()}
          >
            <IconChevronLeft size={15} />
            <span>Go Back</span>
          </button>
        </div>

        <p className="small mt-4 mb-0" style={{ color: "var(--w-muted-light)" }}>
          © 2026 Wanderly. All rights reserved.
        </p>
      </div>
    </div>
  );
}
