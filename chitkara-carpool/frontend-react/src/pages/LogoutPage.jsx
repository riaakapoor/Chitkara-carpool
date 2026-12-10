import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, CarFront, LogOut, ShieldCheck } from 'lucide-react';

// Exact background image from the original Chitkara Carpool style.css,
// with the project's local /legacy/carpool.png asset as fallback.
const ORIGINAL_CAR_BG =
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQF5Bjr13uvkrhUOklSNhobY6EAeF1cD6XHPRK-V9fMeg&s=10';

export default function LogoutPage({ user, onConfirmLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [exiting, setExiting] = useState(false);

  const returnTo =
    location.state?.from && location.state.from !== '/logout'
      ? location.state.from
      : '/dashboard';

  const handleCancel = () => {
    navigate(returnTo, { replace: true });
  };

  const handleConfirm = () => {
    setExiting(true);
    onConfirmLogout();
    navigate('/', { replace: true });
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [returnTo]);

  return (
    <main
      className="logout-glass-page"
      style={{
        backgroundImage: `url("${ORIGINAL_CAR_BG}"), url("/legacy/carpool.png")`
      }}
    >
      <div className="logout-bg-scrim" aria-hidden="true" />

      <div className="logout-top-brand">
        <span className="logout-brand-mark">
          <CarFront size={20} />
        </span>
        <span className="logout-brand-wordmark">
          <strong>chitkara</strong>
          <span>carpool</span>
        </span>
      </div>

      <section
        className="logout-glass-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-heading"
        aria-describedby="logout-description"
      >
        <div className="logout-card-header-row">
          <div className="logout-header-copy">
            <p className="logout-eyebrow">ACCOUNT SESSION</p>
            <h1 id="logout-heading">Leaving So Soon?</h1>
            <p id="logout-description" className="logout-desc">
              Are you sure you want to log out of Chitkara Carpool?
            </p>
          </div>
          <div className="logout-icon-badge" aria-hidden="true">
            <LogOut size={21} strokeWidth={2} />
          </div>
        </div>

        <div className="logout-actions">
          <button
            type="button"
            className="logout-btn-primary"
            onClick={handleConfirm}
            disabled={exiting}
          >
            <span>{exiting ? 'Logging out…' : 'Yes, Logout'}</span>
            <ArrowRight size={17} />
          </button>

          <button
            type="button"
            className="logout-btn-cancel"
            onClick={handleCancel}
            disabled={exiting}
          >
            <span>Cancel</span>
          </button>
        </div>

        <div className="logout-security-box">
          <ShieldCheck size={20} />
          <div>
            <strong>Chitkara University Students</strong>
            <span>
              {user?.email
                ? `Signed in as ${user.email}. Your rides and bookings remain safely saved.`
                : 'This platform is exclusively for Chitkara University students.'}
            </span>
          </div>
        </div>

        <p className="logout-footnote">
          <span>Safe rides</span>
          <i>•</i>
          <span>Trusted students</span>
          <i>•</i>
          <span>Better journeys</span>
        </p>
      </section>
    </main>
  );
}
