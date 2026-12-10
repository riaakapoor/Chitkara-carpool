import React, { useEffect } from 'react';
import { Bell, CarFront, Check, CheckCircle2, X, XCircle } from 'lucide-react';

function typeIcon(type) {
  switch (type) {
    case 'accepted':
      return <CheckCircle2 size={18} />;
    case 'rejected':
    case 'cancelled':
      return <XCircle size={18} />;
    case 'ride_posted':
      return <CarFront size={18} />;
    default:
      return <Bell size={18} />;
  }
}

function formatNotifTime(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function NotificationsModal({
  open,
  onClose,
  notifications,
  loading,
  error,
  onMarkRead,
  onMarkAllRead
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const hasUnread = notifications.some((n) => !n.isRead);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="notif-modal-title">
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close notifications">
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: 42, marginBottom: 14 }}>
          <div>
            <p className="eyebrow" style={{ marginBottom: 4 }}>ACTIVITY</p>
            <h2 id="notif-modal-title" style={{ margin: 0, fontSize: 22 }}>Notifications</h2>
          </div>
          {hasUnread && (
            <button type="button" className="btn btn-soft" style={{ padding: '7px 12px', fontSize: 12 }} onClick={onMarkAllRead}>
              <Check size={14} /> Mark all read
            </button>
          )}
        </div>

        {error && <div className="alert-banner error" style={{ marginBottom: 12 }}>{error}</div>}

        {loading ? (
          <div style={{ display: 'grid', gap: 10 }}>
            <div className="skeleton-line h-56" />
            <div className="skeleton-line h-56" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="empty-state" style={{ padding: '32px 18px' }}>
            <div className="empty-icon-box">
              <Bell size={26} />
            </div>
            <h3>You’re all caught up</h3>
            <p style={{ marginBottom: 0 }}>New ride postings and booking status updates will appear here.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 10 }}>
            {notifications.map((n) => {
              const id = n._id || n.id;
              return (
                <div key={id} className={`notif-item ${n.isRead ? '' : 'unread'}`}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      background: 'var(--surface-subtle)',
                      color: 'var(--primary-dark)',
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0
                    }}
                  >
                    {typeIcon(n.type)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <strong style={{ display: 'block', fontSize: 13.5, marginBottom: 3 }}>{n.title || 'Update'}</strong>
                    <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5, overflowWrap: 'anywhere' }}>
                      {n.message}
                    </p>
                    <span style={{ display: 'block', marginTop: 6, fontSize: 11, color: 'var(--muted)' }}>
                      {formatNotifTime(n.createdAt)}
                    </span>
                  </div>
                  {!n.isRead && (
                    <button
                      type="button"
                      className="btn btn-soft"
                      style={{ padding: '6px 10px', fontSize: 11 }}
                      onClick={() => onMarkRead(id)}
                    >
                      Mark read
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
