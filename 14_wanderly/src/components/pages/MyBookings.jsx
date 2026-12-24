import { useEffect, useMemo, useState } from "react";
import { Col, Container, Modal, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../../fireBase/fireBase";
import { useAuth } from "../../context/useAuth";
import { trips } from "../../data/trip";
import { formatPrice } from "../../utils/format";
import {
  IconAlertCircle,
  IconArrowRight,
  IconCalendar,
  IconClock,
  IconCompass,
  IconMail,
  IconMapPin,
  IconPhone,
  IconRefresh,
  IconSearch,
  IconUsers,
} from "../ui/Icons";

const STATUS_TABS = ["All", "Confirmed", "Cancelled"];

function getTimestampMillis(value) {
  if (!value) return 0;
  if (typeof value.toMillis === "function") return value.toMillis();
  if (typeof value.seconds === "number") return value.seconds * 1000;
  return 0;
}

function formatCreatedDate(value) {
  const millis = getTimestampMillis(value);
  if (!millis) return "Just now";
  return new Date(millis).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function resolveBookingTrip(booking) {
  const localTrip = trips.find((t) => t.id === Number(booking.tripId));
  return {
    name: booking.tripName || localTrip?.name || `Trip #${booking.tripId}`,
    destination: booking.tripDestination || localTrip?.destination || "Destination unavailable",
    image:
      booking.tripImage ||
      localTrip?.image ||
      "https://images.pexels.com/photos/459225/pexels-photo-459225.jpeg",
    duration: booking.tripDuration || localTrip?.duration || "Custom itinerary",
    pricePerPerson: Number(booking.pricePerPerson || localTrip?.price || 0),
    existsInCatalog: Boolean(localTrip),
  };
}

export default function MyBookings() {
  const { user } = useAuth();
  const uid = user?.uid;

  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [errorMsg, setErrorMsg] = useState("");
  const [indexFallbackUsed, setIndexFallbackUsed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [filterTab, setFilterTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    if (!uid) return;
    let active = true;

    async function fetchBookings() {
      setStatus("loading");
      setErrorMsg("");
      setIndexFallbackUsed(false);

      try {
        const indexedQuery = query(
          collection(db, "bookings"),
          where("userId", "==", uid),
          orderBy("createdAt", "desc"),
        );
        const snapshot = await getDocs(indexedQuery);
        if (!active) return;

        const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setBookings(data);
        setStatus("ready");
      } catch (error) {
        if (!active) return;

        // Fallback when composite index (userId ASC, createdAt DESC) isn't deployed yet
        if (error?.code === "failed-precondition") {
          try {
            const fallbackQuery = query(
              collection(db, "bookings"),
              where("userId", "==", uid),
            );
            const fallbackSnap = await getDocs(fallbackQuery);
            if (!active) return;

            const sorted = fallbackSnap.docs
              .map((d) => ({ id: d.id, ...d.data() }))
              .sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));

            setBookings(sorted);
            setIndexFallbackUsed(true);
            setStatus("ready");
            return;
          } catch (fallbackError) {
            if (!active) return;
            console.error("Fallback bookings fetch error:", fallbackError);
          }
        }

        console.error("Bookings fetch error:", error);
        setErrorMsg(
          error?.code === "permission-denied"
            ? "Permission denied while loading your bookings. Please check Firestore security rules."
            : "Unable to load your bookings right now. Please try again.",
        );
        setStatus("error");
      }
    }

    fetchBookings();

    return () => {
      active = false;
    };
  }, [uid, reloadKey]);

  const enrichedBookings = useMemo(
    () =>
      bookings.map((booking) => ({
        ...booking,
        normalizedStatus: (booking.status || "confirmed").toLowerCase(),
        tripInfo: resolveBookingTrip(booking),
      })),
    [bookings],
  );

  const metrics = useMemo(() => {
    const confirmed = enrichedBookings.filter((b) => b.normalizedStatus !== "cancelled");
    const totalValue = confirmed.reduce((sum, b) => sum + (Number(b.total) || 0), 0);
    return {
      total: enrichedBookings.length,
      activeCount: confirmed.length,
      totalValue,
    };
  }, [enrichedBookings]);

  const visibleBookings = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return enrichedBookings.filter((booking) => {
      const matchesTab =
        filterTab === "All" ||
        (filterTab === "Confirmed" && booking.normalizedStatus !== "cancelled") ||
        (filterTab === "Cancelled" && booking.normalizedStatus === "cancelled");

      const matchesTerm =
        !term ||
        booking.tripInfo.name.toLowerCase().includes(term) ||
        booking.tripInfo.destination.toLowerCase().includes(term) ||
        booking.id.toLowerCase().includes(term);

      return matchesTab && matchesTerm;
    });
  }, [enrichedBookings, filterTab, searchQuery]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget || cancelling) return;
    setCancelling(true);
    setCancelError("");

    try {
      await updateDoc(doc(db, "bookings", cancelTarget.id), {
        status: "cancelled",
        updatedAt: serverTimestamp(),
      });

      setBookings((prev) =>
        prev.map((item) =>
          item.id === cancelTarget.id ? { ...item, status: "cancelled" } : item,
        ),
      );
      setCancelTarget(null);
      setSelectedBooking((prev) =>
        prev && prev.id === cancelTarget.id ? { ...prev, status: "cancelled", normalizedStatus: "cancelled" } : prev,
      );
    } catch (error) {
      console.error("Cancel booking error:", error);
      setCancelError(
        error?.code === "permission-denied"
          ? "Updating bookings is blocked by current Firestore rules. Add an allow update rule for document owners to enable cancellation."
          : "Could not cancel this booking right now. Please try again.",
      );
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      <section className="w-page-header">
        <Container>
          <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3">
            <div>
              <span className="w-eyebrow mb-2">Your Account</span>
              <h1 className="w-page-title">
                My <em>bookings</em>
              </h1>
              <p className="w-section-subtitle mb-0">
                View your confirmed itineraries, check reservation references, and manage upcoming
                departures.
              </p>
            </div>
            <Link to="/trips" className="w-btn w-btn-primary">
              <span>Plan Another Trip</span>
              <IconArrowRight size={15} />
            </Link>
          </div>
        </Container>
      </section>

      <Container className="py-4 py-md-5">
        {indexFallbackUsed && (
          <div className="w-alert w-alert-info mb-4">
            <IconAlertCircle size={17} className="flex-shrink-0 mt-1" />
            <span>
              Loaded bookings in fallback mode because the Firestore composite index on{" "}
              <code>bookings (userId, createdAt)</code> is not deployed yet.
            </span>
          </div>
        )}

        {/* Loading State */}
        {status === "loading" && (
          <Row xs={1} md={2} lg={3} className="g-4" aria-label="Loading bookings">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Col key={idx}>
                <div className="w-booking-card">
                  <div className="w-skeleton-block" style={{ aspectRatio: "16/10" }} />
                  <div className="p-4 d-flex flex-column gap-2">
                    <div className="w-skeleton-block" style={{ height: 14, width: "45%" }} />
                    <div className="w-skeleton-block" style={{ height: 22, width: "80%" }} />
                    <div className="w-skeleton-block mt-2" style={{ height: 16, width: "60%" }} />
                    <div className="w-skeleton-block mt-3" style={{ height: 38, width: "100%" }} />
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        )}

        {/* Error State */}
        {status === "error" && (
          <div className="w-empty-state mx-auto" style={{ maxWidth: 560 }}>
            <div className="w-empty-icon">
              <IconAlertCircle size={28} />
            </div>
            <h2 className="h4 fw-semibold mb-2">Couldn&apos;t load your bookings</h2>
            <p className="text-muted mb-4">{errorMsg}</p>
            <button
              type="button"
              className="w-btn w-btn-primary"
              onClick={() => setReloadKey((k) => k + 1)}
            >
              <IconRefresh size={15} />
              <span>Try Again</span>
            </button>
          </div>
        )}

        {/* Empty State */}
        {status === "ready" && enrichedBookings.length === 0 && (
          <div className="w-empty-state mx-auto" style={{ maxWidth: 580 }}>
            <div className="w-empty-icon">
              <IconCompass size={28} />
            </div>
            <h2 className="h3 fw-semibold mb-2">No trips booked yet</h2>
            <p className="text-muted mx-auto mb-4" style={{ maxWidth: 420 }}>
              Once you reserve an escape, your itinerary, travel dates, and booking reference will
              appear right here.
            </p>
            <Link to="/trips" className="w-btn w-btn-primary w-btn-lg">
              <span>Explore Destinations</span>
              <IconArrowRight size={16} />
            </Link>
          </div>
        )}

        {/* Ready State with Bookings */}
        {status === "ready" && enrichedBookings.length > 0 && (
          <>
            {/* Summary Row */}
            <Row className="g-3 mb-4">
              <Col sm={4}>
                <div className="w-panel h-100">
                  <div className="small text-muted fw-semibold mb-1">Total Reservations</div>
                  <div className="w-stat-value">{metrics.total}</div>
                </div>
              </Col>
              <Col sm={4}>
                <div className="w-panel h-100">
                  <div className="small text-muted fw-semibold mb-1">Confirmed Trips</div>
                  <div className="w-stat-value" style={{ color: "var(--w-teal)" }}>
                    {metrics.activeCount}
                  </div>
                </div>
              </Col>
              <Col sm={4}>
                <div className="w-panel h-100">
                  <div className="small text-muted fw-semibold mb-1">Active Trip Value</div>
                  <div className="w-stat-value">{formatPrice(metrics.totalValue)}</div>
                </div>
              </Col>
            </Row>

            {/* Filter & Search Bar */}
            <div className="w-filter-bar mb-4">
              <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                <div className="w-filter-pills" role="group" aria-label="Filter bookings by status">
                  {STATUS_TABS.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      className={`w-pill${filterTab === tab ? " is-active" : ""}`}
                      onClick={() => setFilterTab(tab)}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="w-input-shell" style={{ minWidth: 260 }}>
                  <IconSearch size={16} style={{ color: "var(--w-accent)", flexShrink: 0 }} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search trip or booking ID..."
                    aria-label="Search bookings"
                  />
                </div>
              </div>
            </div>

            {visibleBookings.length === 0 ? (
              <div className="w-empty-state">
                <h2 className="h5 fw-semibold mb-2">No matching bookings</h2>
                <p className="small text-muted mb-3">
                  Try switching status tabs or clearing your search query.
                </p>
                <button
                  type="button"
                  className="w-btn w-btn-outline w-btn-sm"
                  onClick={() => {
                    setFilterTab("All");
                    setSearchQuery("");
                  }}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <Row xs={1} md={2} lg={3} className="g-4">
                {visibleBookings.map((booking) => {
                  const isCancelled = booking.normalizedStatus === "cancelled";
                  return (
                    <Col key={booking.id}>
                      <article className="w-booking-card">
                        <div className="w-booking-media">
                          <img src={booking.tripInfo.image} alt={booking.tripInfo.name} loading="lazy" />
                          <div className="w-trip-media-badges">
                            <span
                              className={`w-badge ${
                                isCancelled ? "w-status-cancelled" : "w-status-confirmed"
                              }`}
                            >
                              {isCancelled ? "Cancelled" : "Confirmed"}
                            </span>
                            <span className="w-badge w-badge-glass font-monospace">
                              #{booking.id.slice(0, 6)}
                            </span>
                          </div>
                        </div>

                        <div className="p-4 d-flex flex-column flex-grow-1">
                          <div className="w-trip-location mb-1">
                            <IconMapPin size={13} />
                            <span>{booking.tripInfo.destination}</span>
                          </div>
                          <h3 className="w-trip-title mb-3">{booking.tripInfo.name}</h3>

                          <div className="d-flex flex-column gap-2 small text-muted mb-4">
                            <div className="d-flex align-items-center gap-2">
                              <IconCalendar size={14} style={{ color: "var(--w-teal)" }} />
                              <span>Departure: {booking.date || "TBD"}</span>
                            </div>
                            <div className="d-flex align-items-center gap-2">
                              <IconUsers size={14} style={{ color: "var(--w-teal)" }} />
                              <span>
                                {Number(booking.members) || 1}{" "}
                                {Number(booking.members) === 1 ? "traveler" : "travelers"}
                              </span>
                            </div>
                            <div className="d-flex align-items-center gap-2">
                              <IconClock size={14} style={{ color: "var(--w-teal)" }} />
                              <span>Booked {formatCreatedDate(booking.createdAt)}</span>
                            </div>
                          </div>

                          <div className="mt-auto pt-3 border-top d-flex align-items-center justify-content-between gap-2">
                            <div>
                              <div className="fw-bold" style={{ fontSize: "1.1rem", color: "var(--w-ink)" }}>
                                {formatPrice(booking.total)}
                              </div>
                              <div className="text-muted" style={{ fontSize: "0.72rem" }}>
                                total amount
                              </div>
                            </div>
                            <div className="d-flex gap-2">
                              <button
                                type="button"
                                className="w-btn w-btn-ink w-btn-sm"
                                onClick={() => setSelectedBooking(booking)}
                              >
                                Details
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    </Col>
                  );
                })}
              </Row>
            )}
          </>
        )}
      </Container>

      {/* Booking Details Modal */}
      <Modal show={Boolean(selectedBooking)} onHide={() => setSelectedBooking(null)} centered>
        {selectedBooking && (
          <>
            <Modal.Header closeButton className="border-0 pb-0">
              <Modal.Title style={{ fontFamily: "var(--w-font-display)", fontSize: "1.45rem" }}>
                {selectedBooking.tripInfo.name}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="pt-2 pb-4 px-4">
              <div className="d-flex align-items-center justify-content-between mb-3 pb-3 border-bottom">
                <span className="small text-muted font-monospace">
                  Ref: {selectedBooking.id}
                </span>
                <span
                  className={`w-badge ${
                    selectedBooking.normalizedStatus === "cancelled"
                      ? "w-status-cancelled"
                      : "w-status-confirmed"
                  }`}
                >
                  {selectedBooking.normalizedStatus === "cancelled" ? "Cancelled" : "Confirmed"}
                </span>
              </div>

              <Row className="g-3 small mb-3">
                <Col sm={6}>
                  <div className="text-muted">Lead Traveler</div>
                  <div className="fw-semibold" style={{ color: "var(--w-ink)" }}>
                    {selectedBooking.name || "—"}
                  </div>
                </Col>
                <Col sm={6}>
                  <div className="text-muted">Departure Date</div>
                  <div className="fw-semibold" style={{ color: "var(--w-ink)" }}>
                    {selectedBooking.date || "TBD"}
                  </div>
                </Col>
                <Col sm={6}>
                  <div className="text-muted">Travelers</div>
                  <div className="fw-semibold" style={{ color: "var(--w-ink)" }}>
                    {Number(selectedBooking.members) || 1} guest(s)
                  </div>
                </Col>
                <Col sm={6}>
                  <div className="text-muted">Grand Total</div>
                  <div className="fw-bold" style={{ color: "var(--w-teal)", fontSize: "1rem" }}>
                    {formatPrice(selectedBooking.total)}
                  </div>
                </Col>
                <Col sm={6}>
                  <div className="text-muted d-inline-flex align-items-center gap-1">
                    <IconMail size={12} /> Email
                  </div>
                  <div className="fw-medium text-break">{selectedBooking.email || "—"}</div>
                </Col>
                <Col sm={6}>
                  <div className="text-muted d-inline-flex align-items-center gap-1">
                    <IconPhone size={12} /> Mobile
                  </div>
                  <div className="fw-medium">{selectedBooking.mobile || "—"}</div>
                </Col>
              </Row>

              {selectedBooking.description && (
                <div
                  className="p-3 rounded-3 small mb-3"
                  style={{ background: "var(--w-bg)", border: "1px solid var(--w-border)" }}
                >
                  <div className="text-muted fw-semibold mb-1">Special Requests</div>
                  <div>{selectedBooking.description}</div>
                </div>
              )}

              <div className="d-flex flex-wrap justify-content-between gap-2 pt-3 border-top">
                <div className="d-flex gap-2">
                  {selectedBooking.tripInfo.existsInCatalog && (
                    <Link
                      to={`/trips/${selectedBooking.tripId}`}
                      className="w-btn w-btn-outline w-btn-sm"
                      onClick={() => setSelectedBooking(null)}
                    >
                      View Trip
                    </Link>
                  )}
                </div>

                {selectedBooking.normalizedStatus !== "cancelled" && (
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm rounded-pill px-3 fw-semibold"
                    onClick={() => {
                      const target = selectedBooking;
                      setSelectedBooking(null);
                      setCancelError("");
                      setCancelTarget(target);
                    }}
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            </Modal.Body>
          </>
        )}
      </Modal>

      {/* Cancel Confirmation Modal */}
      <Modal
        show={Boolean(cancelTarget)}
        onHide={() => !cancelling && setCancelTarget(null)}
        centered
        size="sm"
      >
        <Modal.Header closeButton={!cancelling} className="border-0 pb-0">
          <Modal.Title className="h5 fw-semibold">Cancel booking?</Modal.Title>
        </Modal.Header>
        <Modal.Body className="pt-2">
          <p className="small text-muted mb-3">
            Mark your reservation for{" "}
            <strong>{cancelTarget?.tripInfo?.name}</strong> as cancelled?
          </p>
          {cancelError && (
            <div className="w-alert w-alert-error mb-3 small" role="alert">
              <IconAlertCircle size={16} className="flex-shrink-0 mt-1" />
              <span>{cancelError}</span>
            </div>
          )}
          <div className="d-flex justify-content-end gap-2">
            <button
              type="button"
              className="w-btn w-btn-outline w-btn-sm"
              onClick={() => setCancelTarget(null)}
              disabled={cancelling}
            >
              Keep Trip
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm rounded-pill px-3 fw-semibold d-inline-flex align-items-center gap-2"
              onClick={handleConfirmCancel}
              disabled={cancelling}
            >
              {cancelling ? (
                <>
                  <Spinner size="sm" animation="border" />
                  <span>Cancelling...</span>
                </>
              ) : (
                <span>Confirm Cancel</span>
              )}
            </button>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
}
