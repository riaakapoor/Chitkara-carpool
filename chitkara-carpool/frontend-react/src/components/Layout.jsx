import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CarFront,
  ChevronDown,
  ClipboardList,
  Home,
  LogOut,
  Menu,
  Moon,
  PlusCircle,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
  Sun,
  User,
  X
} from 'lucide-react';
import { apiRequest, getInitials, resolvePhotoUrl } from '../api';
import SafetyModal from './SafetyModal';
import NotificationsModal from './NotificationsModal';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Home', icon: Home },
  { to: '/find', label: 'Find a Ride', icon: Search },
  { to: '/post', label: 'Post a Ride', icon: PlusCircle },
  { to: '/my-rides', label: 'My Rides', icon: ClipboardList },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: SettingsIcon }
];

export default function Layout({ user, dark, toggleTheme, children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifError, setNotifError] = useState('');

  const profileMenuRef = useRef(null);

  const userName = user?.name || user?.fullName || 'Student';
  const firstName = userName.split(' ')[0];
  const avatarSrc = resolvePhotoUrl(user?.photo || user?.profilePhoto || user?.photoUrl || user?.avatar);

  const openLogoutPage = () => {
    setMobileOpen(false);
    setProfileMenuOpen(false);
    navigate('/logout', { state: { from: location.pathname + location.search } });
  };

  useEffect(() => {
    setProfileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setProfileMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [profileMenuOpen]);

  const loadNotifications = useCallback(async (silent = true) => {
    if (!silent) setNotifLoading(true);
    try {
      const data = await apiRequest('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(Number(data.unreadCount || 0));
      setNotifError('');
    } catch (err) {
      if (!silent) setNotifError(err.message || 'Could not load notifications.');
    } finally {
      if (!silent) setNotifLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications(true);
    const id = setInterval(() => {
      if (!document.hidden) loadNotifications(true);
    }, 20000);
    return () => clearInterval(id);
  }, [loadNotifications]);

  const handleOpenNotifications = () => {
    setNotifOpen(true);
    loadNotifications(false);
  };

  const handleMarkRead = async (id) => {
    try {
      await apiRequest(`/notifications/${id}/read`, { method: 'PATCH' });
      setNotifications((prev) => prev.map((n) => ((n._id || n.id) === id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      setNotifError(err.message);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiRequest('/notifications/read-all', { method: 'PATCH' });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      setNotifError(err.message);
    }
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Main navigation">
        <Link to="/dashboard" className="brand" onClick={() => setMobileOpen(false)}>
          <span className="brand-mark">
            <CarFront size={21} />
          </span>
          <span className="brand-text">
            <strong>Chitkara</strong>
            <span>Carpool</span>
          </span>
        </Link>

        <div className="side-section-label">Navigation</div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active =
              location.pathname === to ||
              (to === '/find' && location.pathname.startsWith('/ride/'));
            return (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={`sidebar-link ${active ? 'active' : ''}`}
              >
                <Icon />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="side-bottom">
          <div className="safety-card">
            <div className="safety-card-head">
              <div className="safety-icon">
                <ShieldCheck size={17} />
              </div>
              <h4>Travel Safe</h4>
            </div>
            <p>Verified @chitkara.edu.in student community. Check vehicle details before riding.</p>
            <button
              type="button"
              className="safety-know-btn"
              onClick={() => setSafetyOpen(true)}
            >
              <span>Safety Guidelines</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="user-mini-card">
            <button
              type="button"
              className="avatar-circle"
              onClick={() => {
                setMobileOpen(false);
                navigate('/profile');
              }}
              title="View Profile"
              style={{ border: '2px solid var(--surface)', padding: 0 }}
            >
              {avatarSrc ? <img src={avatarSrc} alt={userName} /> : getInitials(userName)}
            </button>
            <div className="user-mini-meta">
              <strong>{userName}</strong>
              <small>{user?.email || 'Chitkara Student'}</small>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={openLogoutPage}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="sidebar-scrim"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
            <div className="topbar-welcome">
              <span>Welcome back</span>
              <strong>{firstName}, ready for your next campus ride?</strong>
            </div>
          </div>

          <div className="topbar-right">
            <span className="campus-pill">
              <i /> Verified Campus
            </span>

            <button
              type="button"
              className="icon-btn"
              onClick={handleOpenNotifications}
              aria-label="Open notifications"
              title="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="badge-count">{unreadCount > 99 ? '99+' : unreadCount}</span>
              )}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={dark ? 'Light mode' : 'Dark mode'}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <div className="profile-menu-wrap" ref={profileMenuRef}>
              <button
                type="button"
                className="profile-pill-btn"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                title="Account menu"
              >
                <span className="avatar-circle sm">
                  {avatarSrc ? <img src={avatarSrc} alt={userName} /> : getInitials(userName)}
                </span>
                <span className="profile-pill-name">{firstName}</span>
                <ChevronDown
                  size={15}
                  style={{
                    color: 'var(--muted)',
                    transition: 'transform 0.18s ease',
                    transform: profileMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)'
                  }}
                />
              </button>

              {profileMenuOpen && (
                <div className="profile-menu-dropdown" role="menu" aria-label="Profile menu">
                  <div className="profile-menu-header">
                    <strong>{userName}</strong>
                    <small>{user?.email || 'Chitkara Student'}</small>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    className="profile-menu-item"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate('/profile');
                    }}
                  >
                    <User size={16} />
                    <span>My Profile</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    className="profile-menu-item"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate('/settings');
                    }}
                  >
                    <SettingsIcon size={16} />
                    <span>Settings</span>
                  </button>

                  <div className="profile-menu-divider" />

                  <button
                    type="button"
                    role="menuitem"
                    className="profile-menu-item danger"
                    onClick={openLogoutPage}
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="page-container page-enter" key={location.pathname}>
          {children}
        </div>
      </main>

      <SafetyModal open={safetyOpen} onClose={() => setSafetyOpen(false)} />
      <NotificationsModal
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifications={notifications}
        loading={notifLoading}
        error={notifError}
        onMarkRead={handleMarkRead}
        onMarkAllRead={handleMarkAllRead}
      />
    </div>
  );
}
