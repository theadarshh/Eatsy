import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { userAPI } from '../../api/services';
import { fetchCurrentUser } from '../../redux/slices/authSlice';
import { Button, Input } from '../../components/common/UI';
import toast from 'react-hot-toast';

const ROLE_LABELS = {
  CUSTOMER:          '🛒 Customer',
  RESTAURANT_OWNER:  '🍴 Restaurant Owner',
  DELIVERY_PARTNER:  '🚴 Delivery Partner',
  ADMIN:             '⚙️ Admin',
};

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await userAPI.updateMe(form);
      await dispatch(fetchCurrentUser());
      toast.success('Profile updated!');
    } catch {
      toast.error('Update failed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: 520, margin: '0 auto', padding: '32px 16px' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 28 }}>My Profile</h1>

      <div style={{ background: '#fff', borderRadius: 20, padding: 32, boxShadow: '0 2px 16px rgba(0,0,0,.08)', marginBottom: 20 }}>
        {/* Avatar */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%', background: '#ff5722',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 auto 12px',
          }}>
            {user?.name?.charAt(0) || '?'}
          </div>
          <p style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>{user?.name}</p>
          <p style={{ color: '#9ca3af', fontSize: 13 }}>{ROLE_LABELS[user?.role] || user?.role}</p>
        </div>

        <form onSubmit={handleSave}>
          <Input
            label="Full Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <Input
            label="Email Address"
            value={user?.email || ''}
            disabled
            style={{ background: '#f9fafb', cursor: 'not-allowed', color: '#9ca3af' }}
          />
          <Input
            label="Phone Number"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            placeholder="+91 9876543210"
          />
          <Button
            type="submit"
            loading={saving}
            style={{ width: '100%', justifyContent: 'center', fontSize: 15 }}
          >
            Save Changes
          </Button>
        </form>
      </div>

      {/* Quick links */}
      <div style={{ background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 2px 16px rgba(0,0,0,.08)' }}>
        <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 16, color: '#374151' }}>Quick Links</h3>
        {[
          { to: '/orders', label: '📦 Order History' },
          { to: '/',       label: '🍴 Browse Restaurants' },
        ].map((l) => (
          <Link key={l.to} to={l.to} style={{
            display: 'block', padding: '12px 0', color: '#374151', textDecoration: 'none',
            fontWeight: 500, fontSize: 14, borderBottom: '1px solid #f3f4f6',
            transition: 'color .15s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#ff5722')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#374151')}
          >
            {l.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
