import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../../redux/slices/authSlice';
import { Button, Input } from '../../components/common/UI';

const ROLES = [
  { value: 'CUSTOMER',          emoji: '🛒', label: 'Customer',          desc: 'Order food' },
  { value: 'RESTAURANT_OWNER',  emoji: '🍴', label: 'Restaurant Owner',  desc: 'Manage restaurant' },
  { value: 'DELIVERY_PARTNER',  emoji: '🚴', label: 'Delivery Partner',  desc: 'Deliver orders' },
];

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'CUSTOMER' });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(registerUser(form));
    if (!result.error) {
      const { user } = result.payload;
      if (user.role === 'RESTAURANT_OWNER') navigate('/restaurant-dashboard/setup');
      else navigate('/');
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #fff7f5 0%, #fff 50%, #fff3e0 100%)', padding: 20,
    }}>
      <div style={{ width: '100%', maxWidth: 480 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 6 }}>🍽️</div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#ff5722', marginBottom: 4 }}>Join Eatsy</h1>
          <p style={{ color: '#6b7280' }}>Create your free account today.</p>
        </div>

        <div style={{ background: '#fff', borderRadius: 20, padding: 32, boxShadow: '0 8px 40px rgba(0,0,0,.10)' }}>
          {error && (
            <div style={{ background: '#fee2e2', borderRadius: 10, padding: '10px 14px', marginBottom: 20 }}>
              <p style={{ fontSize: 13, color: '#991b1b' }}>{error}</p>
            </div>
          )}

          {/* Role selector */}
          <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 12, color: '#374151' }}>I want to join as...</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 24 }}>
            {ROLES.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setForm((f) => ({ ...f, role: r.value }))}
                style={{
                  padding: '12px 8px', borderRadius: 12, border: 'none', cursor: 'pointer',
                  background: form.role === r.value ? '#fff7f5' : '#f9fafb',
                  outline: form.role === r.value ? '2px solid #ff5722' : '2px solid transparent',
                  textAlign: 'center', transition: 'all .2s', fontFamily: 'inherit',
                }}
              >
                <div style={{ fontSize: 24, marginBottom: 4 }}>{r.emoji}</div>
                <div style={{ fontWeight: 600, fontSize: 12, color: form.role === r.value ? '#ff5722' : '#374151' }}>
                  {r.label}
                </div>
                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{r.desc}</div>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <Input label="Full Name *" placeholder="John Doe" value={form.name} onChange={set('name')} required />
            <Input label="Email Address *" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
            <Input label="Password *" type="password" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} required minLength={6} />
            <Input label="Phone (optional)" placeholder="+91 9876543210" value={form.phone} onChange={set('phone')} />

            <Button
              type="submit"
              loading={loading}
              style={{ width: '100%', justifyContent: 'center', marginTop: 4, fontSize: 15, padding: '12px' }}
            >
              Create Account
            </Button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: '#6b7280' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#ff5722', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
