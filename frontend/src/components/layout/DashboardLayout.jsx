import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import {
  LayoutDashboard, UtensilsCrossed, Package, Users,
  Store, LogOut, Truck, ClipboardList, Home,
} from 'lucide-react';

const NAV_LINKS = {
  admin: [
    { to: '/admin',              icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/users',        icon: Users,           label: 'Users' },
    { to: '/admin/restaurants',  icon: Store,           label: 'Restaurants' },
    { to: '/admin/orders',       icon: Package,         label: 'Orders' },
  ],
  restaurant: [
    { to: '/restaurant-dashboard',        icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/restaurant-dashboard/menu',   icon: UtensilsCrossed, label: 'Menu' },
    { to: '/restaurant-dashboard/orders', icon: ClipboardList,   label: 'Orders' },
    { to: '/restaurant-dashboard/setup',  icon: Store,           label: 'Setup' },
  ],
  delivery: [
    { to: '/delivery-dashboard', icon: Truck, label: 'My Deliveries' },
  ],
};

const ROLE_LABELS = {
  admin:      'Admin Panel',
  restaurant: 'Restaurant Dashboard',
  delivery:   'Delivery Panel',
};

export default function DashboardLayout({ role }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user } = useSelector((s) => s.auth);
  const links = NAV_LINKS[role] || [];

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f9fafb' }}>
      {/* Sidebar */}
      <aside style={{
        width: 240, background: '#1a1a2e', color: '#fff',
        display: 'flex', flexDirection: 'column',
        position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 100,
      }}>
        {/* Brand */}
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
          <Link to="/" style={{ color: '#ff5722', fontWeight: 800, fontSize: 20, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
            🍽️ Eatsy
          </Link>
          <p style={{ color: '#6b7280', fontSize: 12, marginTop: 4 }}>{ROLE_LABELS[role]}</p>
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1, padding: '12px 0' }}>
          {links.map(({ to, icon: Icon, label }) => {
            const active = pathname === to;
            return (
              <Link key={to} to={to} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '11px 24px', textDecoration: 'none', fontSize: 14,
                fontWeight: active ? 600 : 400,
                color: active ? '#ff5722' : '#d1d5db',
                background: active ? 'rgba(255,87,34,.12)' : 'transparent',
                borderLeft: `3px solid ${active ? '#ff5722' : 'transparent'}`,
                transition: 'all .2s',
              }}>
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
          <Link to="/" style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '11px 24px',
            textDecoration: 'none', fontSize: 14, color: '#9ca3af',
            borderLeft: '3px solid transparent', marginTop: 8,
          }}>
            <Home size={18} /> Back to Site
          </Link>
        </nav>

        {/* User info + logout */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%', background: '#ff5722',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 15, color: '#fff', flexShrink: 0,
            }}>
              {user?.name?.charAt(0) || '?'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <p style={{ fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.name}
              </p>
              <p style={{ color: '#6b7280', fontSize: 11, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.email}
              </p>
            </div>
          </div>
          <button onClick={handleLogout} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 0', background: 'none', border: 'none',
            color: '#9ca3af', cursor: 'pointer', fontSize: 14, fontFamily: 'inherit',
            transition: 'color .2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#ef4444')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#9ca3af')}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ marginLeft: 240, flex: 1, padding: '32px 28px', minHeight: '100vh' }}>
        <Outlet />
      </main>
    </div>
  );
}
