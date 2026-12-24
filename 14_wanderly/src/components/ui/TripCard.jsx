import { Link } from "react-router-dom";
import { formatPrice, getDifficultyBadgeClass } from "../../utils/format";
import { IconArrowRight, IconClock, IconMapPin, IconStar } from "./Icons";

export default function TripCard({ trip }) {
  if (!trip) return null;

  return (
    <article className="w-trip-card">
      <Link
        to={`/trips/${trip.id}`}
        className="w-trip-media d-block"
        aria-label={`View details for ${trip.name}`}
      >
        <img src={trip.image} alt={`${trip.name} — ${trip.destination}`} loading="lazy" />
        <div className="w-trip-media-badges">
          <span className={`w-badge ${getDifficultyBadgeClass(trip.difficulty)}`}>
            {trip.difficulty}
          </span>
          <span className="w-badge w-badge-glass">
            <IconStar size={12} className="text-warning" />
            <span>{trip.rating.toFixed(1)}</span>
          </span>
        </div>
      </Link>

      <div className="w-trip-body">
        <div className="w-trip-location">
          <IconMapPin size={13} />
          <span>{trip.destination}</span>
        </div>

        <h3 className="w-trip-title">{trip.name}</h3>
        <p className="w-trip-overview">{trip.overview}</p>

        <div className="w-trip-meta">
          <span className="d-inline-flex align-items-center gap-1">
            <IconClock size={14} />
            {trip.duration}
          </span>
        </div>

        <div className="w-trip-footer">
          <div className="w-trip-price">
            {formatPrice(trip.price)}
            <small>per traveler</small>
          </div>
          <Link to={`/trips/${trip.id}`} className="w-btn w-btn-ink w-btn-sm">
            <span>View Details</span>
            <IconArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
