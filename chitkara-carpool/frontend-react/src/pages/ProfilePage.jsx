import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardList,
  Edit3,
  HelpCircle,
  PhoneCall,
  Settings as SettingsIcon,
  ShieldCheck,
  Trash2,
  Wallet,
  X
} from 'lucide-react';
import { apiRequest, getInitials, resolvePhotoUrl } from '../api';
import PageHeader from '../components/PageHeader';

export default function ProfilePage({ user, onUserUpdate }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(user || {});
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showContacts, setShowContacts] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const syncUser = (updated) => {
    setProfile(updated);
    try {
      const prev = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const merged = { ...prev, ...updated };
      localStorage.setItem('currentUser', JSON.stringify(merged));
      onUserUpdate?.(merged);
    } catch {
      onUserUpdate?.(updated);
    }
  };

  useEffect(() => {
    let cancelled = false;
    apiRequest('/users/me')
      .then((data) => {
        if (cancelled) return;
        const p = data.user || data;
        syncUser(p);
        setForm({
          name: p.name || '',
          phone: p.phone || '',
          department: p.department || '',
          year: p.year || '',
          gender: p.gender || '',
          address: p.address || '',
          studentId: p.studentId || ''
        });
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Unable to load profile.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (form.phone && !/^\d{10}$/.test(form.phone)) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    setSaving(true);
    try {
      const data = await apiRequest('/users/me', {
        method: 'PUT',
        body: JSON.stringify(form)
      });
      const updated = data.user || data;
      syncUser({ ...profile, ...updated, ...form });
      setEditing(false);
      setMessage('Profile updated successfully!');
    } catch (err) {
      setError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Photo size must be less than 2 MB.');
      return;
    }

    const formData = new FormData();
    formData.append('photo', file);
    setError('');
    setMessage('');

    try {
      const data = await apiRequest('/users/me/photo', {
        method: 'PUT',
        body: formData
      });
      const updated = data.user || data;
      syncUser({ ...profile, ...updated });
      setMessage('Profile photo updated!');
    } catch (err) {
      setError(err.message || 'Unable to upload photo.');
    }
    e.target.value = '';
  };

  const handleDeletePhoto = async () => {
    setError('');
    setMessage('');
    try {
      await apiRequest('/users/me/photo', { method: 'DELETE' });
      syncUser({ ...profile, photo: '', profilePhoto: '', photoUrl: '', avatar: '' });
      setMessage('Profile photo removed.');
    } catch (err) {
      setError(err.message || 'Unable to remove photo.');
    }
  };

  const photoUrl = resolvePhotoUrl(profile.photo || profile.profilePhoto || profile.photoUrl || profile.avatar);
  const initials = getInitials(profile.name || user?.name);

  if (loading) {
    return (
      <div className="surface-card">
        <div className="skeleton-line w-40" style={{ marginBottom: 16 }} />
        <div className="skeleton-line h-56" />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Student Account"
        title="My Profile"
        description="Manage your verified Chitkara student identity and contact details."
        action={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setForm({
                name: profile.name || '',
                phone: profile.phone || '',
                department: profile.department || '',
                year: profile.year || '',
                gender: profile.gender || '',
                address: profile.address || '',
                studentId: profile.studentId || ''
              });
              setEditing(true);
            }}
          >
            <Edit3 size={16} /> Edit Profile
          </button>
        }
      />

      {message && (
        <div className="alert-banner success" style={{ marginBottom: 18 }}>
          <CheckCircle2 size={17} /> <span>{message}</span>
        </div>
      )}
      {error && (
        <div className="alert-banner error" style={{ marginBottom: 18 }}>
          <span>{error}</span>
        </div>
      )}

      <div className="profile-banner-card">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div className="profile-avatar-lg">
            {photoUrl ? <img src={photoUrl} alt={profile.name || 'Profile'} /> : initials}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <label className="btn btn-soft" style={{ padding: '7px 12px', fontSize: 12, cursor: 'pointer' }}>
              <Camera size={14} /> Photo
              <input type="file" accept="image/*" onChange={handleUploadPhoto} hidden />
            </label>
            {photoUrl && (
              <button
                type="button"
                className="btn btn-danger-soft"
                style={{ padding: '7px 10px', fontSize: 12 }}
                onClick={handleDeletePhoto}
                title="Remove photo"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0, fontSize: 24 }}>{profile.name || 'Student'}</h2>
            <span className="status-pill upcoming">
              <ShieldCheck size={13} /> Chitkara Verified
            </span>
          </div>
          <p className="muted" style={{ marginTop: 6 }}>{profile.email || user?.email}</p>
          <p className="muted" style={{ fontSize: 12.5, marginTop: 4 }}>
            {[profile.department, profile.year, profile.studentId ? `ID: ${profile.studentId}` : ''].filter(Boolean).join(' • ') || 'Chitkara University Student'}
          </p>
        </div>
      </div>

      <div className="surface-card" style={{ marginBottom: 22 }}>
        <div style={{ marginBottom: 18 }}>
          <p className="eyebrow" style={{ marginBottom: 4 }}>Personal Details</p>
          <h3 style={{ margin: 0, fontSize: 19 }}>Student Information</h3>
        </div>

        <div className="profile-info-grid">
          {[
            ['Full Name', profile.name],
            ['Email Address', profile.email],
            ['Phone Number', profile.phone],
            ['Department', profile.department],
            ['Academic Year', profile.year],
            ['Gender', profile.gender],
            ['Student ID', profile.studentId],
            ['Address', profile.address]
          ].map(([label, value]) => (
            <div className="info-tile" key={label}>
              <span>{label}</span>
              <strong>{value || 'Not added yet'}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="surface-card">
        <div style={{ marginBottom: 18 }}>
          <p className="eyebrow" style={{ marginBottom: 4 }}>Quick Access</p>
          <h3 style={{ margin: 0, fontSize: 19 }}>Account & Safety Services</h3>
        </div>

        <div className="profile-info-grid">
          <button type="button" className="quick-dest-btn" onClick={() => navigate('/my-rides')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ClipboardList size={18} style={{ color: 'var(--primary-dark)' }} />
              <span>My Rides & Bookings</span>
            </span>
            <ArrowRight size={16} />
          </button>

          <button type="button" className="quick-dest-btn" onClick={() => navigate('/settings')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Wallet size={18} style={{ color: 'var(--primary-dark)' }} />
              <span>Payment Preferences</span>
            </span>
            <ArrowRight size={16} />
          </button>

          <button type="button" className="quick-dest-btn" onClick={() => setShowContacts((p) => !p)}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <PhoneCall size={18} style={{ color: 'var(--primary-dark)' }} />
              <span>Trusted Emergency Helplines</span>
            </span>
            <ArrowRight size={16} />
          </button>

          <button type="button" className="quick-dest-btn" onClick={() => setShowHelp((p) => !p)}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <HelpCircle size={18} style={{ color: 'var(--primary-dark)' }} />
              <span>Help & FAQs</span>
            </span>
            <ArrowRight size={16} />
          </button>

          <button type="button" className="quick-dest-btn" onClick={() => navigate('/settings')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <SettingsIcon size={18} style={{ color: 'var(--primary-dark)' }} />
              <span>App Settings</span>
            </span>
            <ArrowRight size={16} />
          </button>
        </div>

        {showContacts && (
          <div style={{ marginTop: 18, padding: 18, borderRadius: 16, background: 'var(--surface-subtle)', border: '1px solid var(--border)' }}>
            <h4 style={{ margin: '0 0 10px' }}>Emergency Helplines</h4>
            {[['National Emergency Helpline', '112'], ['Women Helpline', '181'], ['Women Distress', '1091']].map(([label, num]) => (
              <div key={num} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: 13.5 }}>{label}</span>
                <a href={`tel:${num}`} style={{ fontWeight: 700, color: 'var(--primary-dark)' }}>{num}</a>
              </div>
            ))}
          </div>
        )}

        {showHelp && (
          <div style={{ marginTop: 18, padding: 18, borderRadius: 16, background: 'var(--surface-subtle)', border: '1px solid var(--border)' }}>
            <h4 style={{ margin: '0 0 10px' }}>Frequently Asked Questions</h4>
            {[
              ['How can I find a ride?', 'Use the Dashboard search bar or Find a Ride page to filter by pickup, destination, and travel date.'],
              ['How can I post a ride?', 'Go to Post a Ride, enter your route, date, seats, fare, and vehicle details, then click Publish Ride.'],
              ['How do I manage passenger requests?', 'Open My Rides → Rides Posted and expand Requests on your trip to accept or reject passengers.']
            ].map(([q, a]) => (
              <details key={q} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: 13.5 }}>{q}</summary>
                <p className="muted" style={{ fontSize: 13, marginTop: 6 }}>{a}</p>
              </details>
            ))}
          </div>
        )}
      </div>

      {editing && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setEditing(false)}>
          <section className="modal-panel" role="dialog" aria-modal="true">
            <button type="button" className="modal-close-btn" onClick={() => setEditing(false)} aria-label="Close">
              <X size={18} />
            </button>
            <p className="eyebrow">Update Account</p>
            <h2 style={{ margin: '0 0 18px', fontSize: 22 }}>Edit Profile</h2>

            <form onSubmit={handleSaveProfile} style={{ display: 'grid', gap: 14 }}>
              <div className="form-field">
                <label>Full Name *</label>
                <input className="input-control" required value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Email Address</label>
                <input className="input-control" value={profile.email || ''} disabled style={{ opacity: 0.65 }} />
                <small className="hint">Manage email changes inside Settings → Account Settings.</small>
              </div>
              <div className="form-two-col">
                <div className="form-field">
                  <label>Phone Number</label>
                  <input className="input-control" maxLength={10} value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })} placeholder="10-digit number" />
                </div>
                <div className="form-field">
                  <label>Student ID</label>
                  <input className="input-control" value={form.studentId || ''} onChange={(e) => setForm({ ...form, studentId: e.target.value })} placeholder="e.g. 221099..." />
                </div>
                <div className="form-field">
                  <label>Department</label>
                  <input className="input-control" value={form.department || ''} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="e.g. CSE" />
                </div>
                <div className="form-field">
                  <label>Academic Year</label>
                  <input className="input-control" value={form.year || ''} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="e.g. 3rd Year" />
                </div>
              </div>
              <div className="form-field">
                <label>Gender</label>
                <select className="select-control" value={form.gender || ''} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                  <option value="">Select gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
              <div className="form-field">
                <label>Address</label>
                <textarea className="textarea-control" rows={2} value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
