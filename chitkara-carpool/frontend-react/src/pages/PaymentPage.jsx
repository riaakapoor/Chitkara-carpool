import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  QrCode,
  ShieldCheck,
  Wallet
} from 'lucide-react';
import { apiRequest } from '../api';
import PageHeader from '../components/PageHeader';
import RideCard from '../components/RideCard';

export default function PaymentPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const ride = location.state?.ride || null;
  const initialSeats = Number(location.state?.seats) || 1;

  const [seats, setSeats] = useState(initialSeats);
  const [method, setMethod] = useState('upi');
  const [savedMethods, setSavedMethods] = useState([]);
  const [showQr, setShowQr] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    apiRequest('/payments')
      .then((d) => setSavedMethods(d.payments || []))
      .catch(() => setSavedMethods([]));
  }, []);

  const seatsLeft = Number(ride?.seatsLeft ?? ride?.seats ?? ride?.availableSeats ?? 4);
  const maxSeats = Math.max(1, Math.min(seatsLeft, 4));
  const pricePerSeat = Number(ride?.price) || 0;
  const totalAmount = pricePerSeat * seats;

  async function handleCheckout() {
    if (!ride) return;
    setStatus({ type: '', text: '' });
    setBusy(true);

    try {
      const rideId = ride.id || ride._id || ride.rideId;
      const orderData = await apiRequest('/razorpay/order', {
        method: 'POST',
        body: JSON.stringify({ rideId, seats })
      });

      await new Promise((resolve, reject) => {
        if (window.Razorpay) return resolve();
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = resolve;
        script.onerror = () => reject(new Error('Could not load Razorpay checkout script.'));
        document.body.appendChild(script);
      });

      const options = {
        key: orderData.keyId,
        amount: orderData.order.amount,
        currency: 'INR',
        name: 'Chitkara Carpool',
        description: `${orderData.ride.pickup} to ${orderData.ride.destination}`,
        order_id: orderData.order.id,
        method: { upi: true, card: true, netbanking: true },
        config: {
          display: {
            blocks: {
              upi: { name: 'Pay using UPI', instruments: [{ method: 'upi' }] },
              cards: { name: 'Cards', instruments: [{ method: 'card' }] },
              banking: { name: 'Netbanking', instruments: [{ method: 'netbanking' }] }
            },
            sequence: ['block.upi', 'block.cards', 'block.banking'],
            preferences: { show_default_blocks: true }
          }
        },
        handler: async (response) => {
          try {
            await apiRequest('/razorpay/verify', {
              method: 'POST',
              body: JSON.stringify(response)
            });
            await apiRequest('/bookings', {
              method: 'POST',
              body: JSON.stringify({
                rideId,
                seats,
                paymentOrderId: orderData.order.id
              })
            });
            setStatus({
              type: 'success',
              text: 'Payment verified and booking request sent! The driver can now accept your request in My Rides.'
            });
          } catch (err) {
            setStatus({
              type: 'error',
              text: `Payment received, but booking needs attention: ${err.message}`
            });
          }
        },
        modal: {
          ondismiss: () => {
            setStatus({ type: 'soft', text: 'Payment window closed. No booking request was sent.' });
          }
        },
        theme: { color: '#7959A2' }
      };

      const rz = new window.Razorpay(options);
      rz.on('payment.failed', (resp) => {
        setStatus({
          type: 'error',
          text: resp.error?.description || 'Payment failed. Please try again.'
        });
      });
      rz.open();
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Unable to start checkout.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div style={{ marginBottom: 14 }}>
        <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>
      </div>

      <PageHeader
        eyebrow="Secure Checkout"
        title="Ride Payment"
        description="Review your trip summary, select seat count, and complete checkout."
      />

      <div className="checkout-grid">
        <div className="surface-card">
          <h2 style={{ margin: '0 0 16px', fontSize: 20 }}>Ride Summary</h2>

          {ride ? (
            <RideCard ride={ride} showActions={false} />
          ) : (
            <div className="empty-state" style={{ padding: '28px 18px' }}>
              <p>No ride selected yet. Choose a ride from Find a Ride to begin booking.</p>
              <Link to="/find" className="btn btn-primary">Browse Rides</Link>
            </div>
          )}

          {ride && (
            <div style={{ marginTop: 20, display: 'grid', gap: 14 }}>
              <div className="form-field">
                <label htmlFor="checkout-seats">Selected Seats</label>
                <select
                  id="checkout-seats"
                  className="select-control"
                  value={seats}
                  onChange={(e) => setSeats(Number(e.target.value))}
                >
                  {Array.from({ length: maxSeats }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Seat' : 'Seats'}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14, display: 'grid', gap: 8, fontSize: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--muted)' }}>
                  <span>Price per seat</span>
                  <span>₹{pricePerSeat}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--muted)' }}>
                  <span>Seats</span>
                  <span>× {seats}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid var(--border)', fontSize: 17 }}>
                  <strong>Total Amount</strong>
                  <strong style={{ fontSize: 22, fontFamily: 'var(--font-display)', color: 'var(--primary-dark)' }}>
                    ₹{totalAmount}
                  </strong>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="surface-card" style={{ display: 'grid', gap: 14 }}>
          <h2 style={{ margin: 0, fontSize: 20 }}>Payment Method</h2>

          <button
            type="button"
            className={`payment-method-option ${method === 'upi' ? 'chosen' : ''}`}
            onClick={() => setMethod('upi')}
          >
            <QrCode size={19} />
            <span style={{ fontWeight: 600 }}>UPI / QR Code</span>
            <span className="status-pill upcoming" style={{ marginLeft: 'auto', fontSize: 11 }}>Recommended</span>
          </button>

          <button
            type="button"
            className={`payment-method-option ${method === 'card' ? 'chosen' : ''}`}
            onClick={() => setMethod('card')}
          >
            <CreditCard size={19} />
            <span style={{ fontWeight: 600 }}>Credit / Debit Card</span>
          </button>

          <button
            type="button"
            className={`payment-method-option ${method === 'netbanking' ? 'chosen' : ''}`}
            onClick={() => setMethod('netbanking')}
          >
            <Wallet size={19} />
            <span style={{ fontWeight: 600 }}>Netbanking</span>
          </button>

          {method === 'upi' && (
            <div>
              <button
                type="button"
                className="btn btn-soft btn-wide"
                onClick={() => setShowQr((p) => !p)}
              >
                <QrCode size={16} /> {showQr ? 'Hide Quick QR' : 'Show Quick Scan QR'}
              </button>
              {showQr && (
                <div style={{ marginTop: 12, padding: 16, borderRadius: 14, background: 'var(--surface-subtle)', border: '1px solid var(--border)', textAlign: 'center' }}>
                  <div style={{ display: 'inline-block', padding: 8, background: '#fff', borderRadius: 10 }}>
                    <QRCodeSVG value={`upi://pay?am=${totalAmount}&cu=INR&tn=ChitkaraCarpool`} size={140} level="M" />
                  </div>
                  <p className="muted" style={{ fontSize: 12, marginTop: 8 }}>
                    Demo QR preview — click Continue to Payment below to run Razorpay checkout.
                  </p>
                </div>
              )}
            </div>
          )}

          {savedMethods.length > 0 && (
            <div style={{ padding: 12, borderRadius: 13, background: 'var(--surface-subtle)', border: '1px solid var(--border)' }}>
              <span style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--muted)', marginBottom: 6 }}>
                YOUR SAVED METHODS
              </span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {savedMethods.map((m) => (
                  <span key={m.id || m._id} className="spec-pill">
                    {m.type === 'upi' ? m.upi : `•••• ${m.last4}`}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="alert-banner info" style={{ fontSize: 12.5 }}>
            <ShieldCheck size={18} style={{ flexShrink: 0 }} />
            <span>Payments are processed securely via Razorpay order creation & server-side signature verification.</span>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-wide btn-lg"
            onClick={handleCheckout}
            disabled={!ride || busy}
          >
            {busy ? 'Opening Checkout…' : `Pay ₹${totalAmount} & Book`} <ArrowRight size={17} />
          </button>

          {status.text && (
            <div className={`alert-banner ${status.type || 'soft'}`}>
              {status.type === 'success' && <CheckCircle2 size={18} style={{ flexShrink: 0 }} />}
              <div>
                <span>{status.text}</span>
                {status.type === 'success' && (
                  <div style={{ marginTop: 8 }}>
                    <Link to="/my-rides" className="btn btn-soft" style={{ padding: '7px 12px', fontSize: 12 }}>
                      View in My Rides <ArrowRight size={14} />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
