import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { restaurantAPI, orderAPI } from '../../api/services';
import { Spinner, StatusBadge } from '../../components/common/UI';
import { ClipboardList, TrendingUp, Package, ToggleRight, ToggleLeft, UtensilsCrossed } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RestaurantDashboard() {
  const [restaurant, setRestaurant] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const rRes = await restaurantAPI.getMyRestaurant();
      setRestaurant(rRes.data.data);
      const oRes = await orderAPI.getRestaurantOrders(rRes.data.data.id);
      setOrders(oRes.data.data || []);
    } catch (e) {
      if (e.response?.status === 404) setRestaurant(null);
      else toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const toggleOpen = async () => {
    try {
      await restaurantAPI.toggleOpen(restaurant.id);
      setRestaurant((r) => ({ ...r, isOpen: !r.isOpen }));
      toast.success(restaurant.isOpen ? 'Restaurant closed' : 'Restaurant is now open!');
    } catch { toast.error('Failed to update status'); }
  };

  if (loading) return <Spinner />;

  if (!restaurant) return (
    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>🍴</div>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>No restaurant set up yet</h2>
      <p style={{ color: '#6b7280', marginBottom: 24 }}>Create your restaurant profile to start accepting orders.</p>
      <Link to="/restaurant-dashboard/setup" style={{
        background: '#ff5722', color: '#fff', padding: '12px 28px',
        borderRadius: 12, fontWeight: 600, textDecoration: 'none', fontSize: 15,
      }}>
        Set Up Restaurant
      </Link>
    </div>
  );

  const today = new Date().toDateString();
  const todayOrders = orders.filter((o) => new Date(o.createdAt).toDateString() === today);
  const revenue     = orders.filter((o) => o.status === 'DELIVERED').reduce((s, o) => s + (o.totalAmount || 0), 0);
  const pending     = orders.filter((o) => ['PLACED', 'CONFIRMED', 'PREPARING'].includes(o.status));

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>{restaurant.name}</h1>
          <p style={{ color: '#6b7280', fontSize: 14 }}>{restaurant.cuisineType} · {restaurant.city}</p>
        </div>
        <button onClick={toggleOpen} style={{
          display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px',
          borderRadius: 12, border: 'none', cursor: 'pointer', fontWeight: 700,
          fontFamily: 'inherit', fontSize: 14, transition: 'all .2s',
          background: restaurant.isOpen ? '#dcfce7' : '#fee2e2',
          color: restaurant.isOpen ? '#166534' : '#991b1b',
        }}>
          {restaurant.isOpen ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
          {restaurant.isOpen ? 'Open — Click to close' : 'Closed — Click to open'}
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14, marginBottom: 28 }}>
        {[
          { label: "Today's Orders", value: todayOrders.length, icon: ClipboardList, bg: '#dbeafe', tc: '#2563eb' },
          { label: 'Pending',        value: pending.length,     icon: Package,       bg: '#fef9c3', tc: '#d97706' },
          { label: 'Revenue',        value: `₹${revenue.toFixed(0)}`, icon: TrendingUp, bg: '#dcfce7', tc: '#16a34a' },
          { label: 'Total Orders',   value: orders.length,      icon: UtensilsCrossed, bg: '#fff7f5', tc: '#ff5722' },
        ].map((s) => (
          <div key={s.label} style={{ background: '#fff', borderRadius: 14, padding: '18px 20px', boxShadow: '0 2px 10px rgba(0,0,0,.06)' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
              <s.icon size={20} color={s.tc} />
            </div>
            <p style={{ fontSize: 26, fontWeight: 800, color: '#111827', marginBottom: 2 }}>{s.value}</p>
            <p style={{ fontSize: 12, color: '#6b7280' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Pending orders */}
      <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,.07)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <h3 style={{ fontWeight: 700, fontSize: 16 }}>🔔 Pending Orders</h3>
          <Link to="/restaurant-dashboard/orders" style={{ color: '#ff5722', fontWeight: 600, fontSize: 13, textDecoration: 'none' }}>
            View all →
          </Link>
        </div>
        {pending.length === 0 ? (
          <p style={{ color: '#9ca3af', textAlign: 'center', padding: '20px 0', fontSize: 14 }}>
            No pending orders right now 🎉
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {pending.slice(0, 5).map((order) => (
              <div key={order.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 14px', background: '#f9fafb', borderRadius: 10, flexWrap: 'wrap', gap: 8,
              }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 14 }}>#{order.orderNumber}</p>
                  <p style={{ fontSize: 12, color: '#6b7280' }}>
                    {order.user?.name} · ₹{order.totalAmount?.toFixed(0)}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
