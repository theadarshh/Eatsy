import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../../redux/slices/authSlice';
import { Button, Input } from '../../components/common/UI';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: '', password: '' });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(loginUser(form));
    if (!result.error) {
      const { user } = result.payload;
      if (user.role === 'ADMIN')             navigate('/admin');
      else if (user.role === 'RESTAURANT_OWNER') navigate('/restaurant-dashboard');
      else if (user.role === 'DELIVERY_PARTNER') navigate('/delivery-dashboard');
      else navigate('/');
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #fff7f5 0%, #fff 50%, #fff3e0 100%)', padding: 20,
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 44, marginBottom: 6 }}>🍽️</div>
          <h1 style={{ fontSize: 30, fontWeight: 800, color: '#ff5722', marginBottom: 4 }}>Eatsy</h1>
          <p style={{ color: '#6b7280' }}>Welcome back! Sign in to continue.</p>
        </div>

        <div style={{ background: '#fff', borderRadius: 20, padding: 32, boxShadow: '0 8px 40px rgba(0,0,0,.10)' }}>
          {/* Demo hint */}
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '10px 14px', marginBottom: 24 }}>
            <p style={{ fontSize: 12, color: '#166534', fontWeight: 600, marginBottom: 4 }}>🔑 Demo Accounts</p>
            <p style={{ fontSize: 12, color: '#166534' }}>Admin: admin@eatsy.com / password123</p>
            <p style={{ fontSize: 12, color: '#166534' }}>Customer: john@example.com / password123</p>
          </div>

          {error && (
            <div style={{ background: '#fee2e2', border: '1px solid #fecaca', borderRadius: 10, padding: '10px 14px', marginBottom: 20 }}>
              <p style={{ fontSize: 13, color: '#991b1b' }}>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={set('email')}
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="Your password"
              value={form.password}
              onChange={set('password')}
              required
            />
            <Button
              type="submit"
              loading={loading}
              style={{ width: '100%', justifyContent: 'center', marginTop: 4, fontSize: 15, padding: '12px' }}
            >
              Sign In
            </Button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: '#6b7280' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#ff5722', fontWeight: 600, textDecoration: 'none' }}>
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
