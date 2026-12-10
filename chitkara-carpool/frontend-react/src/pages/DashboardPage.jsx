import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  CalendarDays,
  CarFront,
  Compass,
  MapPin,
  Navigation,
  PlusCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Wallet
} from 'lucide-react';
import { apiRequest, formatRideDate, formatRideTime } from '../api';
import RideCard, { RideCardSkeleton } from '../components/RideCard';

const POPULAR_LOCATIONS = [
  'Zirakpur',
  'Chandigarh Sector 17',
  'Mohali',
  'Panchkula',
  'VIP Road',
  'Patiala',
  'Ambala',
  'Chitkara University'
];

export default function DashboardPage({ user }) {
  const navigate = useNavigate();
  const [rides, setRides] = useState([]);
  const [myUpcoming, setMyUpcoming] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const [sortBy, setSortBy] = useState('time');

  const fetchDashboardData = useCallback(async (queryParams = null) => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams();
      if (queryParams?.pickup) qs.set('pickup', queryParams.pickup);
      if (queryParams?.destination) qs.set('destination', queryParams.destination);
      if (queryParams?.date) qs.set('date', queryParams.date);
      const rideUrl = qs.toString() ? `/rides?${qs.toString()}` : '/rides';

      const [ridesRes, bookingsRes, myRidesRes] = await Promise.allSettled([
        apiRequest(rideUrl),
        apiRequest('/bookings/mine'),
        apiRequest('/rides/mine')
      ]);

      if (ridesRes.status === 'fulfilled') {
        setRides(ridesRes.value.rides || []);
      } else {
        throw ridesRes.reason;
      }

      const mine = [
        ...(bookingsRes.status === 'fulfilled' ? bookingsRes.value.bookings || [] : []),
        ...(myRidesRes.status === 'fulfilled' ? myRidesRes.value.rides || [] : [])
      ];

      const today = new Date().toISOString().slice(0, 10);
      const nextTrip = mine
        .filter(
          (item) =>
            (item.status === 'upcoming' || item.status === 'pending') &&
            String(item.date || '') >= today
        )
        .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0];

      setMyUpcoming(nextTrip || null);
    } catch (err) {
      setError(err.message || 'Could not load rides from the server.');
      setRides([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchDashboardData({
      pickup: pickup.trim(),
      destination: destination.trim(),
      date
    });
  };

  const handleQuickRoute = (loc) => {
    setPickup(loc);
    setDestination('Chitkara University');
    fetchDashboardData({ pickup: loc, destination: 'Chitkara University', date });
  };

  const handleClearFilters = () => {
    setPickup('');
    setDestination('');
    setDate('');
    fetchDashboardData();
  };

  const swapLocations = () => {
    setPickup(destination);
    setDestination(pickup);
  };

  const sortedRides = useMemo(() => {
    const list = [...rides];
    if (sortBy === 'price-asc') {
      list.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    } else if (sortBy === 'seats') {
      list.sort((a, b) => Number(b.seatsLeft ?? b.seats ?? 0) - Number(a.seatsLeft ?? a.seats ?? 0));
    } else if (sortBy === 'recent') {
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    } else {
      list.sort((a, b) => `${a.date || ''}${a.time || ''}`.localeCompare(`${b.date || ''}${b.time || ''}`));
    }
    return list;
  }, [rides, sortBy]);

  const hasFilters = Boolean(pickup.trim() || destination.trim() || date);
  const firstName = (user?.name || 'Student').split(' ')[0];

  return (
    <>
      <section className="dash-hero">
        <div className="dash-hero-glow-a" aria-hidden="true" />
        <div className="dash-hero-glow-b" aria-hidden="true" />

        <div className="dash-hero-top">
          <div className="dash-hero-copy">
            <span className="dash-hero-badge">
              <Sparkles size={13} /> Chitkara University Carpool
            </span>
            <h1>Where would you like to go?</h1>
            <p>
              Find your perfect ride and make every journey better, {firstName}.
            </p>
          </div>

          <div className="dash-hero-cta">
            <Link to="/post" className="btn btn-hero-light">
              <PlusCircle size={17} /> Offer a Ride
            </Link>
          </div>
        </div>

        <form className="dash-search-card" onSubmit={handleSearch}>
          <div className="dash-search-grid">
            <div className="search-field-group">
              <label htmlFor="dash-pickup">Pickup Location</label>
              <div className="input-with-icon">
                <MapPin className="field-icon" />
                <input
                  id="dash-pickup"
                  list="campus-locations"
                  className="input-control"
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  placeholder="e.g. Zirakpur, Sector 17..."
                />
              </div>
            </div>

            <button
              type="button"
              className="swap-route-btn"
              onClick={swapLocations}
              title="Swap pickup and destination"
              aria-label="Swap pickup and destination"
            >
              <ArrowLeftRight size={16} />
            </button>

            <div className="search-field-group">
              <label htmlFor="dash-destination">Destination</label>
              <div className="input-with-icon">
                <Navigation className="field-icon" />
                <input
                  id="dash-destination"
                  list="campus-locations"
                  className="input-control"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Chitkara University"
                />
              </div>
            </div>

            <div className="search-field-group search-date-col">
              <label htmlFor="dash-date">Travel Date</label>
              <div className="input-with-icon">
                <CalendarDays className="field-icon" />
                <input
                  id="dash-date"
                  type="date"
                  className="input-control"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
            </div>

            <div className="search-submit-col" style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn-primary" style={{ height: 44 }}>
                <Search size={16} /> Search Rides
              </button>
              {hasFilters && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ height: 44 }}
                  onClick={handleClearFilters}
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          <datalist id="campus-locations">
            {POPULAR_LOCATIONS.map((loc) => (
              <option key={loc} value={loc} />
            ))}
          </datalist>

          <div className="quick-routes-row">
            <span className="quick-routes-label">Popular pickups to campus:</span>
            {['Zirakpur', 'Chandigarh', 'Mohali', 'Panchkula', 'VIP Road'].map((loc) => (
              <button
                key={loc}
                type="button"
                className={`chip-btn ${pickup.toLowerCase() === loc.toLowerCase() ? 'active' : ''}`}
                onClick={() => handleQuickRoute(loc)}
              >
                {loc}
              </button>
            ))}
          </div>
        </form>
      </section>

      <section className="kpi-grid" aria-label="Carpool summary">
        <div className="kpi-card">
          <div className="kpi-icon lavender">
            <CarFront size={22} />
          </div>
          <div className="kpi-meta">
            <span>Available Carpools</span>
            <strong>{loading ? '—' : sortedRides.length}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon blue">
            <ShieldCheck size={22} />
          </div>
          <div className="kpi-meta">
            <span>Campus Trust</span>
            <strong>Verified Students</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon mint">
            <Wallet size={22} />
          </div>
          <div className="kpi-meta">
            <span>Shared Commute</span>
            <strong>Save Every Trip</strong>
          </div>
        </div>
      </section>

      <section aria-label="Available carpools">
        <div className="section-bar">
          <div>
            <p className="eyebrow" style={{ marginBottom: 4 }}>AVAILABLE CARPOOLS</p>
            <h2>{hasFilters ? 'Matching rides' : 'Rides heading out soon'}</h2>
            <p>
              {loading
                ? 'Loading live rides from Chitkara Carpool…'
                : `${sortedRides.length} upcoming ${sortedRides.length === 1 ? 'ride' : 'rides'} available`}
            </p>
          </div>

          <div className="sort-controls">
            <label htmlFor="dashboard-sort">Sort by</label>
            <select
              id="dashboard-sort"
              className="select-control"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="time">Earliest Departure</option>
              <option value="price-asc">Lowest Price</option>
              <option value="price-desc">Highest Price</option>
              <option value="seats">Most Seats Available</option>
              <option value="recent">Recently Posted</option>
            </select>
            <Link to="/find" className="btn btn-soft">
              View All <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {loading ? (
          <RideCardSkeleton count={3} />
        ) : error ? (
          <div className="empty-state" role="alert" style={{ borderStyle: 'solid', borderColor: 'rgba(199,65,86,0.28)' }}>
            <div className="empty-icon-box" style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}>
              <CarFront size={26} />
            </div>
            <h3>Unable to load available rides</h3>
            <p>{error}</p>
            <button type="button" className="btn btn-primary" onClick={() => fetchDashboardData()}>
              <RefreshCw size={15} /> Try Again
            </button>
          </div>
        ) : sortedRides.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon-box">
              <Compass size={28} />
            </div>
            <h3>{hasFilters ? 'No rides match your filters' : 'No rides posted yet'}</h3>
            <p>
              {hasFilters
                ? 'Try clearing your location or date filters, or post your own ride for fellow students.'
                : 'Be the first to offer a seat and split your campus commute costs.'}
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              {hasFilters && (
                <button type="button" className="btn btn-secondary" onClick={handleClearFilters}>
                  Show All Rides
                </button>
              )}
              <Link to="/post" className="btn btn-primary">
                <PlusCircle size={16} /> Post a Ride
              </Link>
            </div>
          </div>
        ) : (
          <div className="ride-grid">
            {sortedRides.slice(0, 6).map((ride) => (
              <RideCard key={ride.id || ride._id} ride={ride} />
            ))}
          </div>
        )}
      </section>

      <section className="dashboard-lower-grid">
        <div className="surface-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <p className="eyebrow" style={{ marginBottom: 4 }}>YOUR SCHEDULE</p>
              <h3 style={{ margin: 0, fontSize: 18 }}>Next Upcoming Trip</h3>
            </div>
            <Link to="/my-rides" className="text-action-btn">
              View My Rides →
            </Link>
          </div>

          {myUpcoming ? (
            <div className="upcoming-mini-card">
              <div style={{ minWidth: 0 }}>
                <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>
                  {formatRideDate(myUpcoming.date)} • {formatRideTime(myUpcoming.time)}
                </span>
                <h4>
                  {myUpcoming.pickup} → {myUpcoming.destination}
                </h4>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {myUpcoming.type === 'offered' ? 'You are driving' : `Driver: ${myUpcoming.driverName || 'Chitkara Student'}`}
                </span>
              </div>
              <span className={`status-pill ${myUpcoming.status}`}>{myUpcoming.status}</span>
            </div>
          ) : (
            <div style={{ marginTop: 14, padding: 18, borderRadius: 14, background: 'var(--surface-subtle)', border: '1px dashed var(--border-strong)', textAlign: 'center' }}>
              <p className="muted" style={{ fontSize: 13, marginBottom: 12 }}>
                You have no upcoming booked or offered rides right now.
              </p>
              <button type="button" className="btn btn-soft" onClick={() => navigate('/find')}>
                Explore Rides
              </button>
            </div>
          )}
        </div>

        <div className="surface-card">
          <p className="eyebrow" style={{ marginBottom: 4 }}>QUICK SEARCH</p>
          <h3 style={{ margin: 0, fontSize: 18 }}>Popular Campus Corridors</h3>
          <div className="quick-dest-grid">
            {['Zirakpur', 'Chandigarh', 'Mohali', 'Patiala'].map((place) => (
              <button
                key={place}
                type="button"
                className="quick-dest-btn"
                onClick={() => navigate(`/find?pickup=${encodeURIComponent(place)}`)}
              >
                <span>{place}</span>
                <ArrowRight size={15} />
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
