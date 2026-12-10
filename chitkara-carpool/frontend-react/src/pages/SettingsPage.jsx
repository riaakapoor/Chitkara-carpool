import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Moon,
  QrCode,
  ShieldCheck,
  Sun,
  Trash2,
  UserCog,
  Wallet
} from 'lucide-react';
import { apiRequest } from '../api';
import PageHeader from '../components/PageHeader';

const TABS = [
  { id: 'account', icon: UserCog, title: 'Account Settings', subtitle: 'Password & email security' },
  { id: 'appearance', icon: Moon, title: 'Appearance', subtitle: 'Light & dark theme' },
  { id: 'notifications', icon: Bell, title: 'Notifications', subtitle: 'Ride & booking alerts' },
  { id: 'payments', icon: Wallet, title: 'Payments & Wallets', subtitle: 'Saved UPI & cards' },
  { id: 'privacy', icon: ShieldCheck, title: 'Privacy', subtitle: 'Visibility & account safety' }
];

export default function SettingsPage({ user, onUserUpdate, dark, toggleTheme }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('account');

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');

  // Email change state
  const [newEmail, setNewEmail] = useState('');
  const [emailPw, setEmailPw] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [emailStep, setEmailStep] = useState('request');
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailMsg, setEmailMsg] = useState('');
  const [emailErr, setEmailErr] = useState('');

  // Payments state
  const [method, setMethod] = useState('upi');
  const [upi, setUpi] = useState('');
  const [cardName, setCardName] = useState('');
  const [last4, setLast4] = useState('');
  const [expiry, setExpiry] = useState('');
  const [showQr, setShowQr] = useState(false);
  const [payments, setPayments] = useState([]);
  const [payBusy, setPayBusy] = useState(false);
  const [payMsg, setPayMsg] = useState('');
  const [payErr, setPayErr] = useState('');

  // Preferences persisted locally
  const [notifications, setNotifications] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('carpoolNotifications')) || {
        rideRequests: true,
        bookingUpdates: true,
        rideReminders: true,
        promotional: false
      };
    } catch {
      return { rideRequests: true, bookingUpdates: true, rideReminders: true, promotional: false };
    }
  });

  const [privacy, setPrivacy] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('carpoolPrivacy')) || {
        showProfile: true,
        showPhone: false
      };
    } catch {
      return { showProfile: true, showPhone: false };
    }
  });

  useEffect(() => {
    localStorage.setItem('carpoolNotifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('carpoolPrivacy', JSON.stringify(privacy));
  }, [privacy]);

  const loadPayments = async () => {
    try {
      const data = await apiRequest('/payments');
      setPayments(data.payments || []);
    } catch {
      setPayments([]);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');

    if (newPassword.length < 6) {
      setPwErr('New password must contain at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwErr('New password and confirmation do not match.');
      return;
    }
    if (currentPassword === newPassword) {
      setPwErr('New password must differ from your current password.');
      return;
    }

    setPwBusy(true);
    try {
      const data = await apiRequest('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword })
      });
      setPwMsg(data.message || 'Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPwErr(err.message || 'Could not change password.');
    } finally {
      setPwBusy(false);
    }
  };

  const handleRequestEmailChange = async (e) => {
    e.preventDefault();
    setEmailMsg('');
    setEmailErr('');
    setEmailBusy(true);
    try {
      const data = await apiRequest('/auth/change-email/request', {
        method: 'POST',
        body: JSON.stringify({ newEmail: newEmail.trim().toLowerCase(), currentPassword: emailPw })
      });
      setEmailMsg(data.message || 'Verification code sent to your new email.');
      setEmailStep('verify');
    } catch (err) {
      setEmailErr(err.message || 'Could not request email change.');
    } finally {
      setEmailBusy(false);
    }
  };

  const handleVerifyEmailChange = async (e) => {
    e.preventDefault();
    setEmailMsg('');
    setEmailErr('');
    setEmailBusy(true);
    try {
      const data = await apiRequest('/auth/change-email/verify', {
        method: 'POST',
        body: JSON.stringify({ code: emailOtp.trim() })
      });
      if (data.user) {
        localStorage.setItem('currentUser', JSON.stringify(data.user));
        onUserUpdate?.(data.user);
      }
      setEmailMsg(data.message || 'Email updated successfully.');
      setEmailStep('request');
      setNewEmail('');
      setEmailPw('');
      setEmailOtp('');
    } catch (err) {
      setEmailErr(err.message || 'Verification failed.');
    } finally {
      setEmailBusy(false);
    }
  };

  const handleSavePayment = async (e) => {
    e.preventDefault();
    setPayMsg('');
    setPayErr('');

    if (method === 'upi' && !/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(upi.trim())) {
      setPayErr('Please enter a valid UPI ID (e.g. student@okaxis).');
      return;
    }
    if (method === 'card' && (!/^\d{4}$/.test(last4) || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry))) {
      setPayErr('Please enter valid last 4 digits and MM/YY expiry.');
      return;
    }

    setPayBusy(true);
    try {
      await apiRequest('/payments', {
        method: 'POST',
        body: JSON.stringify(
          method === 'upi'
            ? { type: 'upi', upi: upi.trim() }
            : { type: 'card', name: cardName.trim(), last4, expiry }
        )
      });
      setPayMsg('Payment method saved!');
      setUpi('');
      setCardName('');
      setLast4('');
      setExpiry('');
      await loadPayments();
    } catch (err) {
      setPayErr(err.message || 'Could not save payment method.');
    } finally {
      setPayBusy(false);
    }
  };

  const handleDeletePayment = async (id) => {
    try {
      await apiRequest(`/payments/${id}`, { method: 'DELETE' });
      await loadPayments();
    } catch (err) {
      setPayErr(err.message || 'Could not remove payment method.');
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        description="Customize your account security, appearance, notifications, payments, and privacy."
      />

      <div className="settings-layout-grid">
        <aside className="settings-nav-card" aria-label="Settings sections">
          {TABS.map(({ id, icon: Icon, title, subtitle }) => (
            <button
              key={id}
              type="button"
              className={`settings-tab-btn ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <span className="settings-tab-icon">
                <Icon size={18} />
              </span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <strong style={{ display: 'block', fontSize: 13.5 }}>{title}</strong>
                <small style={{ display: 'block', fontSize: 11, color: 'var(--muted)' }}>{subtitle}</small>
              </span>
            </button>
          ))}
        </aside>

        <div className="surface-card">
          {activeTab === 'account' && (
            <div style={{ display: 'grid', gap: 26 }}>
              <div>
                <p className="eyebrow" style={{ marginBottom: 4 }}>Account Security</p>
                <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>Account Settings</h2>
                <p className="muted" style={{ fontSize: 13.5 }}>
                  Signed in as <strong>{user?.email}</strong>. Update your password or campus email below.
                </p>
              </div>

              <form onSubmit={handleChangePassword} style={{ display: 'grid', gap: 14, maxWidth: 460 }}>
                <h3 style={{ margin: 0, fontSize: 16 }}>Change Password</h3>

                <div className="form-field">
                  <label>Current Password</label>
                  <div className="input-with-icon">
                    <LockKeyhole className="field-icon" />
                    <input
                      className="input-control"
                      style={{ paddingRight: 42 }}
                      type={showCurrentPw ? 'text' : 'password'}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      placeholder="Enter current password"
                    />
                    <button type="button" className="password-toggle-btn" onClick={() => setShowCurrentPw((p) => !p)}>
                      {showCurrentPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="form-field">
                  <label>New Password</label>
                  <div className="input-with-icon">
                    <LockKeyhole className="field-icon" />
                    <input
                      className="input-control"
                      style={{ paddingRight: 42 }}
                      type={showNewPw ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      minLength={6}
                      required
                      placeholder="At least 6 characters"
                    />
                    <button type="button" className="password-toggle-btn" onClick={() => setShowNewPw((p) => !p)}>
                      {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="form-field">
                  <label>Confirm New Password</label>
                  <input
                    className="input-control"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    minLength={6}
                    required
                    placeholder="Re-enter new password"
                  />
                </div>

                {pwErr && <div className="alert-banner error">{pwErr}</div>}
                {pwMsg && <div className="alert-banner success">{pwMsg}</div>}

                <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }} disabled={pwBusy}>
                  {pwBusy ? 'Updating…' : 'Update Password'} <ArrowRight size={16} />
                </button>
              </form>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 22, maxWidth: 460 }}>
                <h3 style={{ margin: '0 0 8px', fontSize: 16 }}>Change Chitkara Email</h3>
                <p className="muted" style={{ fontSize: 13, marginBottom: 14 }}>
                  Requires password verification and a 6-digit OTP sent to the new @chitkara.edu.in address.
                </p>

                {emailStep === 'request' ? (
                  <form onSubmit={handleRequestEmailChange} style={{ display: 'grid', gap: 12 }}>
                    <div className="form-field">
                      <label>New @chitkara.edu.in Email</label>
                      <div className="input-with-icon">
                        <Mail className="field-icon" />
                        <input
                          className="input-control"
                          type="email"
                          required
                          value={newEmail}
                          onChange={(e) => setNewEmail(e.target.value)}
                          placeholder="newname@chitkara.edu.in"
                        />
                      </div>
                    </div>
                    <div className="form-field">
                      <label>Current Password</label>
                      <input
                        className="input-control"
                        type="password"
                        required
                        value={emailPw}
                        onChange={(e) => setEmailPw(e.target.value)}
                        placeholder="Confirm your password"
                      />
                    </div>
                    {emailErr && <div className="alert-banner error">{emailErr}</div>}
                    {emailMsg && <div className="alert-banner success">{emailMsg}</div>}
                    <button type="submit" className="btn btn-secondary" style={{ width: 'fit-content' }} disabled={emailBusy}>
                      {emailBusy ? 'Sending OTP…' : 'Send Verification Code'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyEmailChange} style={{ display: 'grid', gap: 12 }}>
                    <div className="form-field">
                      <label>6-Digit Verification Code</label>
                      <input
                        className="input-control"
                        maxLength={6}
                        required
                        value={emailOtp}
                        onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="Enter 6-digit OTP"
                      />
                    </div>
                    {emailErr && <div className="alert-banner error">{emailErr}</div>}
                    {emailMsg && <div className="alert-banner success">{emailMsg}</div>}
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button type="button" className="btn btn-secondary" onClick={() => setEmailStep('request')}>
                        Back
                      </button>
                      <button type="submit" className="btn btn-primary" disabled={emailBusy}>
                        {emailBusy ? 'Verifying…' : 'Verify & Update Email'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div>
              <p className="eyebrow" style={{ marginBottom: 4 }}>Theme</p>
              <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>Appearance</h2>
              <p className="muted" style={{ fontSize: 13.5 }}>
                Choose your preferred interface theme. Your selection is saved across every page.
              </p>

              <div className="theme-cards-grid">
                <button
                  type="button"
                  className={`theme-option-card ${!dark ? 'selected' : ''}`}
                  onClick={() => dark && toggleTheme()}
                >
                  <div style={{ height: 96, borderRadius: 12, background: '#f7f5fc', border: '1px solid #e9e3f2', padding: 12, display: 'grid', gap: 8, marginBottom: 12 }}>
                    <span style={{ height: 12, width: '60%', borderRadius: 6, background: '#9878bd' }} />
                    <span style={{ height: 12, width: '85%', borderRadius: 6, background: '#ddd4ec' }} />
                    <span style={{ height: 12, width: '45%', borderRadius: 6, background: '#edf6ff' }} />
                  </div>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 15 }}>
                    <Sun size={16} /> Light Mode
                  </strong>
                  <span className="muted" style={{ fontSize: 12 }}>Soft lavender, warm ivory, crisp contrast</span>
                </button>

                <button
                  type="button"
                  className={`theme-option-card ${dark ? 'selected' : ''}`}
                  onClick={() => !dark && toggleTheme()}
                >
                  <div style={{ height: 96, borderRadius: 12, background: '#171422', border: '1px solid #2e2840', padding: 12, display: 'grid', gap: 8, marginBottom: 12 }}>
                    <span style={{ height: 12, width: '60%', borderRadius: 6, background: '#ab8cd1' }} />
                    <span style={{ height: 12, width: '85%', borderRadius: 6, background: '#2d2642' }} />
                    <span style={{ height: 12, width: '45%', borderRadius: 6, background: '#1c2838' }} />
                  </div>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 15 }}>
                    <Moon size={16} /> Dark Mode
                  </strong>
                  <span className="muted" style={{ fontSize: 12 }}>Deep plum surfaces, easy on the eyes</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div>
              <p className="eyebrow" style={{ marginBottom: 4 }}>Alerts</p>
              <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>Notification Preferences</h2>
              <p className="muted" style={{ fontSize: 13.5, marginBottom: 18 }}>
                Choose which carpool notifications you want to highlight.
              </p>

              {[
                ['rideRequests', 'Ride requests', 'Notify when a student requests a seat on your ride.'],
                ['bookingUpdates', 'Booking updates', 'Notify when a driver accepts or declines your request.'],
                ['rideReminders', 'Ride reminders', 'Timely reminders before your scheduled departure.'],
                ['promotional', 'Campus announcements', 'Occasional carpool updates and campus notices.']
              ].map(([key, title, desc]) => (
                <div className="preference-row" key={key}>
                  <div>
                    <strong style={{ display: 'block', fontSize: 14 }}>{title}</strong>
                    <span className="muted" style={{ fontSize: 12.5 }}>{desc}</span>
                  </div>
                  <button
                    type="button"
                    aria-pressed={Boolean(notifications[key])}
                    className={`toggle-switch ${notifications[key] ? 'on' : ''}`}
                    onClick={() => setNotifications((p) => ({ ...p, [key]: !p[key] }))}
                  >
                    <span />
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'payments' && (
            <div style={{ display: 'grid', gap: 22 }}>
              <div>
                <p className="eyebrow" style={{ marginBottom: 4 }}>Checkout</p>
                <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>Payments & Wallets</h2>
                <p className="muted" style={{ fontSize: 13.5 }}>
                  Manage your saved UPI IDs and cards for quick ride bookings.
                </p>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn ${method === 'upi' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => { setMethod('upi'); setPayErr(''); setPayMsg(''); }}
                >
                  <QrCode size={16} /> UPI ID
                </button>
                <button
                  type="button"
                  className={`btn ${method === 'card' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => { setMethod('card'); setPayErr(''); setPayMsg(''); }}
                >
                  <CreditCard size={16} /> Debit / Credit Card
                </button>
              </div>

              <form onSubmit={handleSavePayment} style={{ display: 'grid', gap: 14, maxWidth: 440 }}>
                {method === 'upi' ? (
                  <>
                    <div className="form-field">
                      <label>UPI ID</label>
                      <input
                        className="input-control"
                        required
                        value={upi}
                        onChange={(e) => setUpi(e.target.value)}
                        placeholder="yourname@okaxis"
                      />
                    </div>
                    <button
                      type="button"
                      className="btn btn-soft"
                      onClick={() => setShowQr((p) => !p)}
                    >
                      <QrCode size={16} /> {showQr ? 'Hide Demo QR' : 'Preview UPI QR'}
                    </button>
                    {showQr && (
                      <div style={{ padding: 20, borderRadius: 16, border: '1px solid var(--border)', background: 'var(--surface-subtle)', textAlign: 'center' }}>
                        <div style={{ display: 'inline-block', padding: 10, background: '#fff', borderRadius: 12 }}>
                          <QRCodeSVG value="CHITKARA-CARPOOL-DEMO-PAYMENT" size={156} level="H" />
                        </div>
                        <p className="muted" style={{ fontSize: 12, marginTop: 10 }}>Demo UPI QR preview</p>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="form-field">
                      <label>Name on Card</label>
                      <input className="input-control" required value={cardName} onChange={(e) => setCardName(e.target.value)} placeholder="Cardholder name" />
                    </div>
                    <div className="form-two-col">
                      <div className="form-field">
                        <label>Last 4 Digits</label>
                        <input
                          className="input-control"
                          required
                          maxLength={4}
                          inputMode="numeric"
                          value={last4}
                          onChange={(e) => setLast4(e.target.value.replace(/\D/g, ''))}
                          placeholder="1234"
                        />
                      </div>
                      <div className="form-field">
                        <label>Expiry (MM/YY)</label>
                        <input
                          className="input-control"
                          required
                          maxLength={5}
                          value={expiry}
                          onChange={(e) => {
                            let v = e.target.value.replace(/\D/g, '').slice(0, 4);
                            if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2)}`;
                            setExpiry(v);
                          }}
                          placeholder="08/28"
                        />
                      </div>
                    </div>
                  </>
                )}

                {payErr && <div className="alert-banner error">{payErr}</div>}
                {payMsg && <div className="alert-banner success">{payMsg}</div>}

                <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }} disabled={payBusy}>
                  {payBusy ? 'Saving…' : 'Save Payment Method'} <ArrowRight size={16} />
                </button>
              </form>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 20 }}>
                <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>Saved Methods ({payments.length})</h3>
                {payments.length === 0 ? (
                  <p className="muted" style={{ fontSize: 13 }}>No saved payment methods yet.</p>
                ) : (
                  <div style={{ display: 'grid', gap: 10 }}>
                    {payments.map((item) => {
                      const pid = item.id || item._id;
                      return (
                        <div key={pid} className="booking-request-row">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div className="settings-tab-icon">
                              {item.type === 'upi' ? <QrCode size={18} /> : <CreditCard size={18} />}
                            </div>
                            <div>
                              <strong style={{ display: 'block', fontSize: 14 }}>
                                {item.type === 'upi' ? item.upi : `Card ending ${item.last4}`}
                              </strong>
                              <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                                {item.type === 'upi' ? 'UPI ID' : `${item.name || 'Card'} • Exp ${item.expiry}`}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-danger-soft"
                            style={{ padding: '7px 11px', fontSize: 12 }}
                            onClick={() => handleDeletePayment(pid)}
                          >
                            <Trash2 size={14} /> Remove
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div style={{ display: 'grid', gap: 18 }}>
              <div>
                <p className="eyebrow" style={{ marginBottom: 4 }}>Safety & Visibility</p>
                <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>Privacy</h2>
                <p className="muted" style={{ fontSize: 13.5 }}>
                  Control what fellow students can see on your Chitkara Carpool profile.
                </p>
              </div>

              <div className="preference-row">
                <div>
                  <strong style={{ display: 'block', fontSize: 14 }}>Show profile to campus commuters</strong>
                  <span className="muted" style={{ fontSize: 12.5 }}>Allow verified students to view your name and department on rides.</span>
                </div>
                <button
                  type="button"
                  aria-pressed={privacy.showProfile}
                  className={`toggle-switch ${privacy.showProfile ? 'on' : ''}`}
                  onClick={() => setPrivacy((p) => ({ ...p, showProfile: !p.showProfile }))}
                >
                  <span />
                </button>
              </div>

              <div className="preference-row">
                <div>
                  <strong style={{ display: 'block', fontSize: 14 }}>Share phone number on confirmed rides</strong>
                  <span className="muted" style={{ fontSize: 12.5 }}>Let co-travellers coordinate pickup points easily.</span>
                </div>
                <button
                  type="button"
                  aria-pressed={privacy.showPhone}
                  className={`toggle-switch ${privacy.showPhone ? 'on' : ''}`}
                  onClick={() => setPrivacy((p) => ({ ...p, showPhone: !p.showPhone }))}
                >
                  <span />
                </button>
              </div>

              <div className="alert-banner soft">
                <CheckCircle2 size={18} style={{ color: 'var(--success)', flexShrink: 0 }} />
                <span>
                  Need to reset a forgotten password?{' '}
                  <button type="button" className="text-action-btn" onClick={() => navigate('/?forgot=1')}>
                    Open Account Recovery
                  </button>
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
