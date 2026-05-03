import React from 'react';

// ── Button ────────────────────────────────────────────────────────────────────
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  style: extraStyle = {},
  ...props
}) {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: 8,
    fontFamily: 'Inter, sans-serif', fontWeight: 600, cursor: 'pointer',
    border: 'none', borderRadius: 10, transition: 'all .18s ease',
    opacity: loading ? 0.7 : 1, pointerEvents: loading ? 'none' : 'auto',
  };
  const variants = {
    primary:   { background: '#ff5722', color: '#fff' },
    secondary: { background: '#f3f4f6', color: '#374151' },
    outline:   { background: 'transparent', color: '#ff5722', border: '2px solid #ff5722' },
    danger:    { background: '#ef4444', color: '#fff' },
    ghost:     { background: 'transparent', color: '#6b7280' },
  };
  const sizes = {
    sm: { padding: '6px 14px', fontSize: 13 },
    md: { padding: '10px 22px', fontSize: 14 },
    lg: { padding: '13px 30px', fontSize: 16 },
  };
  return (
    <button style={{ ...base, ...variants[variant], ...sizes[size], ...extraStyle }} {...props}>
      {loading && (
        <span style={{
          width: 14, height: 14, border: '2px solid rgba(255,255,255,.4)',
          borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .7s linear infinite',
          display: 'inline-block', flexShrink: 0,
        }} />
      )}
      {children}
    </button>
  );
}

// ── Input ─────────────────────────────────────────────────────────────────────
export function Input({ label, error, style: extraStyle = {}, ...props }) {
  const [focused, setFocused] = React.useState(false);
  return (
    <div style={{ marginBottom: 16 }}>
      {label && (
        <label style={{
          display: 'block', marginBottom: 6, fontWeight: 500,
          fontSize: 14, color: '#374151',
        }}>
          {label}
        </label>
      )}
      <input
        style={{
          width: '100%', padding: '10px 14px', boxSizing: 'border-box',
          border: `1.5px solid ${error ? '#ef4444' : focused ? '#ff5722' : '#e5e7eb'}`,
          borderRadius: 10, fontSize: 14, outline: 'none', fontFamily: 'inherit',
          background: props.disabled ? '#f9fafb' : '#fff',
          boxShadow: focused && !error ? '0 0 0 3px rgba(255,87,34,.12)' : 'none',
          transition: 'border .15s, box-shadow .15s',
          ...extraStyle,
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...props}
      />
      {error && <p style={{ color: '#ef4444', fontSize: 12, marginTop: 4 }}>{error}</p>}
    </div>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style = {} }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 16,
      boxShadow: '0 2px 16px rgba(0,0,0,.08)',
      overflow: 'hidden', ...style,
    }}>
      {children}
    </div>
  );
}

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ size = 40 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 20px' }}>
      <div style={{
        width: size, height: size,
        border: '3px solid #e5e7eb', borderTopColor: '#ff5722',
        borderRadius: '50%', animation: 'spin .7s linear infinite',
      }} />
    </div>
  );
}

// ── Badge ─────────────────────────────────────────────────────────────────────
export function Badge({ children, color = 'gray' }) {
  const colors = {
    gray:   { background: '#f3f4f6', color: '#6b7280' },
    green:  { background: '#dcfce7', color: '#166534' },
    red:    { background: '#fee2e2', color: '#991b1b' },
    yellow: { background: '#fef9c3', color: '#854d0e' },
    blue:   { background: '#dbeafe', color: '#1e40af' },
    orange: { background: '#ffedd5', color: '#9a3412' },
    purple: { background: '#f3e8ff', color: '#6b21a8' },
  };
  return (
    <span style={{
      ...(colors[color] || colors.gray),
      padding: '3px 10px', borderRadius: 20,
      fontSize: 12, fontWeight: 600, display: 'inline-block',
    }}>
      {children}
    </span>
  );
}

// ── StatusBadge ───────────────────────────────────────────────────────────────
export function StatusBadge({ status }) {
  const map = {
    PLACED:           'blue',
    CONFIRMED:        'yellow',
    PREPARING:        'orange',
    OUT_FOR_DELIVERY: 'green',
    DELIVERED:        'green',
    CANCELLED:        'red',
    PENDING:          'gray',
    PAID:             'green',
    FAILED:           'red',
    REFUNDED:         'purple',
  };
  const label = status?.replace(/_/g, ' ') || '—';
  return <Badge color={map[status] || 'gray'}>{label}</Badge>;
}

// ── EmptyState ────────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, message, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
      <div style={{ fontSize: 60, marginBottom: 16 }}>{icon}</div>
      <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: '#1f2937' }}>{title}</h3>
      <p style={{ color: '#6b7280', marginBottom: 24, fontSize: 15 }}>{message}</p>
      {action}
    </div>
  );
}

// ── StarRating ────────────────────────────────────────────────────────────────
export function StarRating({ rating, max = 5 }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} style={{ color: i < Math.floor(rating || 0) ? '#f59e0b' : '#e5e7eb', fontSize: 14 }}>★</span>
      ))}
      <span style={{ fontSize: 13, color: '#6b7280', marginLeft: 4 }}>
        {rating ? rating.toFixed(1) : '—'}
      </span>
    </span>
  );
}

export default { Button, Input, Card, Spinner, Badge, StatusBadge, EmptyState, StarRating };
