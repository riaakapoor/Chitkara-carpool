import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CarFront,
  CheckCircle2,
  Clock,
  FileText,
  Hash,
  IndianRupee,
  MapPin,
  Navigation,
  Palette,
  ShieldCheck,
  Sparkles,
  Users,
  X
} from 'lucide-react';
import { apiRequest, formatRideDate, formatRideTime, todayDateString } from '../api';
import RideCard from '../components/RideCard';

const LOCATION_SUGGESTIONS = [
  'Zirakpur',
  'Chandigarh Sector 17',
  'Mohali',
  'Panchkula',
  'VIP Road',
  'Patiala',
  'Ambala',
  'Rajpura',
  'Chitkara University'
];

const VEHICLE_NUMBER_RE = /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{3,4}$/;

export default function PostRidePage({ user }) {
  const navigate = useNavigate();
  const minDate = todayDateString();

  const [form, setForm] = useState({
    pickup: '',
    destination: 'Chitkara University',
    date: minDate,
    time: '08:30',
    seats: '3',
    price: '',
    carModel: '',
    carColor: '',
    carNumber: '',
    notes: ''
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [busy, setBusy] = useState(false);
  const [publishedRide, setPublishedRide] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextValue = name === 'carNumber' ? value.toUpperCase().replace(/\s+/g, '') : value;
    setForm((prev) => ({ ...prev, [name]: nextValue }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const validate = () => {
    const errs = {};
    const pickup = form.pickup.trim();
    const destination = form.destination.trim();
    const seats = Number(form.seats);
    const price = Number(form.price);
    const carNumber = form.carNumber.trim().toUpperCase();

    if (pickup.length < 2) errs.pickup = 'Please enter a valid pickup location.';
    if (destination.length < 2) errs.destination = 'Please enter a destination.';
    if (pickup && destination && pickup.toLowerCase() === destination.toLowerCase()) {
      errs.destination = 'Destination must be different from pickup location.';
    }
    if (!form.date) {
      errs.date = 'Please select a travel date.';
    } else if (form.date < minDate) {
      errs.date = 'Travel date cannot be in the past.';
    }
    if (!form.time) errs.time = 'Please select a departure time.';
    if (!Number.isInteger(seats) || seats < 1 || seats > 8) {
      errs.seats = 'Available seats must be between 1 and 8.';
    }
    if (!form.price || !Number.isFinite(price) || price < 1 || price > 1000) {
      errs.price = 'Price per seat must be between ₹1 and ₹1000.';
    }
    if (form.carModel.trim().length < 2) {
      errs.carModel = 'Please enter your car model (e.g. Swift Dzire).';
    }
    if (form.carColor.trim().length < 2) {
      errs.carColor = 'Please enter your car colour.';
    }
    if (!carNumber) {
      errs.carNumber = 'Please enter your vehicle registration number.';
    } else if (!VEHICLE_NUMBER_RE.test(carNumber)) {
      errs.carNumber = 'Use a valid format such as PB65AB1234 or CH01XY5678.';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');

    if (!validate()) {
      setSubmitError('Please review the highlighted fields before publishing.');
      return;
    }

    setBusy(true);
    try {
      const payload = {
        pickup: form.pickup.trim(),
        destination: form.destination.trim(),
        date: form.date,
        time: form.time,
        seats: Number(form.seats),
        price: Number(form.price),
        carModel: form.carModel.trim(),
        carColor: form.carColor.trim(),
        carNumber: form.carNumber.trim().toUpperCase(),
        notes: form.notes.trim()
      };

      const data = await apiRequest('/rides', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      setPublishedRide(data.ride || payload);
    } catch (err) {
      setSubmitError(err.message || 'Unable to publish your ride. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const previewRide = useMemo(
    () => ({
      driverName: user?.name || 'You',
      driverPhoto: user?.photo || user?.profilePhoto || '',
      pickup: form.pickup || 'Pickup location',
      destination: form.destination || 'Chitkara University',
      date: form.date || minDate,
      time: form.time || '08:30',
      seatsLeft: Number(form.seats) || 1,
      price: form.price || '—',
      carModel: form.carModel || 'Car Model',
      carColor: form.carColor || 'Colour',
      carNumber: form.carNumber || 'PB65XX0000'
    }),
    [form, minDate, user]
  );

  const goToDashboard = () => {
    setPublishedRide(null);
    navigate('/dashboard');
  };

  return (
    <>
      <section className="post-hero">
        <div className="post-hero-copy">
          <span className="eyebrow">Share Your Journey</span>
          <h1>
            Offer a <span className="gradient-word">Ride.</span>
          </h1>
          <p className="muted" style={{ fontSize: 15.5, maxWidth: 480 }}>
            Have an empty seat? Share your journey with fellow Chitkara students.
          </p>
        </div>

        <div className="post-hero-art" aria-hidden="true">
          <svg width="230" height="132" viewBox="0 0 230 132" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="10" y="96" width="210" height="8" rx="4" fill="#9878BD" fillOpacity="0.22" />
            <circle cx="176" cy="30" r="22" fill="#9878BD" fillOpacity="0.16" />
            <circle cx="176" cy="30" r="11" fill="#7959A2" fillOpacity="0.25" />
            <path
              d="M42 78C42 66 50 48 70 46H136C153 46 164 60 171 66L191 70C199 72 204 78 204 86V94C204 97.3137 201.314 100 198 100H48C44.6863 100 42 97.3137 42 94V78Z"
              fill="#7959A2"
            />
            <path
              d="M72 52H132C142 52 150 58 156 66H62C64 58 67 52 72 52Z"
              fill="#EDF6FF"
            />
            <rect x="99" y="52" width="6" height="14" fill="#7959A2" />
            <circle cx="76" cy="100" r="15" fill="#352449" />
            <circle cx="76" cy="100" r="7" fill="#F7F5FC" />
            <circle cx="172" cy="100" r="15" fill="#352449" />
            <circle cx="172" cy="100" r="7" fill="#F7F5FC" />
          </svg>
        </div>
      </section>

      <div className="post-ride-layout">
        <form className="post-form-card" onSubmit={handleSubmit} noValidate>
          <div className="form-section">
            <div className="form-section-title">
              <span className="section-step-badge">01</span>
              <div>
                <h2>Journey Details</h2>
                <span>Where and when are you departing?</span>
              </div>
            </div>

            <div className="form-two-col">
              <div className="form-field">
                <label htmlFor="post-pickup">Pickup Location *</label>
                <div className="input-with-icon">
                  <MapPin className="field-icon" />
                  <input
                    id="post-pickup"
                    name="pickup"
                    list="post-location-list"
                    className={`input-control ${fieldErrors.pickup ? 'is-invalid' : ''}`}
                    value={form.pickup}
                    onChange={handleChange}
                    placeholder="e.g. Chandigarh Sector 17"
                    required
                  />
                </div>
                {fieldErrors.pickup && <span className="field-error-text">{fieldErrors.pickup}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="post-destination">Destination *</label>
                <div className="input-with-icon">
                  <Navigation className="field-icon" />
                  <input
                    id="post-destination"
                    name="destination"
                    list="post-location-list"
                    className={`input-control ${fieldErrors.destination ? 'is-invalid' : ''}`}
                    value={form.destination}
                    onChange={handleChange}
                    placeholder="e.g. Chitkara University"
                    required
                  />
                </div>
                {fieldErrors.destination && <span className="field-error-text">{fieldErrors.destination}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="post-date">Travel Date *</label>
                <div className="input-with-icon">
                  <CalendarDays className="field-icon" />
                  <input
                    id="post-date"
                    name="date"
                    type="date"
                    min={minDate}
                    className={`input-control ${fieldErrors.date ? 'is-invalid' : ''}`}
                    value={form.date}
                    onChange={handleChange}
                    required
                  />
                </div>
                {fieldErrors.date && <span className="field-error-text">{fieldErrors.date}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="post-time">Departure Time *</label>
                <div className="input-with-icon">
                  <Clock className="field-icon" />
                  <input
                    id="post-time"
                    name="time"
                    type="time"
                    className={`input-control ${fieldErrors.time ? 'is-invalid' : ''}`}
                    value={form.time}
                    onChange={handleChange}
                    required
                  />
                </div>
                {fieldErrors.time && <span className="field-error-text">{fieldErrors.time}</span>}
              </div>
            </div>

            <datalist id="post-location-list">
              {LOCATION_SUGGESTIONS.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>

          <div className="form-section">
            <div className="form-section-title">
              <span className="section-step-badge">02</span>
              <div>
                <h2>Ride & Pricing</h2>
                <span>Specify available seats, fare, and vehicle details</span>
              </div>
            </div>

            <div className="form-two-col">
              <div className="form-field">
                <label htmlFor="post-seats">Available Seats *</label>
                <div className="input-with-icon">
                  <Users className="field-icon" />
                  <select
                    id="post-seats"
                    name="seats"
                    className={`select-control ${fieldErrors.seats ? 'is-invalid' : ''}`}
                    value={form.seats}
                    onChange={handleChange}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Seat' : 'Seats'}
                      </option>
                    ))}
                  </select>
                </div>
                {fieldErrors.seats && <span className="field-error-text">{fieldErrors.seats}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="post-price">Price Per Seat (₹) *</label>
                <div className="input-with-icon">
                  <IndianRupee className="field-icon" />
                  <input
                    id="post-price"
                    name="price"
                    type="number"
                    min="1"
                    max="1000"
                    className={`input-control ${fieldErrors.price ? 'is-invalid' : ''}`}
                    value={form.price}
                    onChange={handleChange}
                    placeholder="e.g. 60"
                    required
                  />
                </div>
                {fieldErrors.price && <span className="field-error-text">{fieldErrors.price}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="post-car-model">Car Model *</label>
                <div className="input-with-icon">
                  <CarFront className="field-icon" />
                  <input
                    id="post-car-model"
                    name="carModel"
                    className={`input-control ${fieldErrors.carModel ? 'is-invalid' : ''}`}
                    value={form.carModel}
                    onChange={handleChange}
                    placeholder="e.g. Swift Dzire / Hyundai i20"
                    maxLength={60}
                    required
                  />
                </div>
                {fieldErrors.carModel && <span className="field-error-text">{fieldErrors.carModel}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="post-car-color">Car Colour *</label>
                <div className="input-with-icon">
                  <Palette className="field-icon" />
                  <input
                    id="post-car-color"
                    name="carColor"
                    className={`input-control ${fieldErrors.carColor ? 'is-invalid' : ''}`}
                    value={form.carColor}
                    onChange={handleChange}
                    placeholder="e.g. White / Silver"
                    maxLength={30}
                    required
                  />
                </div>
                {fieldErrors.carColor && <span className="field-error-text">{fieldErrors.carColor}</span>}
              </div>

              <div className="form-field full">
                <label htmlFor="post-car-number">Vehicle Number *</label>
                <div className="input-with-icon">
                  <Hash className="field-icon" />
                  <input
                    id="post-car-number"
                    name="carNumber"
                    className={`input-control ${fieldErrors.carNumber ? 'is-invalid' : ''}`}
                    value={form.carNumber}
                    onChange={handleChange}
                    placeholder="e.g. PB65AB1234"
                    maxLength={12}
                    required
                  />
                </div>
                <small className="hint">Shown to verified riders so they can identify your vehicle easily.</small>
                {fieldErrors.carNumber && <span className="field-error-text">{fieldErrors.carNumber}</span>}
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">
              <span className="section-step-badge">03</span>
              <div>
                <h2>Additional Information</h2>
                <span>Share pickup landmarks or commute preferences</span>
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="post-notes">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <FileText size={14} /> Additional Notes (Optional)
                </span>
              </label>
              <textarea
                id="post-notes"
                name="notes"
                rows={3}
                maxLength={300}
                className="textarea-control"
                value={form.notes}
                onChange={handleChange}
                placeholder="e.g. Leaving sharply from Sector 17 Metro parking. Space for 1 backpack per seat."
              />
              <small className="hint">{form.notes.length}/300 characters</small>
            </div>
          </div>

          {submitError && (
            <div className="alert-banner error" role="alert" style={{ marginBottom: 18 }}>
              <span>{submitError}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-wide btn-lg" disabled={busy}>
            {busy ? 'Publishing your ride…' : 'Publish Ride'} <ArrowRight size={18} />
          </button>
        </form>

        <aside className="ride-preview-sticky">
          <div className="preview-card">
            <p className="eyebrow" style={{ marginBottom: 4 }}>LIVE PREVIEW</p>
            <h3 style={{ margin: '0 0 14px', fontSize: 17 }}>How students will see your ride</h3>
            <RideCard ride={previewRide} showActions={false} />
          </div>

          <div className="preview-tips-card">
            <h4>
              <Sparkles size={16} /> Tips for faster bookings
            </h4>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6 }}>
              <li>Mention an exact pickup landmark in Additional Notes.</li>
              <li>Fair per-seat pricing encourages repeat campus carpools.</li>
              <li>You can accept or decline passenger requests in My Rides.</li>
            </ul>
          </div>
        </aside>
      </div>

      {publishedRide && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) goToDashboard();
          }}
        >
          <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="post-success-title" style={{ textAlign: 'center' }}>
            <button type="button" className="modal-close-btn" onClick={goToDashboard} aria-label="Close modal">
              <X size={18} />
            </button>

            <div className="success-orbit">
              <div className="success-badge-icon">
                <CheckCircle2 size={36} strokeWidth={2} />
              </div>
            </div>

            <p className="eyebrow">Ride Published</p>
            <h2 id="post-success-title" style={{ margin: '0 0 8px', fontSize: 26 }}>
              Your ride is live!
            </h2>
            <p className="muted" style={{ fontSize: 13.5, maxWidth: 380, margin: '0 auto 18px' }}>
              Fellow Chitkara University students can now discover and book seats on your trip.
            </p>

            <div className="route-timeline" style={{ textAlign: 'left' }}>
              <div className="route-track" aria-hidden="true">
                <span className="route-dot-start" />
                <span className="route-line" />
                <span className="route-dot-end" />
              </div>
              <div className="route-stops">
                <div className="route-stop">
                  <small>Pickup</small>
                  <strong>{publishedRide.pickup}</strong>
                </div>
                <div className="route-stop">
                  <small>Destination</small>
                  <strong>{publishedRide.destination}</strong>
                </div>
              </div>
            </div>

            <div className="success-summary-grid">
              <div className="success-summary-cell">
                <span>Travel Date</span>
                <strong>{formatRideDate(publishedRide.date)}</strong>
              </div>
              <div className="success-summary-cell">
                <span>Departure</span>
                <strong>{formatRideTime(publishedRide.time)}</strong>
              </div>
              <div className="success-summary-cell">
                <span>Available Seats</span>
                <strong>{publishedRide.seatsLeft ?? publishedRide.seats}</strong>
              </div>
              <div className="success-summary-cell">
                <span>Fare Per Seat</span>
                <strong>₹{publishedRide.price}</strong>
              </div>
            </div>

            <button type="button" className="btn btn-primary btn-wide btn-lg" onClick={goToDashboard}>
              Thank You <ArrowRight size={17} />
            </button>

            <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, margin: '14px 0 0', fontSize: 12, color: 'var(--muted)' }}>
              <ShieldCheck size={14} style={{ color: 'var(--success)' }} /> Saved to Chitkara Carpool
            </p>
          </section>
        </div>
      )}
    </>
  );
}
