import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CarFront,
  Clock,
  ShieldCheck,
  Users
} from 'lucide-react';
import { formatRideDate, formatRideTime, getInitials, resolvePhotoUrl } from '../api';

export function RideCardSkeleton({ count = 3 }) {
  return (
    <div className="ride-grid">
      {Array.from({ length: count }).map((_, idx) => (
        <div className="skeleton-card" key={idx} aria-hidden="true">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="skeleton-line w-40" />
            <div className="skeleton-line" style={{ width: 64, height: 28 }} />
          </div>
          <div className="skeleton-line h-56" />
          <div className="skeleton-line w-80" />
          <div className="skeleton-line h-38" />
        </div>
      ))}
    </div>
  );
}

export default function RideCard({ ride, compact = false, showActions = true }) {
  const rideId = ride.id || ride._id || ride.rideId;
  const driverName = ride.driverName || 'Chitkara Student';
  const driverPhoto = resolvePhotoUrl(ride.driverPhoto);
  const pickup = ride.pickup || ride.pickupLocation || 'Pickup location';
  const destination = ride.destination || ride.destinationLocation || 'Chitkara University';
  const seatsLeft = ride.seatsLeft ?? ride.seats ?? ride.availableSeats ?? 0;
  const vehicleParts = [ride.carModel || ride.carName, ride.carColor, ride.carNumber].filter(Boolean);

  return (
    <article className="ride-card">
      <div className="ride-card-header">
        <div className="driver-chip">
          <div className="avatar-circle sm">
            {driverPhoto ? (
              <img src={driverPhoto} alt={driverName} />
            ) : (
              getInitials(driverName)
            )}
          </div>
          <div className="driver-chip-info">
            <strong>{driverName}</strong>
            <span className="driver-verified">
              <ShieldCheck size={12} /> Verified Student
            </span>
          </div>
        </div>
        <div className="price-badge">
          <strong>₹{ride.price ?? '—'}</strong>
          <span>per seat</span>
        </div>
      </div>

      <div className="route-timeline">
        <div className="route-track" aria-hidden="true">
          <span className="route-dot-start" />
          <span className="route-line" />
          <span className="route-dot-end" />
        </div>
        <div className="route-stops">
          <div className="route-stop">
            <small>Pickup</small>
            <strong title={pickup}>{pickup}</strong>
          </div>
          <div className="route-stop">
            <small>Destination</small>
            <strong title={destination}>{destination}</strong>
          </div>
        </div>
      </div>

      <div className="ride-specs">
        <span className="spec-pill">
          <CalendarDays />
          {formatRideDate(ride.date || ride.rideDate)}
        </span>
        <span className="spec-pill">
          <Clock />
          {formatRideTime(ride.time || ride.rideTime)}
        </span>
        <span className="spec-pill">
          <Users />
          {seatsLeft} {Number(seatsLeft) === 1 ? 'seat' : 'seats'} left
        </span>
      </div>

      {!compact && (
        <div className="vehicle-strip">
          <CarFront size={15} />
          <span>
            {vehicleParts.length > 0 ? (
              <>
                <strong>{ride.carModel || ride.carName || 'Vehicle'}</strong>
                {ride.carColor ? ` • ${ride.carColor}` : ''}
                {ride.carNumber ? ` • ${ride.carNumber}` : ''}
              </>
            ) : (
              'Vehicle details confirmed with driver'
            )}
          </span>
        </div>
      )}

      {showActions && (
        <div className="ride-card-actions">
          <Link
            to={rideId ? `/ride/${rideId}` : '/find'}
            state={{ ride }}
            className="btn btn-secondary"
          >
            View Details
          </Link>
          <Link
            to="/payment"
            state={{ ride }}
            className="btn btn-primary"
          >
            Book Ride <ArrowRight size={15} />
          </Link>
        </div>
      )}
    </article>
  );
}
