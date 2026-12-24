import { useEffect, useMemo, useRef, useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { trips } from "../../data/trip";
import { useAuth } from "../../context/useAuth";
import { formatPrice } from "../../utils/format";
import TripCard from "../ui/TripCard";
import {
  IconArrowRight,
  IconChevronLeft,
  IconChevronRight,
  IconCompass,
  IconGlobe,
  IconMapPin,
  IconSearch,
  IconShield,
  IconSparkles,
  IconStar,
} from "../ui/Icons";

const HERO_SLIDES = [
  {
    id: 4,
    kicker: "Signature Alpine Series",
    titleBefore: "Explore the world ",
    titleAccent: "beyond limits",
    lead: "Handcrafted journeys across iconic coastlines, alpine peaks, and timeless cultural capitals — curated end to end.",
    image: "https://images.pexels.com/photos/459225/pexels-photo-459225.jpeg",
    alt: "Alpine mountain lake landscape",
    label: "Swiss Alps & Peaks",
  },
  {
    id: 7,
    kicker: "Mediterranean Escapes",
    titleBefore: "Slow mornings over ",
    titleAccent: "sunlit seas",
    lead: "From whitewashed cliffside villages in Santorini to coastal drives along Amalfi, every itinerary is built for unhurried wonder.",
    image: "https://images.pexels.com/photos/1285625/pexels-photo-1285625.jpeg",
    alt: "Santorini island overlooking the Aegean Sea",
    label: "Santorini, Greece",
  },
  {
    id: 14,
    kicker: "Stories Worth Keeping",
    titleBefore: "Travel deeply. ",
    titleAccent: "Remember forever.",
    lead: "Step into ancient wonders, vibrant night markets, and wild savannahs with thoughtful pacing and verified local experiences.",
    image: "https://images.pexels.com/photos/2649403/pexels-photo-2649403.jpeg",
    alt: "Scenic sunset over mountains and desert horizon",
    label: "Global Cultural Tours",
  },
];

const DIFFICULTIES = ["All", "Easy", "Moderate", "Challenging"];

const MOSAIC_TRIPS = [
  { id: 4, spanClass: "w-mosaic-span-7", subtitle: "7 Days · Glacier Express & Matterhorn" },
  { id: 7, spanClass: "w-mosaic-span-5", subtitle: "5 Days · Oia Sunsets & Caldera" },
  { id: 5, spanClass: "w-mosaic-span-5", subtitle: "6 Days · Tradition Meets Tech" },
  { id: 8, spanClass: "w-mosaic-span-4", subtitle: "6 Days · Big Five Game Drives" },
  { id: 16, spanClass: "w-mosaic-span-4", subtitle: "6 Days · Positano & Boat Cruise" },
  { id: 11, spanClass: "w-mosaic-span-4", subtitle: "6 Days · Arctic Aurora Chase" },
];

const TESTIMONIALS = [
  {
    quote:
      "Every detail of our Swiss Alps trip flowed effortlessly — from the Glacier Express seats to the quiet village stay in Zermatt.",
    author: "Ananya Mehta",
    trip: "Swiss Alps Adventure",
    rating: 5,
  },
  {
    quote:
      "Booking through Wanderly took five minutes and our Bali itinerary struck the exact balance between temples, beaches, and rest.",
    author: "Rohan Kulkarni",
    trip: "Tropical Bali Escape",
    rating: 5,
  },
  {
    quote:
      "Tokyo felt overwhelming to plan on our own. Wanderly turned it into the most memorable week of travel we have ever had.",
    author: "Priya & Dev Sharma",
    trip: "Tokyo Culture & Tech Tour",
    rating: 5,
  },
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  const [queryText, setQueryText] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");
  const [heroDifficulty, setHeroDifficulty] = useState("All");

  const searchRef = useRef(null);
  const featuredRef = useRef(null);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const stats = useMemo(() => {
    const avgRating =
      trips.reduce((sum, trip) => sum + trip.rating, 0) / trips.length;
    const minPrice = Math.min(...trips.map((trip) => trip.price));
    return {
      count: trips.length,
      avgRating: avgRating.toFixed(1),
      minPrice: formatPrice(minPrice),
    };
  }, []);

  const searchMatches = useMemo(() => {
    const term = queryText.trim().toLowerCase();
    return trips
      .filter((trip) => {
        const matchesDifficulty =
          heroDifficulty === "All" || trip.difficulty === heroDifficulty;
        const matchesTerm =
          !term ||
          trip.name.toLowerCase().includes(term) ||
          trip.destination.toLowerCase().includes(term);
        return matchesDifficulty && matchesTerm;
      })
      .slice(0, 5);
  }, [queryText, heroDifficulty]);

  const featuredTrips = useMemo(() => {
    const filtered =
      selectedDifficulty === "All"
        ? trips
        : trips.filter((trip) => trip.difficulty === selectedDifficulty);
    return filtered.slice(0, 6);
  }, [selectedDifficulty]);

  const mosaicItems = useMemo(
    () =>
      MOSAIC_TRIPS.map((item) => ({
        ...item,
        trip: trips.find((t) => t.id === item.id),
      })).filter((item) => item.trip),
    [],
  );

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const term = queryText.trim();
    const params = new URLSearchParams();
    if (term) params.set("q", term);
    if (heroDifficulty !== "All") params.set("difficulty", heroDifficulty);

    if (term && searchMatches.length === 1) {
      navigate(`/trips/${searchMatches[0].id}`);
      return;
    }
    const qs = params.toString();
    navigate(qs ? `/trips?${qs}` : "/trips");
  };

  const goPrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const goNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <>
      {/* Hero Section */}
      <section
        className="w-hero"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        aria-label="Featured travel destinations"
      >
        {HERO_SLIDES.map((slide, index) => (
          <div
            key={slide.id}
            className={`w-hero-slide${index === activeSlide ? " is-active" : ""}`}
            aria-hidden={index !== activeSlide}
          >
            <img src={slide.image} alt={slide.alt} />
          </div>
        ))}

        <div className="w-hero-overlay" aria-hidden="true" />

        <div className="w-hero-content">
          <Container>
            <div className="w-hero-kicker">
              <IconCompass size={14} />
              <span>{currentSlide.kicker}</span>
            </div>

            <h1 className="w-hero-title">
              {currentSlide.titleBefore}
              <em>{currentSlide.titleAccent}</em>
            </h1>

            <p className="w-hero-lead">{currentSlide.lead}</p>

            <div className="d-flex flex-wrap align-items-center gap-3">
              <Link to="/trips" className="w-btn w-btn-primary w-btn-lg">
                <span>Explore All Trips</span>
                <IconArrowRight size={17} />
              </Link>
              <Link to={`/trips/${currentSlide.id}`} className="w-btn w-btn-glass w-btn-lg">
                <span>View {currentSlide.label}</span>
              </Link>
            </div>

            {/* Interactive Destination Finder */}
            <form
              ref={searchRef}
              onSubmit={handleHeroSearch}
              className="w-search-dock"
              aria-label="Find a trip"
            >
              <div className="w-search-dock-grid">
                <div className="w-search-field">
                  <IconSearch size={18} className="flex-shrink-0" style={{ color: "var(--w-accent)" }} />
                  <div className="flex-grow-1 min-w-0">
                    <label htmlFor="hero-destination-search" className="w-search-label">
                      Destination or Trip
                    </label>
                    <input
                      id="hero-destination-search"
                      type="text"
                      className="w-search-input"
                      placeholder="Try Paris, Tokyo, Bali..."
                      value={queryText}
                      onFocus={() => setSearchFocused(true)}
                      onChange={(e) => {
                        setQueryText(e.target.value);
                        setSearchFocused(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") setSearchFocused(false);
                      }}
                      autoComplete="off"
                    />
                  </div>

                  {searchFocused && (
                    <div className="w-search-dropdown" role="listbox" aria-label="Matching trips">
                      {searchMatches.length === 0 ? (
                        <div className="p-3 small text-muted text-center">
                          No trips match &ldquo;{queryText}&rdquo;. Try another destination.
                        </div>
                      ) : (
                        searchMatches.map((trip) => (
                          <button
                            key={trip.id}
                            type="button"
                            className="w-search-option"
                            onClick={() => {
                              setSearchFocused(false);
                              navigate(`/trips/${trip.id}`);
                            }}
                          >
                            <img src={trip.image} alt="" />
                            <div className="flex-grow-1 min-w-0">
                              <div
                                className="fw-semibold small text-truncate"
                                style={{ color: "var(--w-ink)" }}
                              >
                                {trip.name}
                              </div>
                              <div
                                className="d-flex align-items-center gap-1 text-muted"
                                style={{ fontSize: "0.78rem" }}
                              >
                                <IconMapPin size={12} />
                                <span className="text-truncate">{trip.destination}</span>
                              </div>
                            </div>
                            <span
                              className="fw-bold small flex-shrink-0"
                              style={{ color: "var(--w-teal)" }}
                            >
                              {formatPrice(trip.price)}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>

                <div className="w-search-field">
                  <div className="flex-grow-1 min-w-0">
                    <label htmlFor="hero-difficulty-select" className="w-search-label">
                      Pace / Difficulty
                    </label>
                    <select
                      id="hero-difficulty-select"
                      className="w-search-select"
                      value={heroDifficulty}
                      onChange={(e) => setHeroDifficulty(e.target.value)}
                    >
                      {DIFFICULTIES.map((level) => (
                        <option key={level} value={level}>
                          {level === "All" ? "Any difficulty" : level}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button type="submit" className="w-btn w-btn-ink w-btn-lg">
                  <span>Find Escape</span>
                  <IconArrowRight size={16} />
                </button>
              </div>
            </form>

            {/* Carousel Controls */}
            <div className="d-flex align-items-center justify-content-between mt-4 pt-2">
              <div className="w-hero-controls" role="tablist" aria-label="Hero slides">
                {HERO_SLIDES.map((slide, index) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={index === activeSlide}
                    aria-label={`Show slide ${index + 1}: ${slide.label}`}
                    className={`w-hero-dot${index === activeSlide ? " is-active" : ""}`}
                    onClick={() => setActiveSlide(index)}
                  />
                ))}
              </div>

              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  className="w-hero-arrow"
                  onClick={goPrevSlide}
                  aria-label="Previous slide"
                >
                  <IconChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="w-hero-arrow"
                  onClick={goNextSlide}
                  aria-label="Next slide"
                >
                  <IconChevronRight size={18} />
                </button>
              </div>
            </div>
          </Container>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="w-stats-bar" aria-label="Wanderly highlights">
        <Container>
          <Row className="g-4 text-center text-md-start">
            <Col xs={6} md={3}>
              <div className="w-stat-item">
                <span className="w-stat-value">{stats.count}</span>
                <span className="w-stat-label">Curated Destinations</span>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="w-stat-item">
                <span className="w-stat-value">{stats.avgRating} ★</span>
                <span className="w-stat-label">Average Traveler Rating</span>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="w-stat-item">
                <span className="w-stat-value">{stats.minPrice}</span>
                <span className="w-stat-label">Journeys Starting From</span>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="w-stat-item">
                <span className="w-stat-value">100%</span>
                <span className="w-stat-label">Day-by-Day Planned</span>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Featured Trips with Working Filter Pills */}
      <section className="w-section" ref={featuredRef} id="featured-trips">
        <Container>
          <div className="d-flex flex-column flex-lg-row align-items-lg-end justify-content-between gap-4 mb-5">
            <div>
              <span className="w-eyebrow mb-2">Curated Collection</span>
              <h2 className="w-section-title">
                Featured <em>escapes</em>
              </h2>
              <p className="w-section-subtitle mb-0">
                Handpicked itineraries balancing iconic landmarks, local culture, and breathing room.
              </p>
            </div>

            <div className="w-filter-pills" role="group" aria-label="Filter trips by difficulty">
              {DIFFICULTIES.map((level) => (
                <button
                  key={level}
                  type="button"
                  className={`w-pill${selectedDifficulty === level ? " is-active" : ""}`}
                  onClick={() => setSelectedDifficulty(level)}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <Row xs={1} md={2} lg={3} className="g-4">
            {featuredTrips.map((trip) => (
              <Col key={trip.id}>
                <TripCard trip={trip} />
              </Col>
            ))}
          </Row>

          <div className="text-center mt-5">
            <Link to="/trips" className="w-btn w-btn-outline w-btn-lg">
              <span>Explore All {trips.length} Destinations</span>
              <IconArrowRight size={16} />
            </Link>
          </div>
        </Container>
      </section>

      {/* Signature Regions Mosaic */}
      <section className="w-section pt-0">
        <Container>
          <div className="mb-4 mb-md-5">
            <span className="w-eyebrow mb-2">Iconic Horizons</span>
            <h2 className="w-section-title">
              Where will your <em>compass</em> point?
            </h2>
          </div>

          <div className="w-mosaic-grid">
            {mosaicItems.map(({ trip, spanClass, subtitle }) => (
              <Link key={trip.id} to={`/trips/${trip.id}`} className={`w-mosaic-card ${spanClass}`}>
                <img src={trip.image} alt={trip.destination} loading="lazy" />
                <div className="w-mosaic-content">
                  <h3>{trip.destination}</h3>
                  <span>{subtitle}</span>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Why Wanderly */}
      <section
        className="w-section"
        style={{ backgroundColor: "var(--w-surface-alt)", borderBlock: "1px solid var(--w-border)" }}
      >
        <Container>
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 620 }}>
            <span className="w-eyebrow mb-2">The Wanderly Promise</span>
            <h2 className="w-section-title">
              Thoughtful travel, <em>simplified</em>
            </h2>
            <p className="w-section-subtitle mx-auto mb-0">
              Every journey is designed to remove friction so you can spend your energy experiencing
              the place, not managing logistics.
            </p>
          </div>

          <Row className="g-4">
            <Col md={4}>
              <div className="w-feature-card">
                <div className="w-feature-icon">
                  <IconSparkles size={22} />
                </div>
                <h3>Handcrafted Itineraries</h3>
                <p>
                  Detailed day-by-day plans with clear inclusions, exclusions, and ideal travel
                  seasons built into every trip page.
                </p>
              </div>
            </Col>
            <Col md={4}>
              <div className="w-feature-card">
                <div className="w-feature-icon w-feature-icon--teal">
                  <IconShield size={22} />
                </div>
                <h3>Private &amp; Secure Booking</h3>
                <p>
                  Authenticated booking powered by Firebase keeps your trip reservations tied
                  privately to your personal account.
                </p>
              </div>
            </Col>
            <Col md={4}>
              <div className="w-feature-card">
                <div className="w-feature-icon w-feature-icon--gold">
                  <IconGlobe size={22} />
                </div>
                <h3>Sixteen Global Escapes</h3>
                <p>
                  From Nordic Aurora expeditions to Amalfi coastal cruises, choose easy retreats or
                  challenging mountain adventures.
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Traveler Testimonials */}
      <section className="w-section">
        <Container>
          <div className="mb-5">
            <span className="w-eyebrow mb-2">Traveler Notes</span>
            <h2 className="w-section-title">
              Stories from the <em>road</em>
            </h2>
          </div>

          <Row className="g-4">
            {TESTIMONIALS.map((item) => (
              <Col md={4} key={item.author}>
                <div className="w-testimonial-card">
                  <div>
                    <div className="d-flex gap-1 mb-3 text-warning" aria-label={`${item.rating} out of 5 stars`}>
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <IconStar key={idx} size={15} />
                      ))}
                    </div>
                    <p className="w-testimonial-quote mb-0">&ldquo;{item.quote}&rdquo;</p>
                  </div>
                  <div className="pt-3 border-top">
                    <div className="fw-bold" style={{ color: "var(--w-ink)" }}>
                      {item.author}
                    </div>
                    <div className="small" style={{ color: "var(--w-teal)" }}>
                      {item.trip}
                    </div>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* Bottom CTA Banner */}
      <section className="w-section pt-0">
        <Container>
          <div className="w-cta-banner">
            <Row className="align-items-center g-4 position-relative" style={{ zIndex: 1 }}>
              <Col lg={8}>
                <h2>Ready to plan your next unforgettable journey?</h2>
                <p className="mb-0">
                  Browse our full collection of curated trips, inspect complete day-by-day
                  itineraries, and reserve your dates in minutes.
                </p>
              </Col>
              <Col lg={4} className="d-flex flex-wrap gap-2 justify-content-lg-end">
                <Link to="/trips" className="w-btn w-btn-primary w-btn-lg">
                  <span>Browse Trips</span>
                  <IconArrowRight size={16} />
                </Link>
                {user ? (
                  <Link to="/myBookings" className="w-btn w-btn-glass w-btn-lg">
                    <span>My Bookings</span>
                  </Link>
                ) : (
                  <Link to="/auth" className="w-btn w-btn-glass w-btn-lg">
                    <span>Create Account</span>
                  </Link>
                )}
              </Col>
            </Row>
          </div>
        </Container>
      </section>
    </>
  );
}
