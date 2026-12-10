import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  Compass,
  MapPin,
  Navigation,
  PlusCircle,
  RefreshCw,
  Search
} from 'lucide-react';
import { apiRequest } from '../api';
import PageHeader from '../components/PageHeader';
import RideCard, { RideCardSkeleton } from '../components/RideCard';

export default function FindRidePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [pickup, setPickup] = useState(() => searchParams.get('pickup') || '');
  const [destination, setDestination] = useState(() => searchParams.get('destination') || '');
  const [date, setDate] = useState(() => searchParams.get('date') || '');
  const [keyword, setKeyword] = useState('');
  const [minSeats, setMinSeats] = useState(1);
  const [sortBy, setSortBy] = useState('time');

  const fetchRides = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/rides');
      setRides(data.rides || []);
    } catch (err) {
      setError(err.message || 'Unable to load available rides.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRides();
  }, [fetchRides]);

  const filteredRides = useMemo(() => {
    const p = pickup.trim().toLowerCase();
    const d = destination.trim().toLowerCase();
    const k = keyword.trim().toLowerCase();

    return rides
      .filter((r) => {
        const rPickup = String(r.pickup || r.pickupLocation || '').toLowerCase();
        const rDest = String(r.destination || r.destinationLocation || '').toLowerCase();
        const rDate = String(r.date || r.rideDate || '');
        const rSeats = Number(r.seatsLeft ?? r.seats ?? r.availableSeats ?? 0);

        if (p && !rPickup.includes(p)) return false;
        if (d && !rDest.includes(d)) return false;
        if (date && rDate !== date) return false;
        if (rSeats < minSeats) return false;
        if (k) {
          const hay = `${rPickup} ${rDest} ${r.driverName || ''} ${r.carModel || ''} ${r.notes || ''}`.toLowerCase();
          if (!hay.includes(k)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return Number(a.price || 0) - Number(b.price || 0);
        if (sortBy === 'price-desc') return Number(b.price || 0) - Number(a.price || 0);
        if (sortBy === 'seats') return Number(b.seatsLeft ?? b.seats ?? 0) - Number(a.seatsLeft ?? a.seats ?? 0);
        return `${a.date || ''}${a.time || ''}`.localeCompare(`${b.date || ''}${b.time || ''}`);
      });
  }, [rides, pickup, destination, date, keyword, minSeats, sortBy]);

  const clearAll = () => {
    setPickup('');
    setDestination('');
    setDate('');
    setKeyword('');
    setMinSeats(1);
    setSearchParams({});
  };

  const hasFilters = Boolean(pickup || destination || date || keyword || minSeats > 1);

  return (
    <>
      <PageHeader
        eyebrow="Discover Routes"
        title="Find a Ride"
        description="Browse live student carpools heading to and from Chitkara University."
        action={
          <Link to="/post" className="btn btn-primary">
            <PlusCircle size={17} /> Post a Ride
          </Link>
        }
      />

      <div className="surface-card" style={{ marginBottom: 24 }}>
        <div className="form-two-col" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))' }}>
          <div className="form-field">
            <label htmlFor="find-pickup">Pickup</label>
            <div className="input-with-icon">
              <MapPin className="field-icon" />
              <input
                id="find-pickup"
                className="input-control"
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                placeholder="Any pickup point"
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="find-dest">Destination</label>
            <div className="input-with-icon">
              <Navigation className="field-icon" />
              <input
                id="find-dest"
                className="input-control"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Any destination"
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="find-date">Travel Date</label>
            <div className="input-with-icon">
              <CalendarDays className="field-icon" />
              <input
                id="find-date"
                type="date"
                className="input-control"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="find-keyword">Driver / Car / Keyword</label>
            <div className="input-with-icon">
              <Search className="field-icon" />
              <input
                id="find-keyword"
                className="input-control"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search name, model…"
              />
            </div>
          </div>
        </div>

        <div className="quick-routes-row" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="quick-routes-label">Minimum seats:</span>
            {[1, 2, 3].map((count) => (
              <button
                key={count}
                type="button"
                className={`chip-btn ${minSeats === count ? 'active' : ''}`}
                onClick={() => setMinSeats(count)}
              >
                {count}+ {count === 1 ? 'seat' : 'seats'}
              </button>
            ))}
            {hasFilters && (
              <button type="button" className="text-action-btn" style={{ marginLeft: 8 }} onClick={clearAll}>
                Clear filters
              </button>
            )}
          </div>

          <div className="sort-controls">
            <label htmlFor="find-sort">Sort by</label>
            <select
              id="find-sort"
              className="select-control"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="time">Earliest Departure</option>
              <option value="price-asc">Lowest Price</option>
              <option value="price-desc">Highest Price</option>
              <option value="seats">Most Seats</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <RideCardSkeleton count={6} />
      ) : error ? (
        <div className="empty-state" role="alert">
          <h3>Could not fetch rides</h3>
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={fetchRides}>
            <RefreshCw size={15} /> Retry
          </button>
        </div>
      ) : filteredRides.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon-box">
            <Compass size={28} />
          </div>
          <h3>No matching rides found</h3>
          <p>Try adjusting your search filters or offer a ride on this route yourself.</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            {hasFilters && (
              <button type="button" className="btn btn-secondary" onClick={clearAll}>
                Reset Filters
              </button>
            )}
            <Link to="/post" className="btn btn-primary">
              <PlusCircle size={16} /> Post a Ride
            </Link>
          </div>
        </div>
      ) : (
        <div className="ride-grid">
          {filteredRides.map((ride) => (
            <RideCard key={ride.id || ride._id} ride={ride} />
          ))}
        </div>
      )}
    </>
  );
}
