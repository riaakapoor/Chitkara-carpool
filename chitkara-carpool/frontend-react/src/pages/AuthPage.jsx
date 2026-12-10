import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CarFront,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  User
} from 'lucide-react';
import { apiRequest } from '../api';

const CHITKARA_EMAIL_RE = /^[a-zA-Z0-9._%+-]+@chitkara\.edu\.in$/;
const LOGIN_CAR_BG =
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQF5Bjr13uvkrhUOklSNhobY6EAeF1cD6XHPRK-V9fMeg&s=10';

export default function AuthPage({ signup = false, onLogin, dark, toggleTheme }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [mode, setMode] = useState(() => {
    if (location.search.includes('forgot=1')) return 'forgot';
    return signup ? 'signup' : 'login';
  });

  useEffect(() => {
    if (location.search.includes('forgot=1')) {
      setMode('forgot');
    } else if (location.pathname === '/signup') {
      setMode('signup');
    } else if (location.pathname === '/login' || location.pathname === '/') {
      setMode((prev) => (prev === 'forgot' || prev === 'reset' ? prev : signup ? 'signup' : 'login'));
    }
  }, [location.pathname, location.search, signup]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState(() => localStorage.getItem('rememberedEmail') || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem('rememberedEmail')));
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setMessage('');
    if (nextMode === 'login' && location.pathname === '/signup') {
      navigate('/', { replace: true });
    } else if (nextMode === 'signup' && location.pathname !== '/signup') {
      navigate('/signup', { replace: true });
    }
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (mode === 'signup' && cleanName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!CHITKARA_EMAIL_RE.test(cleanEmail)) {
      setError('Please enter a valid @chitkara.edu.in university email.');
      return;
    }
    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    setBusy(true);
    try {
      const endpoint = mode === 'signup' ? '/auth/signup' : '/auth/login';
      const payload = mode === 'signup'
        ? { name: cleanName, email: cleanEmail, password }
        : { email: cleanEmail, password };

      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (mode === 'login') {
        if (rememberMe) {
          localStorage.setItem('rememberedEmail', cleanEmail);
        } else {
          localStorage.removeItem('rememberedEmail');
        }
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('currentUser', JSON.stringify(data.user));
      onLogin(data.user);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to continue. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleRequestReset(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    const cleanEmail = email.trim().toLowerCase();

    if (!CHITKARA_EMAIL_RE.test(cleanEmail)) {
      setError('Please enter a valid @chitkara.edu.in email address.');
      return;
    }

    setBusy(true);
    try {
      const data = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail })
      });
      setMessage(
        data.devResetCode
          ? `Reset code: ${data.devResetCode} (valid for 15 minutes).`
          : data.message || 'Password reset OTP has been sent to your email.'
      );
      setMode('reset');
    } catch (err) {
      setError(err.message || 'Could not send reset code.');
    } finally {
      setBusy(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    const cleanEmail = email.trim().toLowerCase();
    if (resetCode.length < 6) {
      setError('Please enter the 6-digit verification code.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must contain at least 6 characters.');
      return;
    }

    setBusy(true);
    try {
      const data = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email: cleanEmail, code: resetCode, newPassword })
      });
      setMessage(data.message || 'Password reset successfully. Please sign in.');
      setPassword('');
      setNewPassword('');
      setResetCode('');
      setMode('login');
    } catch (err) {
      setError(err.message || 'Could not reset password.');
    } finally {
      setBusy(false);
    }
  }

  const isSignup = mode === 'signup';
  const isForgot = mode === 'forgot';
  const isReset = mode === 'reset';

  return (
    <main
      className={`auth-page auth-${mode}`}
      style={{ backgroundImage: `url("${LOGIN_CAR_BG}")` }}
    >
      <div className="auth-bg-overlay" aria-hidden="true" />

      <div className="auth-top-bar">
        <div className="auth-brand">
          <span className="auth-brand-icon">
            <CarFront size={20} />
          </span>
          <span className="auth-brand-wordmark">
            <strong>chitkara</strong>
            <span>carpool</span>
          </span>
        </div>

        <button
          type="button"
          className="auth-theme-btn"
          onClick={toggleTheme}
          aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={dark ? 'Light mode' : 'Dark mode'}
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>

      <section className="auth-glass-card">
        <p className="auth-eyebrow">
          {isSignup
            ? 'JOIN THE COMMUNITY'
            : isForgot
              ? 'ACCOUNT RECOVERY'
              : isReset
                ? 'SECURE YOUR ACCOUNT'
                : 'WELCOME BACK'}
        </p>
        <h1>
          {isSignup
            ? 'Create your account'
            : isForgot
              ? 'Forgot password?'
              : isReset
                ? 'Reset your password'
                : 'Login to your account'}
        </h1>
        <p className="auth-subtitle">
          {isSignup
            ? 'Register with your official Chitkara University email.'
            : isForgot
              ? 'Enter your Chitkara email and we’ll send a 6-digit OTP.'
              : isReset
                ? 'Enter the reset code and choose a new password.'
                : 'Sign in with your Chitkara University account.'}
        </p>

        {error && (
          <div className="auth-alert auth-alert-error" role="alert">
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="auth-alert auth-alert-success" role="status">
            <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{message}</span>
          </div>
        )}

        {isForgot && (
          <form className="auth-glass-form" onSubmit={handleRequestReset}>
            <div className="auth-field">
              <label htmlFor="forgot-email">College Email</label>
              <div className="auth-glass-input">
                <Mail size={17} />
                <input
                  id="forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@chitkara.edu.in"
                  autoComplete="email"
                />
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={busy}>
              <span>{busy ? 'Sending code…' : 'Send reset code'}</span>
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              className="auth-back-btn"
              onClick={() => switchMode('login')}
            >
              <ArrowLeft size={15} /> Back to sign in
            </button>
          </form>
        )}

        {isReset && (
          <form className="auth-glass-form" onSubmit={handleResetPassword}>
            <div className="auth-field">
              <label htmlFor="reset-code">Reset Code</label>
              <div className="auth-glass-input">
                <Mail size={17} />
                <input
                  id="reset-code"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="6-digit code"
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="reset-new-pw">New Password</label>
              <div className="auth-glass-input auth-password-input">
                <LockKeyhole size={17} />
                <input
                  id="reset-new-pw"
                  type={showNewPassword ? 'text' : 'password'}
                  minLength={6}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowNewPassword((p) => !p)}
                  aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                >
                  {showNewPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit-btn" disabled={busy}>
              <span>{busy ? 'Updating…' : 'Reset password'}</span>
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              className="auth-back-btn"
              onClick={() => switchMode('login')}
            >
              <ArrowLeft size={15} /> Back to sign in
            </button>
          </form>
        )}

        {(mode === 'login' || isSignup) && (
          <form className="auth-glass-form" onSubmit={handleSubmit}>
            {isSignup && (
              <div className="auth-field">
                <label htmlFor="auth-name">Full Name</label>
                <div className="auth-glass-input">
                  <User size={17} />
                  <input
                    id="auth-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    autoComplete="name"
                  />
                </div>
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="auth-email">Email Address</label>
              <div className="auth-glass-input">
                <Mail size={17} />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@chitkara.edu.in"
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="auth-password">Password</label>
              <div className="auth-glass-input auth-password-input">
                <LockKeyhole size={17} />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {!isSignup && (
              <div className="auth-options-row">
                <label className="auth-remember">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => switchMode('forgot')}
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button type="submit" className="auth-submit-btn" disabled={busy}>
              <span>{busy ? 'Please wait…' : isSignup ? 'Create account' : 'Login'}</span>
              <ArrowRight size={17} />
            </button>
          </form>
        )}

        {(mode === 'login' || isSignup) && (
          <p className="auth-switch-text">
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              type="button"
              className="auth-link-btn"
              onClick={() => {
                setPassword('');
                switchMode(isSignup ? 'login' : 'signup');
              }}
            >
              {isSignup ? 'Login' : 'Create an account'}
            </button>
          </p>
        )}

        <div className="auth-security-box">
          <ShieldCheck size={20} />
          <div>
            <strong>Chitkara University Students</strong>
            <span>This platform is exclusively for Chitkara University students.</span>
          </div>
        </div>

        <p className="auth-tagline">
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
