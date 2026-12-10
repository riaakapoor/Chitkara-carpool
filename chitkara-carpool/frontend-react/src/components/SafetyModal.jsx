import React, { useEffect } from 'react';
import {
  AlertTriangle,
  CarFront,
  Clock,
  MapPin,
  ShieldCheck,
  UserCheck,
  X
} from 'lucide-react';

const SAFETY_ITEMS = [
  {
    icon: UserCheck,
    title: 'Travel with verified students',
    text: 'Every account is registered with an official @chitkara.edu.in university email address.'
  },
  {
    icon: CarFront,
    title: 'Confirm vehicle details',
    text: 'Check the car model, colour, and registration number before stepping into the vehicle.'
  },
  {
    icon: MapPin,
    title: 'Meet at safe pickup points',
    text: 'Choose well-lit, recognizable campus or city landmarks agreed upon with your co-travellers.'
  },
  {
    icon: Clock,
    title: 'Be punctual & communicate',
    text: 'Arrive a few minutes early so everyone’s schedule stays smooth and predictable.'
  },
  {
    icon: AlertTriangle,
    title: 'Report unsafe behaviour',
    text: 'If anything feels uncomfortable, cancel the ride or contact campus support immediately.'
  }
];

export default function SafetyModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="safety-modal-title">
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close safety guidelines">
          <X size={18} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div className="success-orbit" style={{ width: 76, height: 76 }}>
            <div className="success-badge-icon" style={{ width: 54, height: 54 }}>
              <ShieldCheck size={28} />
            </div>
          </div>
          <p className="eyebrow">CHITKARA CARPOOL SAFETY</p>
          <h2 id="safety-modal-title" style={{ margin: '0 0 6px', fontSize: 24 }}>
            Travel Safe Together
          </h2>
          <p className="muted" style={{ fontSize: 13 }}>
            Follow these community guidelines for a secure and comfortable commute.
          </p>
        </div>

        <div style={{ display: 'grid', gap: 10, marginBottom: 22 }}>
          {SAFETY_ITEMS.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              style={{
                display: 'flex',
                gap: 12,
                padding: 13,
                borderRadius: 14,
                background: 'var(--surface-subtle)',
                border: '1px solid var(--border)'
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: 'var(--surface)',
                  color: 'var(--primary-dark)',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0
                }}
              >
                <Icon size={18} />
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: 13.5, marginBottom: 2 }}>{title}</strong>
                <span style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.5 }}>{text}</span>
              </div>
            </div>
          ))}
        </div>

        <button type="button" className="btn btn-primary btn-wide" onClick={onClose}>
          Got it, travel safe
        </button>
      </section>
    </div>
  );
}
