import { useMemo, useState } from "react";
import { Col, Container, Form, Row, Spinner } from "react-bootstrap";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../../fireBase/fireBase";
import { useAuth } from "../../context/useAuth";
import { trips } from "../../data/trip";
import { formatPrice, getDifficultyBadgeClass } from "../../utils/format";
import {
  IconAlertCircle,
  IconArrowRight,
  IconCalendar,
  IconCheck,
  IconChevronLeft,
  IconClock,
  IconCompass,
  IconMapPin,
  IconMinus,
  IconPlus,
  IconShield,
  IconStar,
  IconUsers,
} from "../ui/Icons";

function getTodayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().split("T")[0];
}

function clampMembers(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 1;
  return Math.min(12, Math.max(1, Math.round(num)));
}

function BookingInner({ user, trip, initialMembers }) {
  const todayISO = useMemo(() => getTodayISO(), []);

  const [form, setForm] = useState({
    name: user?.displayName || "",
    email: user?.email || "",
    members: initialMembers,
    mobile: "",
    date: "",
    description: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const membersCount = clampMembers(form.members);
  const grandTotal = trip.price * membersCount;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (submitError) setSubmitError("");
  };

  const validate = () => {
    const errors = {};
    if (form.name.trim().length < 2) {
      errors.name = "Please enter the lead traveler's full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    const mobileTrimmed = form.mobile.trim();
    const digitsOnly = mobileTrimmed.replace(/\D/g, "");
    if (
      !/^\+?[\d\s\-()]+$/.test(mobileTrimmed) ||
      digitsOnly.length < 10 ||
      digitsOnly.length > 15
    ) {
      errors.mobile = "Please enter a valid phone number (10–15 digits).";
    }
    if (!form.date) {
      errors.date = "Please choose a preferred departure date.";
    } else if (form.date < todayISO) {
      errors.date = "Departure date cannot be in the past.";
    }
    if (membersCount < 1 || membersCount > 12) {
      errors.members = "Number of travelers must be between 1 and 12.";
    }
    if (form.description.length > 500) {
      errors.description = "Special requests must be 500 characters or fewer.";
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    const payload = {
      userId: user.uid,
      name: form.name.trim(),
      email: form.email.trim(),
      members: membersCount,
      mobile: form.mobile.trim(),
      date: form.date,
      total: grandTotal,
      description: form.description.trim(),
      tripId: trip.id,
      // Additive snapshot fields (legacy records fall back to trip.js)
      tripName: trip.name,
      tripDestination: trip.destination,
      tripImage: trip.image,
      tripDuration: trip.duration,
      pricePerPerson: trip.price,
      status: "confirmed",
      createdAt: serverTimestamp(),
    };

    try {
      const docRef = await addDoc(collection(db, "bookings"), payload);
      setConfirmedBooking({
        id: docRef.id,
        ...payload,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error("Booking submission error:", error);
      setSubmitError(
        error?.code === "permission-denied"
          ? "Permission denied by Firestore rules. Please verify you are signed in and try again."
          : "We couldn't complete your booking right now. Please check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <Container className="py-5 my-3">
        <div className="w-panel mx-auto text-center" style={{ maxWidth: 640, padding: "clamp(2rem, 5vw, 3.25rem)" }}>
          <div
            className="rounded-circle d-inline-flex align-items-center justify-content-center mb-4"
            style={{ width: 72, height: 72, background: "var(--w-teal-soft)", color: "var(--w-teal)" }}
          >
            <IconCheck size={34} />
          </div>

          <span className="w-eyebrow mb-2">Reservation Confirmed</span>
          <h1 className="h2 fw-semibold mb-2">Pack your bags, {confirmedBooking.name.split(" ")[0]}!</h1>
          <p className="text-muted mb-4">
            Your trip to <strong>{trip.destination}</strong> has been saved to your Wanderly
            account.
          </p>

          <div
            className="text-start p-4 rounded-4 mb-4"
            style={{ background: "var(--w-bg)", border: "1px solid var(--w-border)" }}
          >
            <div className="d-flex justify-content-between align-items-center pb-3 mb-3 border-bottom flex-wrap gap-2">
              <div>
                <div className="small text-muted text-uppercase fw-bold" style={{ fontSize: "0.7rem", letterSpacing: "0.08em" }}>
                  Booking Reference
                </div>
                <div className="fw-bold font-monospace" style={{ color: "var(--w-ink)" }}>
                  {confirmedBooking.id}
                </div>
              </div>
              <span className="w-badge w-status-confirmed">Confirmed</span>
            </div>

            <Row className="g-3 small">
              <Col sm={6}>
                <div className="text-muted">Journey</div>
                <div className="fw-semibold" style={{ color: "var(--w-ink)" }}>
                  {trip.name}
                </div>
              </Col>
              <Col sm={6}>
                <div className="text-muted">Departure Date</div>
                <div className="fw-semibold" style={{ color: "var(--w-ink)" }}>
                  {confirmedBooking.date}
                </div>
              </Col>
              <Col sm={6}>
                <div className="text-muted">Travelers</div>
                <div className="fw-semibold" style={{ color: "var(--w-ink)" }}>
                  {confirmedBooking.members}{" "}
                  {confirmedBooking.members === 1 ? "traveler" : "travelers"}
                </div>
              </Col>
              <Col sm={6}>
                <div className="text-muted">Grand Total</div>
                <div className="fw-bold fs-6" style={{ color: "var(--w-teal)" }}>
                  {formatPrice(confirmedBooking.total)}
                </div>
              </Col>
            </Row>
          </div>

          <div className="d-flex justify-content-center flex-wrap gap-2">
            <Link to="/myBookings" className="w-btn w-btn-primary w-btn-lg">
              <span>View My Bookings</span>
              <IconArrowRight size={16} />
            </Link>
            <Link to="/trips" className="w-btn w-btn-outline w-btn-lg">
              <span>Explore More Trips</span>
            </Link>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <>
      <section className="w-page-header">
        <Container>
          <nav className="w-breadcrumb mb-2" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/trips">Trips</Link>
            <span>/</span>
            <Link to={`/trips/${trip.id}`}>{trip.name}</Link>
            <span>/</span>
            <span style={{ color: "var(--w-ink)", fontWeight: 600 }}>Booking</span>
          </nav>
          <h1 className="w-page-title">
            Complete your <em>reservation</em>
          </h1>
          <p className="w-section-subtitle mb-0">
            Enter traveler details below to confirm your seats for {trip.name}.
          </p>
        </Container>
      </section>

      <Container className="py-4 py-md-5">
        <Row className="g-4 g-lg-5 flex-column-reverse flex-lg-row">
          {/* Booking Form */}
          <Col lg={7}>
            <div className="w-panel p-4 p-md-5">
              <h2 className="h4 fw-semibold mb-1">Traveler Details</h2>
              <p className="small text-muted mb-4">
                We&apos;ll attach this booking directly to your account ({user?.email}).
              </p>

              {submitError && (
                <div className="w-alert w-alert-error mb-4" role="alert">
                  <IconAlertCircle size={17} className="flex-shrink-0 mt-1" />
                  <span>{submitError}</span>
                </div>
              )}

              <Form onSubmit={handleSubmit} noValidate>
                <Row className="g-3">
                  <Col md={6}>
                    <Form.Group controlId="booking-name">
                      <Form.Label className="w-form-label">Lead Traveler Name *</Form.Label>
                      <Form.Control
                        type="text"
                        className={`w-control${fieldErrors.name ? " is-invalid" : ""}`}
                        placeholder="Full name"
                        value={form.name}
                        onChange={(e) => updateField("name", e.target.value)}
                        disabled={submitting}
                        required
                      />
                      {fieldErrors.name && (
                        <div className="invalid-feedback d-block">{fieldErrors.name}</div>
                      )}
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group controlId="booking-email">
                      <Form.Label className="w-form-label">Email Address *</Form.Label>
                      <Form.Control
                        type="email"
                        className={`w-control${fieldErrors.email ? " is-invalid" : ""}`}
                        placeholder="name@example.com"
                        value={form.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        disabled={submitting}
                        required
                      />
                      {fieldErrors.email && (
                        <div className="invalid-feedback d-block">{fieldErrors.email}</div>
                      )}
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group controlId="booking-mobile">
                      <Form.Label className="w-form-label">Mobile Number *</Form.Label>
                      <Form.Control
                        type="tel"
                        className={`w-control${fieldErrors.mobile ? " is-invalid" : ""}`}
                        placeholder="+91 98765 43210"
                        value={form.mobile}
                        onChange={(e) => updateField("mobile", e.target.value)}
                        disabled={submitting}
                        required
                      />
                      {fieldErrors.mobile && (
                        <div className="invalid-feedback d-block">{fieldErrors.mobile}</div>
                      )}
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group controlId="booking-date">
                      <Form.Label className="w-form-label">Preferred Departure Date *</Form.Label>
                      <Form.Control
                        type="date"
                        min={todayISO}
                        className={`w-control${fieldErrors.date ? " is-invalid" : ""}`}
                        value={form.date}
                        onChange={(e) => updateField("date", e.target.value)}
                        disabled={submitting}
                        required
                      />
                      {fieldErrors.date && (
                        <div className="invalid-feedback d-block">{fieldErrors.date}</div>
                      )}
                    </Form.Group>
                  </Col>

                  <Col xs={12}>
                    <div
                      className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 p-3 rounded-3"
                      style={{ background: "var(--w-bg)", border: "1px solid var(--w-border)" }}
                    >
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="rounded-circle d-inline-flex align-items-center justify-content-center"
                          style={{ width: 40, height: 40, background: "var(--w-accent-soft)", color: "var(--w-accent)" }}
                        >
                          <IconUsers size={18} />
                        </div>
                        <div>
                          <div className="fw-bold small" style={{ color: "var(--w-ink)" }}>
                            Number of Travelers
                          </div>
                          <div className="text-muted" style={{ fontSize: "0.78rem" }}>
                            {formatPrice(trip.price)} per person (1–12 guests)
                          </div>
                        </div>
                      </div>

                      <div className="w-stepper align-self-start align-self-sm-center">
                        <button
                          type="button"
                          className="w-stepper-btn"
                          onClick={() => updateField("members", Math.max(1, membersCount - 1))}
                          disabled={membersCount <= 1 || submitting}
                          aria-label="Decrease travelers"
                        >
                          <IconMinus size={14} />
                        </button>
                        <span className="w-stepper-val" aria-live="polite">
                          {membersCount}
                        </span>
                        <button
                          type="button"
                          className="w-stepper-btn"
                          onClick={() => updateField("members", Math.min(12, membersCount + 1))}
                          disabled={membersCount >= 12 || submitting}
                          aria-label="Increase travelers"
                        >
                          <IconPlus size={14} />
                        </button>
                      </div>
                    </div>
                    {fieldErrors.members && (
                      <div className="invalid-feedback d-block">{fieldErrors.members}</div>
                    )}
                  </Col>

                  <Col xs={12}>
                    <Form.Group controlId="booking-description">
                      <div className="d-flex justify-content-between align-items-center">
                        <Form.Label className="w-form-label">Special Requests (optional)</Form.Label>
                        <span className="small text-muted">{form.description.length}/500</span>
                      </div>
                      <Form.Control
                        as="textarea"
                        rows={4}
                        maxLength={500}
                        className={`w-control${fieldErrors.description ? " is-invalid" : ""}`}
                        placeholder="Dietary notes, room preferences, celebration occasion..."
                        value={form.description}
                        onChange={(e) => updateField("description", e.target.value)}
                        disabled={submitting}
                      />
                      {fieldErrors.description && (
                        <div className="invalid-feedback d-block">{fieldErrors.description}</div>
                      )}
                    </Form.Group>
                  </Col>
                </Row>

                <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 mt-4 pt-3 border-top">
                  <Link to={`/trips/${trip.id}`} className="w-btn w-btn-outline">
                    <IconChevronLeft size={16} />
                    <span>Back to Trip</span>
                  </Link>
                  <button
                    type="submit"
                    className="w-btn w-btn-primary w-btn-lg"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <Spinner size="sm" animation="border" />
                        <span>Confirming...</span>
                      </>
                    ) : (
                      <>
                        <span>Confirm Booking · {formatPrice(grandTotal)}</span>
                        <IconArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              </Form>
            </div>
          </Col>

          {/* Trip Summary Sidebar */}
          <Col lg={5}>
            <aside className="w-sticky-card">
              <div className="w-booking-media rounded-4 mb-3">
                <img src={trip.image} alt={trip.name} />
                <div className="w-trip-media-badges">
                  <span className={`w-badge ${getDifficultyBadgeClass(trip.difficulty)}`}>
                    {trip.difficulty}
                  </span>
                  <span className="w-badge w-badge-glass">
                    <IconStar size={12} className="text-warning" />
                    <span>{trip.rating.toFixed(1)}</span>
                  </span>
                </div>
              </div>

              <div className="w-trip-location mb-1">
                <IconMapPin size={13} />
                <span>{trip.destination}</span>
              </div>
              <h2 className="h4 fw-semibold mb-2">{trip.name}</h2>

              <div className="d-flex flex-wrap gap-3 small text-muted mb-4">
                <span className="d-inline-flex align-items-center gap-1">
                  <IconClock size={14} />
                  {trip.duration}
                </span>
                {form.date && (
                  <span className="d-inline-flex align-items-center gap-1">
                    <IconCalendar size={14} />
                    {form.date}
                  </span>
                )}
              </div>

              <div className="border-top pt-3 d-flex flex-column gap-2 small">
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Base package ({formatPrice(trip.price)})</span>
                  <span className="fw-semibold">{formatPrice(trip.price)}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Travelers</span>
                  <span className="fw-semibold">× {membersCount}</span>
                </div>
                <div className="d-flex justify-content-between align-items-baseline pt-3 mt-2 border-top">
                  <span className="fw-bold fs-6" style={{ color: "var(--w-ink)" }}>
                    Grand Total
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--w-font-display)",
                      fontSize: "1.65rem",
                      fontWeight: 600,
                      color: "var(--w-ink)",
                    }}
                  >
                    {formatPrice(grandTotal)}
                  </span>
                </div>
              </div>

              <div
                className="d-flex align-items-start gap-2 small mt-4 pt-3 border-top"
                style={{ color: "var(--w-muted)" }}
              >
                <IconShield size={16} style={{ color: "var(--w-teal)", flexShrink: 0, marginTop: 2 }} />
                <span>
                  Your reservation is saved privately in Firestore under your signed-in account.
                </span>
              </div>
            </aside>
          </Col>
        </Row>
      </Container>
    </>
  );
}

export default function Booking() {
  const { user } = useAuth();
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const trip = useMemo(
    () => trips.find((item) => item.id === Number(id)),
    [id],
  );

  if (!trip) {
    return (
      <Container className="py-5 my-4">
        <div className="w-empty-state mx-auto" style={{ maxWidth: 560 }}>
          <div className="w-empty-icon">
            <IconCompass size={28} />
          </div>
          <h1 className="h3 fw-semibold mb-2">Trip not found</h1>
          <p className="text-muted mb-4">
            We couldn&apos;t load booking details because that trip does not exist.
          </p>
          <Link to="/trips" className="w-btn w-btn-primary">
            <span>Explore Trips</span>
            <IconArrowRight size={15} />
          </Link>
        </div>
      </Container>
    );
  }

  const initialMembers = clampMembers(searchParams.get("members") || 1);

  return (
    <BookingInner
      key={`${trip.id}-${initialMembers}`}
      user={user}
      trip={trip}
      initialMembers={initialMembers}
    />
  );
}
