import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../api/services';
import { Spinner } from '../../components/common/UI';
import { Users, Store, Package, TrendingUp, Clock, Truck } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStats()
      .then((r) => setStats(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const cards = [
    { label: 'Total Users',       value: stats?.totalUsers ?? 0,         icon: Users,       bg: '#dbeafe', tc: '#2563eb' },
    { label: 'Restaurants',       value: stats?.totalRestaurants ?? 0,   icon: Store,       bg: '#fff7f5', tc: '#ff5722' },
    { label: 'Total Orders',      value: stats?.totalOrders ?? 0,        icon: Package,     bg: '#fef9c3', tc: '#d97706' },
    { label: 'Revenue',           value: `₹${(stats?.totalRevenue || 0).toFixed(0)}`, icon: TrendingUp, bg: '#dcfce7', tc: '#16a34a' },
    { label: 'Pending Orders',    value: stats?.pendingOrders ?? 0,      icon: Clock,       bg: '#fee2e2', tc: '#dc2626' },
    { label: 'Delivery Partners', value: stats?.activeDeliveryPartners ?? 0, icon: Truck,  bg: '#f3e8ff', tc: '#7c3aed' },
  ];

  const quickLinks = [
    { label: 'Manage Users',       icon: '👥', to: '/admin/users',       desc: 'View, block or unblock users' },
    { label: 'Manage Restaurants', icon: '🍴', to: '/admin/restaurants', desc: 'Activate or deactivate restaurants' },
    { label: 'View All Orders',    icon: '📦', to: '/admin/orders',      desc: 'Monitor and assign deliveries' },
  ];

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 4 }}>Admin Dashboard</h1>
        <p style={{ color: '#6b7280', fontSize: 14 }}>Here's what's happening on Eatsy today.</p>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 16, marginBottom: 32 }}>
        {cards.map((c) => (
          <div key={c.label} style={{ background: '#fff', borderRadius: 16, padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,.06)' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
              <c.icon size={22} color={c.tc} />
            </div>
            <p style={{ fontSize: 28, fontWeight: 800, color: '#111827', marginBottom: 2 }}>{c.value}</p>
            <p style={{ fontSize: 13, color: '#6b7280' }}>{c.label}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,.06)' }}>
        <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Quick Actions</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
          {quickLinks.map((item) => (
            <Link key={item.to} to={item.to} style={{
              padding: '16px 18px', background: '#f9fafb', borderRadius: 12, textDecoration: 'none',
              display: 'block', transition: 'background .2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#fff7f5')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#f9fafb')}
            >
              <span style={{ fontSize: 28, display: 'block', marginBottom: 8 }}>{item.icon}</span>
              <p style={{ fontWeight: 600, fontSize: 14, color: '#111827', marginBottom: 4 }}>{item.label}</p>
              <p style={{ fontSize: 12, color: '#9ca3af' }}>{item.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
