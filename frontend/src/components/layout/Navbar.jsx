import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingCart, User, LogOut, Menu, X, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import { logout } from '../../redux/slices/authSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const cart = useSelector((s) => s.cart.cart);
  const [open, setOpen] = useState(false);

  const itemCount = cart?.items?.reduce((sum, i) => sum + (i.quantity || 0), 0) || 0;

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
    setOpen(false);
  };

  const getDashLink = () => {
    if (!user) return null;
    if (user.role === 'RESTAURANT_OWNER') return { to: '/restaurant-dashboard', label: 'Dashboard' };
    if (user.role === 'DELIVERY_PARTNER')  return { to: '/delivery-dashboard',  label: 'Deliveries' };
    if (user.role === 'ADMIN')             return { to: '/admin',               label: 'Admin' };
    return null;
  };
  const dash = getDashLink();

  const navStyle = {
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
    background: '#fff', borderBottom: '1px solid #e5e7eb',
    boxShadow: '0 2px 12px rgba(0,0,0,.06)',
  };
  const innerStyle = {
    maxWidth: 1200, margin: '0 auto', padding: '0 16px',
    height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  };
  const linkStyle = (active) => ({
    padding: '8px 14px', borderRadius: 8, fontWeight: 500, color: active ? '#ff5722' : '#374151',
    background: active ? '#fff7f5' : 'transparent', textDecoration: 'none',
    fontSize: 15, transition: 'all .2s',
  });
  const iconBtnStyle = (danger) => ({
    width: 38, height: 38, borderRadius: 8, border: 'none', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: danger ? '#fee2e2' : '#f3f4f6',
    color: danger ? '#dc2626' : '#374151', transition: 'all .2s',
  });

  return (
    <nav style={navStyle}>
      <div style={innerStyle}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 22, color: '#ff5722', textDecoration: 'none' }}>
          <UtensilsCrossed size={26} /> Eatsy
        </Link>

        {/* Desktop links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }} className="desktop-nav">
          <Link to="/" style={linkStyle(false)}>Restaurants</Link>
          {dash && <Link to={dash.to} style={linkStyle(false)}>{dash.label}</Link>}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {user?.role === 'CUSTOMER' && (
            <Link to="/cart" style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 42, height: 42, borderRadius: '50%', background: '#fff7f5', color: '#ff5722', textDecoration: 'none' }}>
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <span style={{ position: 'absolute', top: -3, right: -3, background: '#ff5722', color: '#fff', fontSize: 10, fontWeight: 700, width: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8, background: '#f3f4f6', color: '#374151', fontWeight: 500, fontSize: 14, textDecoration: 'none' }}>
                <User size={16} /> {user.name?.split(' ')[0]}
              </Link>
              <button onClick={handleLogout} style={iconBtnStyle(true)} title="Logout">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login" style={{ padding: '8px 18px', borderRadius: 8, fontWeight: 600, color: '#ff5722', textDecoration: 'none', fontSize: 14 }}>
                Sign In
              </Link>
              <Link to="/register" style={{ padding: '8px 18px', borderRadius: 8, fontWeight: 600, background: '#ff5722', color: '#fff', textDecoration: 'none', fontSize: 14 }}>
                Join Free
              </Link>
            </div>
          )}

          {/* Hamburger */}
          <button onClick={() => setOpen(!open)} style={{ ...iconBtnStyle(false), display: 'none' }} className="hamburger">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div style={{ background: '#fff', borderTop: '1px solid #e5e7eb', padding: '8px 0' }}>
          {[
            { to: '/', label: 'Restaurants' },
            ...(dash ? [dash] : []),
            ...(user?.role === 'CUSTOMER' ? [{ to: '/cart', label: `Cart${itemCount > 0 ? ` (${itemCount})` : ''}` }] : []),
            ...(user ? [{ to: '/profile', label: 'Profile' }] : [{ to: '/login', label: 'Sign In' }, { to: '/register', label: 'Register' }]),
          ].map((item) => (
            <Link key={item.to} to={item.to} onClick={() => setOpen(false)}
              style={{ display: 'block', padding: '12px 20px', color: '#374151', fontWeight: 500, fontSize: 15 }}>
              {item.label}
            </Link>
          ))}
          {user && (
            <button onClick={handleLogout} style={{ display: 'block', width: '100%', padding: '12px 20px', textAlign: 'left', background: 'none', border: 'none', color: '#ef4444', fontWeight: 500, fontSize: 15, fontFamily: 'inherit', cursor: 'pointer' }}>
              Logout
            </button>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .hamburger { display: flex !important; }
        }
      `}</style>
    </nav>
  );
}
