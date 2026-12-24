import { useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import BrandMark from "./BrandMark";
import { IconArrowRight, IconCheck } from "./Icons";

const POPULAR_DESTINATIONS = [
  { id: 1, label: "Paris, France" },
  { id: 2, label: "Bali, Indonesia" },
  { id: 4, label: "Swiss Alps" },
  { id: 5, label: "Tokyo, Japan" },
  { id: 7, label: "Santorini, Greece" },
  { id: 16, label: "Amalfi Coast, Italy" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | error | subscribed
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    setStatus("subscribed");
    setErrorMsg("");
    setEmail("");
  };

  return (
    <footer className="w-footer">
      <Container>
        <Row className="g-5">
          <Col lg={4} md={6}>
            <Link to="/" className="w-brand text-white mb-3">
              <BrandMark light size={30} />
              <span>Wanderly</span>
            </Link>
            <p className="mt-3 mb-0" style={{ maxWidth: 340, fontSize: "0.94rem", lineHeight: 1.7 }}>
              Thoughtfully curated international journeys designed for travelers who seek depth,
              comfort, and unforgettable moments beyond the ordinary.
            </p>
          </Col>

          <Col lg={2} md={6} xs={6}>
            <h4 className="w-footer-heading">Explore</h4>
            <Link to="/" className="w-footer-link">Home</Link>
            <Link to="/trips" className="w-footer-link">All Trips</Link>
            <Link to="/myBookings" className="w-footer-link">My Bookings</Link>
            <Link to="/auth" className="w-footer-link">Sign In</Link>
          </Col>

          <Col lg={2} md={6} xs={6}>
            <h4 className="w-footer-heading">Top Escapes</h4>
            {POPULAR_DESTINATIONS.map((item) => (
              <Link key={item.id} to={`/trips/${item.id}`} className="w-footer-link">
                {item.label}
              </Link>
            ))}
          </Col>

          <Col lg={4} md={6}>
            <h4 className="w-footer-heading">Travel Dispatches</h4>
            <p className="small mb-3" style={{ color: "rgba(255,255,255,0.68)" }}>
              Seasonal itineraries, hidden gems, and early-access escapes delivered occasionally.
            </p>

            {status === "subscribed" ? (
              <div
                className="d-flex align-items-center gap-2 px-3 py-2 rounded-pill"
                style={{
                  background: "rgba(30, 107, 107, 0.35)",
                  border: "1px solid rgba(114, 211, 200, 0.35)",
                  color: "#d4f5f0",
                  fontSize: "0.88rem",
                }}
                role="status"
              >
                <IconCheck size={16} />
                <span>You&apos;re on the list — welcome aboard.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate>
                <div className="w-newsletter-form">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === "error") setStatus("idle");
                    }}
                    placeholder="you@example.com"
                    aria-label="Email address for newsletter"
                  />
                  <button type="submit" className="w-btn w-btn-primary w-btn-sm">
                    <span>Join</span>
                    <IconArrowRight size={14} />
                  </button>
                </div>
                {status === "error" && (
                  <p className="small mt-2 mb-0" style={{ color: "#f6b3a1" }} role="alert">
                    {errorMsg}
                  </p>
                )}
              </form>
            )}
          </Col>
        </Row>

        <div className="w-footer-bottom d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
          <span>© 2026 Wanderly. All rights reserved.</span>
          <span>Crafted for curious travelers worldwide.</span>
        </div>
      </Container>
    </footer>
  );
}
