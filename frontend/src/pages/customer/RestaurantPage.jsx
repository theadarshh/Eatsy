import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Star, Clock, MapPin, Phone, Plus, ShoppingCart, ArrowLeft } from 'lucide-react';
import { fetchRestaurantById } from '../../redux/slices/restaurantSlice';
import { addToCart, fetchCart } from '../../redux/slices/cartSlice';
import { menuAPI } from '../../api/services';
import { Spinner, Button } from '../../components/common/UI';
import toast from 'react-hot-toast';

export default function RestaurantPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { current: restaurant, loading } = useSelector((s) => s.restaurant);
  const { user } = useSelector((s) => s.auth);
  const cart = useSelector((s) => s.cart.cart);
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    dispatch(fetchRestaurantById(id));
    menuAPI.getByRestaurant(id)
      .then((res) => setMenuItems(res.data.data || []))
      .catch(() => toast.error('Failed to load menu'))
      .finally(() => setMenuLoading(false));
    if (user) dispatch(fetchCart());
  }, [id, dispatch, user]);

  const categories = ['All', ...new Set(menuItems.map((m) => m.category).filter(Boolean))];
  const filtered = activeCategory === 'All' ? menuItems : menuItems.filter((m) => m.category === activeCategory);

  const getCartQty = (menuItemId) =>
    cart?.items?.find((i) => i.menuItem?.id === menuItemId)?.quantity || 0;

  const handleAdd = async (item) => {
    if (!user) { toast.error('Please login to add items'); navigate('/login'); return; }
    if (user.role !== 'CUSTOMER') { toast.error('Only customers can order food'); return; }
    await dispatch(addToCart({ menuItemId: item.id, quantity: 1 }));
    dispatch(fetchCart());
  };

  if (loading && !restaurant) return <Spinner />;
  if (!restaurant) return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: '#6b7280' }}>
      Restaurant not found.
    </div>
  );

  const itemCount = cart?.items?.reduce((s, i) => s + i.quantity, 0) || 0;

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb' }}>
      {/* Hero banner */}
      <div style={{ position: 'relative', height: 260, background: '#1a1a2e', overflow: 'hidden' }}>
        {restaurant.imageUrl
          ? <img src={restaurant.imageUrl} alt={restaurant.name} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.55 }} />
          : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80 }}>🍴</div>
        }
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,.82), transparent)' }} />

        {/* Back button */}
        <button onClick={() => navigate(-1)} style={{
          position: 'absolute', top: 16, left: 16, background: 'rgba(255,255,255,.18)',
          border: 'none', borderRadius: 8, padding: '8px 14px', color: '#fff',
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
          fontSize: 14, fontFamily: 'inherit', backdropFilter: 'blur(6px)',
        }}>
          <ArrowLeft size={16} /> Back
        </button>

        {/* Restaurant info overlay */}
        <div style={{ position: 'absolute', bottom: 20, left: 0, right: 0, padding: '0 24px', maxWidth: 1200, margin: '0 auto' }}>
          {!restaurant.isOpen && (
            <span style={{ background: '#ef4444', color: '#fff', padding: '3px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, marginBottom: 8, display: 'inline-block' }}>
              Currently Closed
            </span>
          )}
          <h1 style={{ color: '#fff', fontSize: 'clamp(22px,4vw,34px)', fontWeight: 800, marginBottom: 8 }}>{restaurant.name}</h1>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', color: 'rgba(255,255,255,.85)', fontSize: 13 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Star size={13} fill="#f59e0b" color="#f59e0b" />
              {restaurant.avgRating ? restaurant.avgRating.toFixed(1) : '—'}
              {restaurant.totalRatings > 0 && ` (${restaurant.totalRatings})`}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Clock size={13} /> {restaurant.estimatedDeliveryTime || '30-45 min'}
            </span>
            {restaurant.city && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <MapPin size={13} /> {restaurant.city}
              </span>
            )}
            {restaurant.contactPhone && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Phone size={13} /> {restaurant.contactPhone}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Info bar */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e5e7eb' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '10px 24px', display: 'flex', gap: 24, fontSize: 13, color: '#6b7280', flexWrap: 'wrap' }}>
          <span>Min. Order: <strong style={{ color: '#111827' }}>₹{restaurant.minimumOrder || 0}</strong></span>
          <span>Delivery: <strong style={{ color: restaurant.deliveryFee === 0 ? '#16a34a' : '#111827' }}>
            {restaurant.deliveryFee === 0 ? 'Free' : `₹${restaurant.deliveryFee}`}
          </strong></span>
          {restaurant.cuisineType && (
            <span>Cuisine: <strong style={{ color: '#111827' }}>{restaurant.cuisineType}</strong></span>
          )}
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 16px', display: 'flex', gap: 28, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        {/* Menu */}
        <div style={{ flex: 1, minWidth: 300 }}>
          {/* Category tabs */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 20, scrollbarWidth: 'none', paddingBottom: 4 }}>
            {categories.map((cat) => (
              <button key={cat} onClick={() => setActiveCategory(cat)} style={{
                padding: '7px 16px', borderRadius: 30, border: 'none', whiteSpace: 'nowrap',
                background: activeCategory === cat ? '#ff5722' : '#fff',
                color: activeCategory === cat ? '#fff' : '#374151',
                fontWeight: 600, fontSize: 13, cursor: 'pointer', transition: 'all .2s',
                boxShadow: '0 1px 4px rgba(0,0,0,.08)', fontFamily: 'inherit',
              }}>
                {cat.replace(/_/g, ' ')}
              </button>
            ))}
          </div>

          {menuLoading ? <Spinner /> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filtered.map((item) => (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  cartQty={getCartQty(item.id)}
                  onAdd={() => handleAdd(item)}
                />
              ))}
              {filtered.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#9ca3af' }}>
                  No items in this category.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Cart sidebar (desktop) */}
        {itemCount > 0 && (
          <div style={{ width: 290, flexShrink: 0, position: 'sticky', top: 90 }}>
            <div style={{ background: '#fff', borderRadius: 16, padding: 20, boxShadow: '0 4px 24px rgba(0,0,0,.10)' }}>
              <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <ShoppingCart size={17} color="#ff5722" /> Cart ({itemCount} items)
              </h3>
              <div style={{ marginBottom: 14 }}>
                {cart?.items?.slice(0, 4).map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                    <span style={{ color: '#374151' }}>{item.menuItem?.name} × {item.quantity}</span>
                    <span style={{ fontWeight: 600 }}>₹{(item.itemTotal || 0).toFixed(0)}</span>
                  </div>
                ))}
                {(cart?.items?.length || 0) > 4 && (
                  <p style={{ fontSize: 12, color: '#9ca3af' }}>+{cart.items.length - 4} more items</p>
                )}
              </div>
              <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 12, marginBottom: 14, display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                <span>Total</span>
                <span style={{ color: '#ff5722' }}>₹{(cart?.total || 0).toFixed(2)}</span>
              </div>
              <Button onClick={() => navigate('/cart')} style={{ width: '100%', justifyContent: 'center' }}>
                View Cart & Checkout
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MenuItemCard({ item, cartQty, onAdd }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 14, padding: 16, display: 'flex', gap: 14,
      alignItems: 'center', boxShadow: '0 1px 8px rgba(0,0,0,.06)', transition: 'box-shadow .2s',
    }}
    onMouseEnter={(e) => (e.currentTarget.style.boxShadow = '0 4px 18px rgba(0,0,0,.11)')}
    onMouseLeave={(e) => (e.currentTarget.style.boxShadow = '0 1px 8px rgba(0,0,0,.06)')}
    >
      {/* Image */}
      <div style={{ width: 88, height: 88, borderRadius: 12, background: '#f3f4f6', overflow: 'hidden', flexShrink: 0 }}>
        {item.imageUrl
          ? <img src={item.imageUrl} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30 }}>🍽️</div>
        }
      </div>
      {/* Info */}
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          {/* Veg/Non-veg indicator */}
          <span style={{
            width: 14, height: 14, border: `2px solid ${item.isVeg ? '#16a34a' : '#dc2626'}`,
            borderRadius: 2, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: item.isVeg ? '#16a34a' : '#dc2626', display: 'block' }} />
          </span>
          <h4 style={{ fontWeight: 600, fontSize: 15, color: '#111827' }}>{item.name}</h4>
        </div>
        {item.description && (
          <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 8, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {item.description}
          </p>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <span style={{ fontWeight: 800, fontSize: 16, color: '#111827' }}>₹{item.price}</span>
          {cartQty > 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff7f5', borderRadius: 8, padding: '5px 12px', border: '1.5px solid #ff5722' }}>
              <span style={{ color: '#ff5722', fontSize: 13, fontWeight: 600 }}>
                <ShoppingCart size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
                {cartQty} added
              </span>
              <button onClick={onAdd} style={{
                background: '#ff5722', border: 'none', color: '#fff',
                borderRadius: 6, width: 24, height: 24, display: 'flex', alignItems: 'center',
                justifyContent: 'center', cursor: 'pointer', flexShrink: 0,
              }}>
                <Plus size={13} />
              </button>
            </div>
          ) : (
            <button onClick={onAdd} disabled={!item.available} style={{
              background: item.available ? '#ff5722' : '#e5e7eb',
              color: item.available ? '#fff' : '#9ca3af',
              border: 'none', borderRadius: 8, padding: '7px 16px', fontWeight: 600,
              fontSize: 13, cursor: item.available ? 'pointer' : 'not-allowed',
              display: 'flex', alignItems: 'center', gap: 5, fontFamily: 'inherit', transition: 'all .2s',
            }}>
              <Plus size={13} /> {item.available ? 'Add' : 'Unavailable'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
