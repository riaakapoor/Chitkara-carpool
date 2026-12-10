import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CarFront,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Mail,
  ShieldCheck,
  Users
} from 'lucide-react';
import { apiRequest, formatRideDate, formatRideTime, getInitials, resolvePhotoUrl } from '../api';
import PageHeader from '../components/PageHeader';

export default function RideDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const initialRide = location.state?.ride || null;
  const [ride, setRide] = useState(initialRide);
  const [isOwner, setIsOwner] = useState(false);
  const [alreadyRequested, setAlreadyRequested] = useState(false);
  const [seats, setSeats] = useState(1);
  const [loading, setLoading] = useState(Boolean(id));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const rideId = id || initialRide?.id || initialRide?._id || initialRide?.rideId;
    if (!rideId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    apiRequest(`/rides/${rideId}`)
      .then((data) => {
        if (cancelled) return;
        setRide(data.ride);
        setIsOwner(Boolean(data.isOwner));
        setAlreadyRequested(Boolean(data.alreadyRequested));
        setError('');
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Unable to load ride details.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleRequestSeat = async () => {
    if (!ride) return;
    setBusy(true);
    setError('');
    setSuccessMsg('');
    try {
      const data = await apiRequest('/bookings', {
        method: 'POST',
        body: JSON.stringify({ rideId: ride.id || ride._id || ride.rideId, seats })
      });
      setAlreadyRequested(true);
      setRide((prev) => (prev ? { ...prev, seatsLeft: data.seatsLeft, seats: data.seatsLeft } : prev));
      setSuccessMsg('Seat request sent! You can track its approval in My Rides.');
    } catch (err) {
      setError(err.message || 'Could not send booking request.');
    } finally {
      setBusy(false);
    }
  };

  if (loading && !ride) {
    return (
      <div className="surface-card">
        <div className="skeleton-line w-40" style={{ marginBottom: 14 }} />
        <div className="skeleton-line h-56" style={{ marginBottom: 14 }} />
        <div className="skeleton-line w-80" />
      </div>
    );
  }

  if (!ride) {
    return (
      <div className="empty-state">
        <h3>Ride details unavailable</h3>
        <p>{error || 'Select a ride from the Dashboard or Find a Ride page to view full details.'}</p>
        <Link to="/find" className="btn btn-primary">
          Browse Available Rides
        </Link>
      </div>
    );
  }

  const seatsLeft = Number(ride.seatsLeft ?? ride.seats ?? ride.availableSeats ?? 0);
  const maxSelectable = Math.max(1, Math.min(seatsLeft, 4));
  const driverPhoto = resolvePhotoUrl(ride.driverPhoto);
  const totalFare = Number(ride.price || 0) * seats;

  return (
    <>
      <div style={{ marginBottom: 16 }}>
        <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>
      </div>

      <PageHeader
        eyebrow="Ride Overview"
        title={`${ride.pickup} → ${ride.destination}`}
        description={`Scheduled for ${formatRideDate(ride.date)} at ${formatRideTime(ride.time)}`}
      />

      {error && <div className="alert-banner error" style={{ marginBottom: 18 }}>{error}</div>}
      {successMsg && (
        <div className="alert-banner success" style={{ marginBottom: 18 }}>
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          <span>
            {successMsg}{' '}
            <Link to="/my-rides" style={{ fontWeight: 700, textDecoration: 'underline' }}>
              Open My Rides
            </Link>
          </span>
        </div>
      )}

      <div className="details-grid">
        <div className="details-stack">
          <div className="surface-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div>
                <p className="eyebrow" style={{ marginBottom: 2 }}>Route & Timing</p>
                <h2 style={{ margin: 0, fontSize: 20 }}>Journey Details</h2>
              </div>
              <span className={`status-pill ${ride.status || 'upcoming'}`}>{ride.status || 'upcoming'}</span>
            </div>

            <div className="route-timeline" style={{ marginBottom: 18 }}>
              <div className="route-track" aria-hidden="true">
                <span className="route-dot-start" />
                <span className="route-line" />
                <span className="route-dot-end" />
              </div>
              <div className="route-stops">
                <div className="route-stop">
                  <small>Pickup Point</small>
                  <strong>{ride.pickup}</strong>
                </div>
                <div className="route-stop">
                  <small>Drop Destination</small>
                  <strong>{ride.destination}</strong>
                </div>
              </div>
            </div>

            <div className="details-meta-grid">
              <div className="detail-stat-box">
                <span>Travel Date</span>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CalendarDays size={15} style={{ color: 'var(--primary)' }} />
                  {formatRideDate(ride.date)}
                </strong>
              </div>
              <div className="detail-stat-box">
                <span>Departure Time</span>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={15} style={{ color: 'var(--primary)' }} />
                  {formatRideTime(ride.time)}
                </strong>
              </div>
              <div className="detail-stat-box">
                <span>Seats Left</span>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Users size={15} style={{ color: 'var(--primary)' }} />
                  {seatsLeft} {seatsLeft === 1 ? 'seat' : 'seats'}
                </strong>
              </div>
            </div>
          </div>

          <div className="surface-card">
            <p className="eyebrow" style={{ marginBottom: 2 }}>Vehicle & Driver</p>
            <h2 style={{ margin: '0 0 16px', fontSize: 20 }}>Meet Your Driver</h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 18 }}>
              <div className="avatar-circle" style={{ width: 56, height: 56, fontSize: 19 }}>
                {driverPhoto ? <img src={driverPhoto} alt={ride.driverName} /> : getInitials(ride.driverName)}
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: 17 }}>{ride.driverName || 'Chitkara Student'}</strong>
                <span className="driver-verified" style={{ fontSize: 12.5 }}>
                  <ShieldCheck size={14} /> Verified @chitkara.edu.in Student
                </span>
                {ride.driverEmail && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>
                    <Mail size={13} /> {ride.driverEmail}
                  </span>
                )}
              </div>
            </div>

            <div className="details-meta-grid">
              <div className="detail-stat-box">
                <span>Car Model</span>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CarFront size={15} style={{ color: 'var(--primary)' }} />
                  {ride.carModel || ride.carName || 'Confirmed with driver'}
                </strong>
              </div>
              <div className="detail-stat-box">
                <span>Car Colour</span>
                <strong>{ride.carColor || '—'}</strong>
              </div>
              <div className="detail-stat-box">
                <span>Vehicle Number</span>
                <strong>{ride.carNumber || '—'}</strong>
              </div>
            </div>

            {ride.notes && (
              <div
                style={{
                  marginTop: 16,
                  padding: 14,
                  borderRadius: 14,
                  background: 'var(--surface-subtle)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  gap: 10
                }}
              >
                <FileText size={17} style={{ color: 'var(--primary-dark)', flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong style={{ display: 'block', fontSize: 12.5, marginBottom: 3 }}>Driver Notes</strong>
                  <span style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>{ride.notes}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="surface-card" style={{ position: 'sticky', top: 'calc(var(--topbar-h) + 22px)' }}>
          <p className="eyebrow" style={{ marginBottom: 2 }}>Booking Summary</p>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 18 }}>
            <h2 style={{ margin: 0, fontSize: 28 }}>₹{ride.price ?? 0}</h2>
            <span className="muted" style={{ fontSize: 13 }}>per seat</span>
          </div>

          {isOwner ? (
            <div className="alert-banner soft">
              <span>This is a ride you posted. Manage passenger booking requests from My Rides.</span>
            </div>
          ) : seatsLeft <= 0 ? (
            <div className="alert-banner error">
              <span>All seats on this ride are currently full.</span>
            </div>
          ) : alreadyRequested ? (
            <div className="alert-banner success">
              <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
              <span>You have already requested a seat on this ride. Check My Rides for updates.</span>
            </div>
          ) : (
            <>
              <div className="form-field" style={{ marginBottom: 16 }}>
                <label htmlFor="detail-seats">Select Number of Seats</label>
                <select
                  id="detail-seats"
                  className="select-control"
                  value={seats}
                  onChange={(e) => setSeats(Number(e.target.value))}
                >
                  {Array.from({ length: maxSelectable }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Seat' : 'Seats'}
                    </option>
                  ))}
                </select>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '14px 0',
                  borderTop: '1px solid var(--border)',
                  borderBottom: '1px solid var(--border)',
                  marginBottom: 18,
                  fontSize: 14
                }}
              >
                <span className="muted">Total Fare ({seats} × ₹{ride.price})</span>
                <strong style={{ fontSize: 19, fontFamily: 'var(--font-display)' }}>₹{totalFare}</strong>
              </div>

              <div style={{ display: 'grid', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-primary btn-wide btn-lg"
                  onClick={() => navigate('/payment', { state: { ride, seats } })}
                >
                  <CreditCard size={17} /> Book & Pay Online <ArrowRight size={17} />
                </button>

                <button
                  type="button"
                  className="btn btn-secondary btn-wide"
                  onClick={handleRequestSeat}
                  disabled={busy}
                >
                  {busy ? 'Sending request…' : 'Request Seat Without Pre-Pay'}
                </button>
              </div>
            </>
          )}

          {(isOwner || alreadyRequested) && (
            <Link to="/my-rides" className="btn btn-primary btn-wide" style={{ marginTop: 14 }}>
              Go to My Rides <ArrowRight size={16} />
            </Link>
          )}

          <p style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.55, margin: '16px 0 0', display: 'flex', gap: 7 }}>
            <ShieldCheck size={16} style={{ color: 'var(--success)', flexShrink: 0 }} />
            Seats are reserved atomically when a booking request is submitted.
          </p>
        </aside>
      </div>
    </>
  );
}
