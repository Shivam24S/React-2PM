import { useMemo, useState } from "react";
import { Accordion, Col, Container, Form, Modal, Row, Spinner } from "react-bootstrap";
import { Link, useNavigate, useParams } from "react-router-dom";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../../fireBase/fireBase";
import { useAuth } from "../../context/useAuth";
import { trips } from "../../data/trip";
import { formatPrice, getDifficultyBadgeClass } from "../../utils/format";
import TripCard from "../ui/TripCard";
import {
  IconAlertCircle,
  IconArrowRight,
  IconCheck,
  IconChevronLeft,
  IconClock,
  IconCompass,
  IconMail,
  IconMapPin,
  IconMinus,
  IconPlus,
  IconShield,
  IconStar,
  IconSun,
  IconXCircle,
} from "../ui/Icons";

export default function TripDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const trip = useMemo(
    () => trips.find((item) => item.id === Number(id)),
    [id],
  );

  const relatedTrips = useMemo(() => {
    if (!trip) return [];
    return trips
      .filter((item) => item.id !== trip.id)
      .sort((a, b) => {
        const aSame = a.difficulty === trip.difficulty ? 0 : 1;
        const bSame = b.difficulty === trip.difficulty ? 0 : 1;
        return aSame - bSame || b.rating - a.rating;
      })
      .slice(0, 3);
  }, [trip]);

  const [members, setMembers] = useState(2);

  // Inquiry Modal State
  const [showInquiry, setShowInquiry] = useState(false);
  const [inquiry, setInquiry] = useState({
    tripId: null,
    name: user?.displayName || "",
    email: user?.email || "",
    message: "",
  });
  const [inquiryErrors, setInquiryErrors] = useState({});
  const [inquiryState, setInquiryState] = useState("idle"); // idle | submitting | success | error
  const [inquiryFeedback, setInquiryFeedback] = useState("");

  if (!trip) {
    return (
      <Container className="py-5 my-4">
        <div className="w-empty-state mx-auto" style={{ maxWidth: 560 }}>
          <div className="w-empty-icon">
            <IconCompass size={28} />
          </div>
          <h1 className="h3 fw-semibold mb-2">Trip not found</h1>
          <p className="text-muted mb-4">
            We couldn&apos;t find a journey matching that link. Explore our available destinations
            instead.
          </p>
          <Link to="/trips" className="w-btn w-btn-primary">
            <span>Browse All Trips</span>
            <IconArrowRight size={15} />
          </Link>
        </div>
      </Container>
    );
  }

  const estimatedTotal = trip.price * members;

  const openInquiry = () => {
    const isSameTrip = inquiry.tripId === trip.id;
    setInquiry({
      tripId: trip.id,
      name: user?.displayName || inquiry.name || "",
      email: user?.email || inquiry.email || "",
      message: isSameTrip && inquiry.message
        ? inquiry.message
        : `I'd like to learn more about ${trip.name}.`,
    });
    setInquiryErrors({});
    setInquiryState("idle");
    setInquiryFeedback("");
    setShowInquiry(true);
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (inquiry.name.trim().length < 2) errs.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiry.email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    if (inquiry.message.trim().length < 10) {
      errs.message = "Please share a brief question (at least 10 characters).";
    }
    if (Object.keys(errs).length > 0) {
      setInquiryErrors(errs);
      return;
    }

    setInquiryErrors({});
    setInquiryState("submitting");
    setInquiryFeedback("");

    try {
      await addDoc(collection(db, "inquiries"), {
        tripId: trip.id,
        tripName: trip.name,
        userId: user?.uid || null,
        name: inquiry.name.trim(),
        email: inquiry.email.trim(),
        message: inquiry.message.trim(),
        createdAt: serverTimestamp(),
      });
      setInquiryState("success");
      setInquiryFeedback(
        "Your inquiry has been saved! Our team will respond with tailored details.",
      );
    } catch (error) {
      console.error("Inquiry submission error:", error);
      setInquiryState("error");
      setInquiryFeedback(
        error?.code === "permission-denied"
          ? "Inquiries aren't enabled in Firestore rules on this project yet. You can proceed directly to booking when signed in."
          : "Could not send your inquiry right now. Please try again shortly.",
      );
    }
  };

  return (
    <Container className="py-4 py-md-5">
      {/* Breadcrumb */}
      <nav className="w-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/trips">Trips</Link>
        <span>/</span>
        <span style={{ color: "var(--w-ink)", fontWeight: 600 }}>{trip.name}</span>
      </nav>

      {/* Hero Photo Banner */}
      <div className="w-detail-hero mb-4 mb-md-5">
        <img src={trip.image} alt={`${trip.name} — ${trip.destination}`} />
        <div className="w-detail-hero-body">
          <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
            <span className={`w-badge ${getDifficultyBadgeClass(trip.difficulty)}`}>
              {trip.difficulty}
            </span>
            <span className="w-badge w-badge-glass">
              <IconStar size={12} className="text-warning" />
              <span>{trip.rating.toFixed(1)} rating</span>
            </span>
            <span className="w-badge w-badge-glass">
              <IconClock size={12} />
              <span>{trip.duration}</span>
            </span>
          </div>

          <h1>{trip.name}</h1>

          <div
            className="d-inline-flex align-items-center gap-2"
            style={{ color: "rgba(255,255,255,0.9)", fontSize: "1.02rem", fontWeight: 500 }}
          >
            <IconMapPin size={17} />
            <span>{trip.destination}</span>
          </div>
        </div>
      </div>

      {/* Main Content + Sticky Booking Sidebar */}
      <Row className="g-4 g-lg-5">
        <Col lg={8}>
          <div className="d-flex flex-column gap-4">
            {/* Overview */}
            <section className="w-panel">
              <span className="w-eyebrow mb-2">Overview</span>
              <h2 className="h4 fw-semibold mb-3">About this journey</h2>
              <p className="mb-0" style={{ color: "var(--w-text)", fontSize: "1rem", lineHeight: 1.7 }}>
                {trip.overview}
              </p>
            </section>

            {/* Highlights */}
            <section className="w-panel">
              <span className="w-eyebrow mb-2">Highlights</span>
              <h2 className="h4 fw-semibold mb-3">Experiences you&apos;ll love</h2>
              <Row xs={1} sm={2} className="g-3">
                {trip.highlights.map((item) => (
                  <Col key={item}>
                    <div
                      className="d-flex align-items-center gap-3 p-3 rounded-3 h-100"
                      style={{ background: "var(--w-bg)", border: "1px solid var(--w-border)" }}
                    >
                      <span className="w-check-icon w-check-icon--ok">
                        <IconCheck size={14} />
                      </span>
                      <span className="fw-medium" style={{ color: "var(--w-ink)" }}>
                        {item}
                      </span>
                    </div>
                  </Col>
                ))}
              </Row>
            </section>

            {/* Day-by-Day Itinerary */}
            <section className="w-panel">
              <span className="w-eyebrow mb-2">Schedule</span>
              <h2 className="h4 fw-semibold mb-3">Day-by-day itinerary</h2>
              <Accordion defaultActiveKey="0" className="w-accordion">
                {trip.itinerary.map((item, index) => (
                  <Accordion.Item eventKey={String(index)} key={`${item.day}-${item.title}`}>
                    <Accordion.Header>
                      <span className="w-day-pill">Day {item.day ?? index + 1}</span>
                      <span>{item.title}</span>
                    </Accordion.Header>
                    <Accordion.Body>{item.description}</Accordion.Body>
                  </Accordion.Item>
                ))}
              </Accordion>
            </section>

            {/* Inclusions & Exclusions */}
            <Row className="g-4">
              <Col md={6}>
                <section className="w-panel h-100">
                  <h2 className="h5 fw-semibold mb-3">What&apos;s Included</h2>
                  <ul className="w-check-list">
                    {trip.inclusions.map((item) => (
                      <li key={item}>
                        <span className="w-check-icon w-check-icon--ok">
                          <IconCheck size={13} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </Col>
              <Col md={6}>
                <section className="w-panel h-100">
                  <h2 className="h5 fw-semibold mb-3">What&apos;s Not Included</h2>
                  <ul className="w-check-list">
                    {trip.exclusions.map((item) => (
                      <li key={item}>
                        <span className="w-check-icon w-check-icon--no">
                          <IconXCircle size={13} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </Col>
            </Row>

            {/* Best Time to Visit */}
            <section
              className="w-panel d-flex flex-column flex-sm-row align-items-sm-center gap-3"
              style={{ background: "var(--w-gold-soft)", borderColor: "rgba(201,146,44,0.28)" }}
            >
              <div
                className="d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                style={{ width: 48, height: 48, background: "#ffffff", color: "#9e6d14" }}
              >
                <IconSun size={22} />
              </div>
              <div>
                <div className="small fw-bold text-uppercase" style={{ color: "#7e560d", letterSpacing: "0.08em" }}>
                  Best Time to Visit
                </div>
                <div className="fw-semibold" style={{ color: "var(--w-ink)", fontSize: "1.02rem" }}>
                  {trip.bestTimeToVisit}
                </div>
              </div>
            </section>

            <div>
              <Link to="/trips" className="w-btn w-btn-outline">
                <IconChevronLeft size={16} />
                <span>Back to All Trips</span>
              </Link>
            </div>
          </div>
        </Col>

        {/* Sticky Booking Summary */}
        <Col lg={4}>
          <aside className="w-sticky-card">
            <div className="d-flex align-items-baseline justify-content-between gap-2 mb-1">
              <span
                style={{
                  fontFamily: "var(--w-font-display)",
                  fontSize: "1.85rem",
                  fontWeight: 600,
                  color: "var(--w-ink)",
                }}
              >
                {formatPrice(trip.price)}
              </span>
              <span className="small text-muted fw-medium text-nowrap">per traveler</span>
            </div>

            <div className="d-flex align-items-center gap-2 small text-muted mb-4">
              <IconClock size={14} />
              <span>{trip.duration}</span>
              <span>·</span>
              <span>{trip.difficulty}</span>
            </div>

            <div
              className="p-3 rounded-3 mb-3"
              style={{ background: "var(--w-bg)", border: "1px solid var(--w-border)" }}
            >
              <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                <div>
                  <div className="small fw-bold" style={{ color: "var(--w-ink)" }}>
                    Travelers
                  </div>
                  <div className="text-muted text-nowrap" style={{ fontSize: "0.76rem" }}>
                    Live estimate
                  </div>
                </div>
                <div className="w-stepper">
                  <button
                    type="button"
                    className="w-stepper-btn"
                    onClick={() => setMembers((m) => Math.max(1, m - 1))}
                    disabled={members <= 1}
                    aria-label="Decrease travelers"
                  >
                    <IconMinus size={14} />
                  </button>
                  <span className="w-stepper-val" aria-live="polite">
                    {members}
                  </span>
                  <button
                    type="button"
                    className="w-stepper-btn"
                    onClick={() => setMembers((m) => Math.min(12, m + 1))}
                    disabled={members >= 12}
                    aria-label="Increase travelers"
                  >
                    <IconPlus size={14} />
                  </button>
                </div>
              </div>

              <div className="d-flex align-items-center justify-content-between pt-2 border-top small">
                <span className="text-muted">
                  {formatPrice(trip.price)} × {members}
                </span>
                <span className="fw-bold fs-6" style={{ color: "var(--w-ink)" }}>
                  {formatPrice(estimatedTotal)}
                </span>
              </div>
            </div>

            <div className="d-grid gap-2 mb-3">
              <button
                type="button"
                className="w-btn w-btn-primary w-btn-lg w-100"
                onClick={() => navigate(`/booking/${trip.id}?members=${members}`)}
              >
                <span>Reserve This Trip</span>
                <IconArrowRight size={16} />
              </button>
              <button
                type="button"
                className="w-btn w-btn-outline w-100"
                onClick={openInquiry}
              >
                <IconMail size={15} />
                <span>Send an Inquiry</span>
              </button>
            </div>

            <div
              className="d-flex align-items-center gap-2 small pt-3 border-top"
              style={{ color: "var(--w-muted)" }}
            >
              <IconShield size={16} style={{ color: "var(--w-teal)", flexShrink: 0 }} />
              <span>
                {user
                  ? "Signed in and ready to book securely."
                  : "Sign in required on the next step to confirm your booking."}
              </span>
            </div>
          </aside>
        </Col>
      </Row>

      {/* Related Trips */}
      {relatedTrips.length > 0 && (
        <section className="mt-5 pt-5 border-top">
          <div className="d-flex align-items-end justify-content-between gap-3 mb-4">
            <div>
              <span className="w-eyebrow mb-2">Keep Exploring</span>
              <h2 className="h3 fw-semibold mb-0">Similar journeys</h2>
            </div>
            <Link to="/trips" className="w-btn w-btn-outline w-btn-sm">
              View All
            </Link>
          </div>
          <Row xs={1} md={2} lg={3} className="g-4">
            {relatedTrips.map((item) => (
              <Col key={item.id}>
                <TripCard trip={item} />
              </Col>
            ))}
          </Row>
        </section>
      )}

      {/* Inquiry Modal */}
      <Modal
        show={showInquiry}
        onHide={() => {
          if (inquiryState !== "submitting") setShowInquiry(false);
        }}
        centered
      >
        <Modal.Header closeButton={inquiryState !== "submitting"} className="border-0 pb-0">
          <Modal.Title style={{ fontFamily: "var(--w-font-display)", fontSize: "1.45rem" }}>
            Ask about {trip.name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-2 pb-4 px-4">
          <p className="small text-muted mb-3">
            Have questions about dates, custom extensions, or accessibility? Send us a note.
          </p>

          {inquiryState === "success" ? (
            <div className="text-center py-3">
              <div className="w-alert w-alert-success justify-content-center mb-3">
                <IconCheck size={17} />
                <span>{inquiryFeedback}</span>
              </div>
              <button
                type="button"
                className="w-btn w-btn-ink"
                onClick={() => setShowInquiry(false)}
              >
                Done
              </button>
            </div>
          ) : (
            <Form onSubmit={handleInquirySubmit} noValidate>
              {inquiryState === "error" && (
                <div className="w-alert w-alert-error mb-3" role="alert">
                  <IconAlertCircle size={17} className="flex-shrink-0 mt-1" />
                  <span>{inquiryFeedback}</span>
                </div>
              )}

              <Form.Group className="mb-3" controlId="inquiry-name">
                <Form.Label className="w-form-label">Full Name</Form.Label>
                <Form.Control
                  type="text"
                  className={`w-control${inquiryErrors.name ? " is-invalid" : ""}`}
                  value={inquiry.name}
                  onChange={(e) => setInquiry((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Your name"
                />
                {inquiryErrors.name && (
                  <div className="invalid-feedback d-block">{inquiryErrors.name}</div>
                )}
              </Form.Group>

              <Form.Group className="mb-3" controlId="inquiry-email">
                <Form.Label className="w-form-label">Email Address</Form.Label>
                <Form.Control
                  type="email"
                  className={`w-control${inquiryErrors.email ? " is-invalid" : ""}`}
                  value={inquiry.email}
                  onChange={(e) => setInquiry((p) => ({ ...p, email: e.target.value }))}
                  placeholder="you@example.com"
                />
                {inquiryErrors.email && (
                  <div className="invalid-feedback d-block">{inquiryErrors.email}</div>
                )}
              </Form.Group>

              <Form.Group className="mb-4" controlId="inquiry-message">
                <Form.Label className="w-form-label">Your Question</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  className={`w-control${inquiryErrors.message ? " is-invalid" : ""}`}
                  value={inquiry.message}
                  onChange={(e) => setInquiry((p) => ({ ...p, message: e.target.value }))}
                  placeholder="Tell us what you'd like to know..."
                />
                {inquiryErrors.message && (
                  <div className="invalid-feedback d-block">{inquiryErrors.message}</div>
                )}
              </Form.Group>

              <div className="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="w-btn w-btn-outline"
                  onClick={() => setShowInquiry(false)}
                  disabled={inquiryState === "submitting"}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-btn w-btn-primary"
                  disabled={inquiryState === "submitting"}
                >
                  {inquiryState === "submitting" ? (
                    <>
                      <Spinner size="sm" animation="border" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <span>Send Inquiry</span>
                  )}
                </button>
              </div>
            </Form>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
}
