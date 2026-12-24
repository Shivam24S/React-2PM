import { useMemo } from "react";
import { Col, Container, Row } from "react-bootstrap";
import { useSearchParams } from "react-router-dom";
import { trips } from "../../data/trip";
import TripCard from "../ui/TripCard";
import { IconClose, IconCompass, IconSearch, IconSliders } from "../ui/Icons";

const DIFFICULTIES = ["All", "Easy", "Moderate", "Challenging"];

const BUDGET_OPTIONS = [
  { value: "all", label: "Any budget" },
  { value: "110000", label: "Up to ₹1,10,000" },
  { value: "140000", label: "Up to ₹1,40,000" },
  { value: "160000", label: "Up to ₹1,60,000" },
];

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating-desc", label: "Highest Rated" },
  { value: "duration-asc", label: "Duration: Shortest" },
];

function parseDays(duration = "") {
  const match = duration.match(/\d+/);
  return match ? Number(match[0]) : 99;
}

export default function Trips() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("q") || "";
  const rawDifficulty = searchParams.get("difficulty") || "All";
  const difficulty = DIFFICULTIES.includes(rawDifficulty) ? rawDifficulty : "All";
  const budget = searchParams.get("budget") || "all";
  const sortBy = searchParams.get("sort") || "featured";

  const updateParam = (key, value, defaultValue = "") => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === defaultValue) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    Boolean(query.trim()) || difficulty !== "All" || budget !== "all" || sortBy !== "featured";

  const filteredTrips = useMemo(() => {
    const term = query.trim().toLowerCase();
    const maxBudget = budget === "all" ? Infinity : Number(budget);

    const matches = trips.filter((trip) => {
      const matchesDifficulty = difficulty === "All" || trip.difficulty === difficulty;
      const matchesBudget = trip.price <= maxBudget;
      const matchesTerm =
        !term ||
        trip.name.toLowerCase().includes(term) ||
        trip.destination.toLowerCase().includes(term) ||
        trip.overview.toLowerCase().includes(term) ||
        trip.highlights.some((h) => h.toLowerCase().includes(term));

      return matchesDifficulty && matchesBudget && matchesTerm;
    });

    const sorted = [...matches];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "rating-desc":
        sorted.sort((a, b) => b.rating - a.rating || a.price - b.price);
        break;
      case "duration-asc":
        sorted.sort((a, b) => parseDays(a.duration) - parseDays(b.duration));
        break;
      default:
        break;
    }

    return sorted;
  }, [query, difficulty, budget, sortBy]);

  return (
    <>
      <section className="w-page-header">
        <Container>
          <span className="w-eyebrow mb-2">Explore Collection</span>
          <h1 className="w-page-title">
            Find your next <em>journey</em>
          </h1>
          <p className="w-section-subtitle mb-0">
            Browse {trips.length} handcrafted international itineraries. Filter by pace, budget, or
            destination to find the trip that fits your rhythm.
          </p>
        </Container>
      </section>

      <section className="w-section-tight pb-5">
        <Container>
          {/* Filter & Sort Toolbar */}
          <div className="w-filter-bar mb-4">
            <Row className="g-3 align-items-center">
              <Col lg={5}>
                <div className="w-input-shell">
                  <IconSearch size={17} style={{ color: "var(--w-accent)", flexShrink: 0 }} />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => updateParam("q", e.target.value)}
                    placeholder="Search destination, trip, or highlight..."
                    aria-label="Search trips"
                  />
                  {query && (
                    <button
                      type="button"
                      className="btn btn-link p-0 text-muted d-inline-flex"
                      onClick={() => updateParam("q", "")}
                      aria-label="Clear search"
                    >
                      <IconClose size={16} />
                    </button>
                  )}
                </div>
              </Col>

              <Col sm={6} lg={3}>
                <div className="w-input-shell">
                  <IconSliders size={16} style={{ color: "var(--w-teal)", flexShrink: 0 }} />
                  <select
                    value={budget}
                    onChange={(e) => updateParam("budget", e.target.value, "all")}
                    aria-label="Filter by maximum budget"
                  >
                    {BUDGET_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </Col>

              <Col sm={6} lg={4}>
                <div className="w-input-shell">
                  <span
                    className="small fw-bold text-uppercase flex-shrink-0"
                    style={{ color: "var(--w-muted)", fontSize: "0.72rem", letterSpacing: "0.06em" }}
                  >
                    Sort
                  </span>
                  <select
                    value={sortBy}
                    onChange={(e) => updateParam("sort", e.target.value, "featured")}
                    aria-label="Sort trips"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </Col>
            </Row>

            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mt-3 pt-3 border-top">
              <div className="w-filter-pills" role="group" aria-label="Filter by difficulty">
                {DIFFICULTIES.map((level) => (
                  <button
                    key={level}
                    type="button"
                    className={`w-pill${difficulty === level ? " is-active" : ""}`}
                    onClick={() => updateParam("difficulty", level, "All")}
                  >
                    {level}
                  </button>
                ))}
              </div>

              <div className="d-flex align-items-center gap-3">
                <span className="small fw-semibold" style={{ color: "var(--w-muted)" }}>
                  Showing <strong style={{ color: "var(--w-ink)" }}>{filteredTrips.length}</strong>{" "}
                  of {trips.length} trips
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                    style={{ color: "var(--w-accent)" }}
                    onClick={resetFilters}
                  >
                    Reset all
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Results Grid */}
          {filteredTrips.length === 0 ? (
            <div className="w-empty-state my-4">
              <div className="w-empty-icon">
                <IconCompass size={28} />
              </div>
              <h2 className="h4 fw-semibold mb-2">No trips match your filters</h2>
              <p className="text-muted mx-auto mb-4" style={{ maxWidth: 420 }}>
                Try widening your budget, choosing a different difficulty, or clearing your search
                term.
              </p>
              <button type="button" className="w-btn w-btn-primary" onClick={resetFilters}>
                Clear All Filters
              </button>
            </div>
          ) : (
            <Row xs={1} md={2} lg={3} xl={4} className="g-4">
              {filteredTrips.map((trip) => (
                <Col key={trip.id}>
                  <TripCard trip={trip} />
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </section>
    </>
  );
}
