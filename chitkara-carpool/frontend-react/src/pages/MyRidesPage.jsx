import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarDays,
  CarFront,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Edit3,
  Eye,
  PlusCircle,
  RefreshCw,
  Users,
  X,
  XCircle
} from 'lucide-react';
import { apiRequest, formatRideDate, formatRideTime } from '../api';
import PageHeader from '../components/PageHeader';

const TABS = [
  { id: 'posted', label: 'Rides Posted' },
  { id: 'booked', label: 'Rides Booked' },
  { id: 'pending', label: 'Pending Requests' },
  { id: 'accepted', label: 'Accepted Bookings' },
  { id: 'cancelled', label: 'Cancelled Rides' }
];

export default function MyRidesPage() {
  const [activeTab, setActiveTab] = useState('posted');
  const [postedRides, setPostedRides] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [rideRequestsMap, setRideRequestsMap] = useState({});
  const [expandedRideId, setExpandedRideId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState('');
  const [error, setError] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const [cancelTarget, setCancelTarget] = useState(null); // { kind: 'ride' | 'booking', id, label }
  const [editRide, setEditRide] = useState(null);
  const [editForm, setEditForm] = useState({});

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ridesRes, bookingsRes] = await Promise.all([
        apiRequest('/rides/mine'),
        apiRequest('/bookings/mine')
      ]);

      const posted = ridesRes.rides || [];
      const booked = bookingsRes.bookings || [];
      setPostedRides(posted);
      setMyBookings(booked);

      // Load passenger requests for active posted rides so Pending/Accepted tabs are accurate
      const reqEntries = await Promise.all(
        posted.map(async (r) => {
          const rid = r.id || r._id;
          try {
            const res = await apiRequest(`/bookings/ride/${rid}`);
            return [String(rid), res.bookings || []];
          } catch {
            return [String(rid), []];
          }
        })
      );
      setRideRequestsMap(Object.fromEntries(reqEntries));
    } catch (err) {
      setError(err.message || 'Unable to load your rides.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const incomingRequests = useMemo(() => {
    return postedRides.flatMap((ride) => {
      const rid = String(ride.id || ride._id);
      const list = rideRequestsMap[rid] || [];
      return list.map((b) => ({ ...b, parentRide: ride }));
    });
  }, [postedRides, rideRequestsMap]);

  const counts = useMemo(() => {
    const pendingOutgoing = myBookings.filter((b) => (b.bookingStatus || b.status) === 'pending');
    const pendingIncoming = incomingRequests.filter((b) => (b.bookingStatus || b.status) === 'pending');
    const acceptedOutgoing = myBookings.filter((b) => (b.bookingStatus || b.status) === 'accepted' && b.status !== 'cancelled');
    const cancelledPosted = postedRides.filter((r) => r.status === 'cancelled');
    const cancelledBooked = myBookings.filter((b) => ['cancelled', 'rejected'].includes(b.bookingStatus || b.status) || b.status === 'cancelled');

    return {
      posted: postedRides.length,
      booked: myBookings.length,
      pending: pendingOutgoing.length + pendingIncoming.length,
      accepted: acceptedOutgoing.length,
      cancelled: cancelledPosted.length + cancelledBooked.length
    };
  }, [postedRides, myBookings, incomingRequests]);

  const handleBookingDecision = async (bookingId, status) => {
    setActionBusy(bookingId);
    setError('');
    setToastMsg('');
    try {
      await apiRequest(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      setToastMsg(`Booking request ${status}.`);
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not update booking request.');
    } finally {
      setActionBusy('');
    }
  };

  const handleRideStatus = async (rideId, status) => {
    setActionBusy(rideId);
    setError('');
    setToastMsg('');
    try {
      await apiRequest(`/rides/${rideId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      setToastMsg(`Ride marked as ${status}.`);
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not update ride status.');
    } finally {
      setActionBusy('');
    }
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    const { kind, id } = cancelTarget;
    setActionBusy(id);
    setError('');
    setToastMsg('');
    try {
      const path = kind === 'ride' ? `/rides/${id}/cancel` : `/bookings/${id}/cancel`;
      await apiRequest(path, { method: 'PATCH' });
      setCancelTarget(null);
      setToastMsg(kind === 'ride' ? 'Ride cancelled.' : 'Booking cancelled.');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not cancel.');
    } finally {
      setActionBusy('');
    }
  };

  const openEditModal = (ride) => {
    setEditRide(ride);
    setEditForm({
      pickup: ride.pickup || '',
      destination: ride.destination || '',
      date: ride.date || '',
      time: ride.time || '',
      price: ride.price ?? '',
      carModel: ride.carModel || '',
      carColor: ride.carColor || '',
      carNumber: ride.carNumber || '',
      notes: ride.notes || ''
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editRide) return;
    const rid = editRide.id || editRide._id;
    setActionBusy(rid);
    setError('');
    try {
      await apiRequest(`/rides/${rid}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...editForm,
          price: Number(editForm.price)
        })
      });
      setEditRide(null);
      setToastMsg('Ride details updated.');
      await loadAll();
    } catch (err) {
      setError(err.message || 'Could not update ride.');
    } finally {
      setActionBusy('');
    }
  };

  const renderPostedCard = (ride) => {
    const rid = String(ride.id || ride._id);
    const reqs = rideRequestsMap[rid] || [];
    const pendingReqs = reqs.filter((b) => (b.bookingStatus || b.status) === 'pending');
    const isExpanded = expandedRideId === rid;

    return (
      <article className="my-ride-item" key={rid}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
              <span className={`status-pill ${ride.status}`}>{ride.status}</span>
              <span style={{ fontSize: 12.5, color: 'var(--muted)', fontWeight: 600 }}>
                Offered by you
              </span>
              {pendingReqs.length > 0 && (
                <span className="status-pill pending">
                  {pendingReqs.length} pending {pendingReqs.length === 1 ? 'request' : 'requests'}
                </span>
              )}
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: 18 }}>
              {ride.pickup} → {ride.destination}
            </h3>
            <div className="ride-specs">
              <span className="spec-pill"><CalendarDays /> {formatRideDate(ride.date)}</span>
              <span className="spec-pill"><Clock /> {formatRideTime(ride.time)}</span>
              <span className="spec-pill"><Users /> {ride.seatsLeft ?? ride.seats} / {ride.totalSeats ?? ride.seats} seats left</span>
              <span className="spec-pill"><CarFront /> ₹{ride.price} / seat</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-soft"
              onClick={() => setExpandedRideId(isExpanded ? null : rid)}
            >
              <Eye size={15} /> {isExpanded ? 'Hide Requests' : `Requests (${reqs.length})`}
            </button>

            {ride.status === 'upcoming' && (
              <>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => openEditModal(ride)}
                >
                  <Edit3 size={15} /> Edit
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={actionBusy === rid}
                  onClick={() => handleRideStatus(rid, 'ongoing')}
                >
                  Start Ride
                </button>
                <button
                  type="button"
                  className="btn btn-danger-soft"
                  disabled={actionBusy === rid}
                  onClick={() => setCancelTarget({ kind: 'ride', id: rid, label: `${ride.pickup} → ${ride.destination}` })}
                >
                  Cancel
                </button>
              </>
            )}

            {ride.status === 'ongoing' && (
              <button
                type="button"
                className="btn btn-primary"
                disabled={actionBusy === rid}
                onClick={() => handleRideStatus(rid, 'completed')}
              >
                Complete Ride
              </button>
            )}
          </div>
        </div>

        {isExpanded && (
          <div className="booking-requests-drawer">
            <strong style={{ fontSize: 13 }}>Passenger Booking Requests</strong>
            {reqs.length === 0 ? (
              <p className="muted" style={{ fontSize: 13 }}>No passenger requests received for this ride yet.</p>
            ) : (
              reqs.map((reqItem) => {
                const bid = reqItem.id || reqItem.bookingId;
                const bStatus = reqItem.bookingStatus || reqItem.status;
                return (
                  <div className="booking-request-row" key={bid}>
                    <div>
                      <strong style={{ display: 'block', fontSize: 14 }}>
                        {reqItem.passengerName || 'Chitkara Student'} ({reqItem.seats || 1} {(reqItem.seats || 1) === 1 ? 'seat' : 'seats'})
                      </strong>
                      <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                        {reqItem.email} {reqItem.passengerPhone ? `• ${reqItem.passengerPhone}` : ''} • Payment: {reqItem.paymentStatus || 'unpaid'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className={`status-pill ${bStatus}`}>{bStatus}</span>
                      {bStatus === 'pending' && (
                        <>
                          <button
                            type="button"
                            className="btn btn-primary"
                            style={{ padding: '7px 12px', fontSize: 12 }}
                            disabled={actionBusy === bid}
                            onClick={() => handleBookingDecision(bid, 'accepted')}
                          >
                            <Check size={14} /> Accept
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger-soft"
                            style={{ padding: '7px 12px', fontSize: 12 }}
                            disabled={actionBusy === bid}
                            onClick={() => handleBookingDecision(bid, 'rejected')}
                          >
                            <XCircle size={14} /> Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </article>
    );
  };

  const renderBookingCard = (booking) => {
    const bid = booking.id || booking.bookingId;
    const rawStatus = booking.bookingStatus || booking.status;
    const displayStatus = booking.status === 'cancelled' ? 'cancelled' : rawStatus;
    const canCancel = ['pending', 'accepted'].includes(rawStatus) && booking.status !== 'cancelled';

    return (
      <article className="my-ride-item" key={bid}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
              <span className={`status-pill ${displayStatus}`}>{displayStatus}</span>
              <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>
                {booking.requestId || 'Booking'} • Payment: {booking.paymentStatus || 'unpaid'}
              </span>
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: 18 }}>
              {booking.pickup} → {booking.destination}
            </h3>
            <div className="ride-specs">
              <span className="spec-pill"><CalendarDays /> {formatRideDate(booking.date)}</span>
              <span className="spec-pill"><Clock /> {formatRideTime(booking.time)}</span>
              <span className="spec-pill"><Users /> {booking.seats || 1} {(booking.seats || 1) === 1 ? 'seat' : 'seats'}</span>
              <span className="spec-pill"><CarFront /> Driver: {booking.driverName || 'Chitkara Student'}</span>
              <span className="spec-pill">₹{Number(booking.price || 0) * Number(booking.seats || 1)} total</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {booking.rideId && (
              <Link to={`/ride/${booking.rideId}`} className="btn btn-secondary">
                Ride Details
              </Link>
            )}
            {canCancel && (
              <button
                type="button"
                className="btn btn-danger-soft"
                disabled={actionBusy === bid}
                onClick={() => setCancelTarget({ kind: 'booking', id: bid, label: `${booking.pickup} → ${booking.destination}` })}
              >
                Cancel Booking
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  const renderTabContent = () => {
    if (activeTab === 'posted') {
      if (postedRides.length === 0) {
        return (
          <div className="empty-state">
            <div className="empty-icon-box"><CarFront size={28} /></div>
            <h3>No rides posted yet</h3>
            <p>Have an empty seat on your next commute? Post a ride for fellow students.</p>
            <Link to="/post" className="btn btn-primary"><PlusCircle size={16} /> Offer a Ride</Link>
          </div>
        );
      }
      return <div className="my-rides-list">{postedRides.map(renderPostedCard)}</div>;
    }

    if (activeTab === 'booked') {
      if (myBookings.length === 0) {
        return (
          <div className="empty-state">
            <div className="empty-icon-box"><ClipboardList size={28} /></div>
            <h3>No booked rides yet</h3>
            <p>Explore available campus carpools and book a seat in seconds.</p>
            <Link to="/find" className="btn btn-primary">Find a Ride</Link>
          </div>
        );
      }
      return <div className="my-rides-list">{myBookings.map(renderBookingCard)}</div>;
    }

    if (activeTab === 'pending') {
      const pendingOutgoing = myBookings.filter((b) => (b.bookingStatus || b.status) === 'pending');
      const pendingIncoming = incomingRequests.filter((b) => (b.bookingStatus || b.status) === 'pending');
      if (pendingOutgoing.length === 0 && pendingIncoming.length === 0) {
        return (
          <div className="empty-state">
            <div className="empty-icon-box"><Clock size={28} /></div>
            <h3>No pending requests</h3>
            <p>Incoming passenger requests and your awaiting seat requests will show up here.</p>
          </div>
        );
      }
      return (
        <div className="my-rides-list">
          {pendingIncoming.map((reqItem) => {
            const bid = reqItem.id || reqItem.bookingId;
            return (
              <article className="my-ride-item" key={`in-${bid}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                  <div>
                    <span className="status-pill pending" style={{ marginBottom: 8 }}>Incoming Request</span>
                    <h3 style={{ margin: '0 0 6px', fontSize: 17 }}>
                      {reqItem.passengerName || 'Student'} requested {reqItem.seats || 1} {(reqItem.seats || 1) === 1 ? 'seat' : 'seats'}
                    </h3>
                    <p className="muted" style={{ fontSize: 13 }}>
                      Route: <strong>{reqItem.parentRide?.pickup} → {reqItem.parentRide?.destination}</strong> • {formatRideDate(reqItem.parentRide?.date)} at {formatRideTime(reqItem.parentRide?.time)}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={actionBusy === bid}
                      onClick={() => handleBookingDecision(bid, 'accepted')}
                    >
                      <Check size={15} /> Accept
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-soft"
                      disabled={actionBusy === bid}
                      onClick={() => handleBookingDecision(bid, 'rejected')}
                    >
                      <XCircle size={15} /> Reject
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
          {pendingOutgoing.map(renderBookingCard)}
        </div>
      );
    }

    if (activeTab === 'accepted') {
      const accepted = myBookings.filter((b) => (b.bookingStatus || b.status) === 'accepted' && b.status !== 'cancelled');
      if (accepted.length === 0) {
        return (
          <div className="empty-state">
            <div className="empty-icon-box"><CheckCircle2 size={28} /></div>
            <h3>No accepted bookings yet</h3>
            <p>Once a driver accepts your seat request, your confirmed ride appears here.</p>
          </div>
        );
      }
      return <div className="my-rides-list">{accepted.map(renderBookingCard)}</div>;
    }

    const cancelledPosted = postedRides.filter((r) => r.status === 'cancelled');
    const cancelledBookings = myBookings.filter(
      (b) => ['cancelled', 'rejected'].includes(b.bookingStatus || b.status) || b.status === 'cancelled'
    );
    if (cancelledPosted.length === 0 && cancelledBookings.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-icon-box"><XCircle size={28} /></div>
          <h3>No cancelled rides</h3>
          <p>Cancelled rides and declined bookings are kept here for your reference.</p>
        </div>
      );
    }
    return (
      <div className="my-rides-list">
        {cancelledPosted.map(renderPostedCard)}
        {cancelledBookings.map(renderBookingCard)}
      </div>
    );
  };

  return (
    <>
      <PageHeader
        eyebrow="Trip Management"
        title="My Rides"
        description="Manage rides you’ve offered, incoming passenger requests, and your seat bookings."
        action={
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={loadAll}>
              <RefreshCw size={15} /> Refresh
            </button>
            <Link to="/post" className="btn btn-primary">
              <PlusCircle size={16} /> Post a Ride
            </Link>
          </div>
        }
      />

      {error && <div className="alert-banner error" style={{ marginBottom: 16 }}>{error}</div>}
      {toastMsg && (
        <div className="alert-banner success" style={{ marginBottom: 16 }}>
          <CheckCircle2 size={17} /> <span>{toastMsg}</span>
        </div>
      )}

      <div className="tabs-bar" role="tablist" aria-label="My rides categories">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            className={`tab-pill ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            <span>{t.label}</span>
            <span className="tab-count">{counts[t.id]}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="my-rides-list">
          <div className="skeleton-card">
            <div className="skeleton-line w-40" />
            <div className="skeleton-line w-80" />
          </div>
          <div className="skeleton-card">
            <div className="skeleton-line w-40" />
            <div className="skeleton-line w-60" />
          </div>
        </div>
      ) : (
        renderTabContent()
      )}

      {cancelTarget && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setCancelTarget(null)}>
          <section className="modal-panel" role="dialog" aria-modal="true" style={{ maxWidth: 440 }}>
            <button type="button" className="modal-close-btn" onClick={() => setCancelTarget(null)} aria-label="Close">
              <X size={18} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 14, background: 'var(--danger-bg)', color: 'var(--danger)', display: 'grid', placeItems: 'center' }}>
                <AlertTriangle size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: 19 }}>
                  {cancelTarget.kind === 'ride' ? 'Cancel this ride?' : 'Cancel booking?'}
                </h3>
                <span className="muted" style={{ fontSize: 13 }}>{cancelTarget.label}</span>
              </div>
            </div>
            <p className="muted" style={{ fontSize: 13.5, marginBottom: 20 }}>
              {cancelTarget.kind === 'ride'
                ? 'Cancelling this ride will also cancel all pending and accepted passenger requests.'
                : 'Your reserved seats will be released back to the ride.'}
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setCancelTarget(null)}>
                Keep It
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ background: 'var(--danger)' }}
                disabled={Boolean(actionBusy)}
                onClick={confirmCancel}
              >
                {actionBusy ? 'Cancelling…' : 'Confirm Cancel'}
              </button>
            </div>
          </section>
        </div>
      )}

      {editRide && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setEditRide(null)}>
          <section className="modal-panel" role="dialog" aria-modal="true">
            <button type="button" className="modal-close-btn" onClick={() => setEditRide(null)} aria-label="Close">
              <X size={18} />
            </button>
            <p className="eyebrow">Update Trip</p>
            <h2 style={{ margin: '0 0 18px', fontSize: 22 }}>Edit Ride Details</h2>
            <form onSubmit={handleSaveEdit} style={{ display: 'grid', gap: 13 }}>
              <div className="form-two-col">
                <div className="form-field">
                  <label>Pickup</label>
                  <input className="input-control" required value={editForm.pickup} onChange={(e) => setEditForm({ ...editForm, pickup: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Destination</label>
                  <input className="input-control" required value={editForm.destination} onChange={(e) => setEditForm({ ...editForm, destination: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Date</label>
                  <input className="input-control" type="date" required value={editForm.date} onChange={(e) => setEditForm({ ...editForm, date: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Time</label>
                  <input className="input-control" type="time" required value={editForm.time} onChange={(e) => setEditForm({ ...editForm, time: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Fare (₹)</label>
                  <input className="input-control" type="number" min="1" max="1000" required value={editForm.price} onChange={(e) => setEditForm({ ...editForm, price: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Car Model</label>
                  <input className="input-control" value={editForm.carModel} onChange={(e) => setEditForm({ ...editForm, carModel: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Car Colour</label>
                  <input className="input-control" value={editForm.carColor} onChange={(e) => setEditForm({ ...editForm, carColor: e.target.value })} />
                </div>
                <div className="form-field">
                  <label>Vehicle Number</label>
                  <input className="input-control" value={editForm.carNumber} onChange={(e) => setEditForm({ ...editForm, carNumber: e.target.value.toUpperCase() })} />
                </div>
              </div>
              <div className="form-field">
                <label>Notes</label>
                <textarea className="textarea-control" rows={2} value={editForm.notes} onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditRide(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={Boolean(actionBusy)}>
                  {actionBusy ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
