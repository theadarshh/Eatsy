import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Search, Star, Clock, ChevronRight } from 'lucide-react';
import { fetchRestaurants } from '../../redux/slices/restaurantSlice';
import { Spinner, EmptyState } from '../../components/common/UI';

const CUISINES = ['All', 'Pizza', 'Burger', 'Biryani', 'Chinese', 'South Indian', 'Italian', 'Dessert'];

export default function HomePage() {
  const dispatch = useDispatch();
  const { list: restaurants, loading } = useSelector((s) => s.restaurant);
  const { user } = useSelector((s) => s.auth);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [activeCuisine, setActiveCuisine] = useState('All');

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    dispatch(fetchRestaurants(debounced || undefined));
  }, [debounced, dispatch]);

  const filtered = activeCuisine === 'All'
    ? restaurants
    : restaurants.filter((r) => r.cuisineType?.toLowerCase().includes(activeCuisine.toLowerCase()));

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)',
        padding: '60px 16px 80px', textAlign: 'center',
      }}>
        <div style={{ maxWidth: 680, margin: '0 auto' }}>
          <div style={{ fontSize: 52, marginBottom: 10 }}>🍽️</div>
          <h1 style={{ color: '#fff', fontSize: 'clamp(26px,5vw,46px)', fontWeight: 800, marginBottom: 12, lineHeight: 1.2 }}>
            Hungry? <span style={{ color: '#ff5722' }}>We've got you.</span>
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 17, marginBottom: 32 }}>
            {user ? `Hey ${user.name}! What are you craving today?` : 'Discover great food near you. Fast. Easy. Delicious.'}
          </p>
          {/* Search */}
          <div style={{ position: 'relative', maxWidth: 500, margin: '0 auto' }}>
            <Search size={20} style={{ position: 'absolute', left: 18, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none' }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search restaurants, cuisines..."
              style={{
                width: '100%', padding: '15px 20px 15px 52px', borderRadius: 16, border: 'none',
                fontSize: 15, outline: 'none', boxSizing: 'border-box',
                boxShadow: '0 8px 32px rgba(0,0,0,.3)', fontFamily: 'inherit',
              }}
            />
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px' }}>
        {/* Promo banners */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, margin: '-28px 0 32px' }}>
          {[
            { title: 'Free Delivery', subtitle: 'On your first 3 orders', bg: 'linear-gradient(135deg,#ff5722,#ff8a65)', emoji: '🛵' },
            { title: '50% Off',       subtitle: 'On select restaurants today', bg: 'linear-gradient(135deg,#7c3aed,#a78bfa)', emoji: '🎉' },
            { title: 'New Arrivals',  subtitle: '15 new restaurants added', bg: 'linear-gradient(135deg,#059669,#34d399)', emoji: '✨' },
          ].map((b) => (
            <div key={b.title} style={{
              background: b.bg, borderRadius: 16, padding: '20px 24px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              cursor: 'pointer', boxShadow: '0 4px 20px rgba(0,0,0,.15)',
              transition: 'transform .2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-2px)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
            >
              <div>
                <p style={{ color: 'rgba(255,255,255,.8)', fontSize: 12, fontWeight: 500 }}>{b.subtitle}</p>
                <h3 style={{ color: '#fff', fontSize: 22, fontWeight: 800 }}>{b.title}</h3>
              </div>
              <span style={{ fontSize: 40 }}>{b.emoji}</span>
            </div>
          ))}
        </div>

        {/* Cuisine filter chips */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 24, paddingBottom: 4, scrollbarWidth: 'none' }}>
          {CUISINES.map((c) => (
            <button key={c} onClick={() => setActiveCuisine(c)} style={{
              padding: '8px 18px', borderRadius: 30, border: 'none', whiteSpace: 'nowrap',
              background: activeCuisine === c ? '#ff5722' : '#fff',
              color: activeCuisine === c ? '#fff' : '#374151',
              fontWeight: 600, fontSize: 13, cursor: 'pointer', transition: 'all .2s',
              boxShadow: activeCuisine === c ? '0 4px 12px rgba(255,87,34,.3)' : '0 1px 4px rgba(0,0,0,.08)',
              fontFamily: 'inherit',
            }}>
              {c}
            </button>
          ))}
        </div>

        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#111827' }}>
            {debounced ? `Results for "${debounced}"` : 'All Restaurants'}
            <span style={{ fontSize: 14, fontWeight: 400, color: '#9ca3af', marginLeft: 8 }}>({filtered.length})</span>
          </h2>
        </div>

        {/* Results */}
        {loading ? (
          <Spinner />
        ) : filtered.length === 0 ? (
          <EmptyState icon="🍽️" title="No restaurants found" message="Try a different search or cuisine filter." />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 22, paddingBottom: 48 }}>
            {filtered.map((r) => <RestaurantCard key={r.id} restaurant={r} />)}
          </div>
        )}
      </div>
    </div>
  );
}

function RestaurantCard({ restaurant: r }) {
  return (
    <Link to={`/restaurant/${r.id}`} style={{ textDecoration: 'none' }}>
      <div style={{
        background: '#fff', borderRadius: 16, overflow: 'hidden',
        boxShadow: '0 2px 16px rgba(0,0,0,.08)', transition: 'all .25s',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,.14)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 16px rgba(0,0,0,.08)'; }}
      >
        <div style={{ position: 'relative', height: 170, background: '#f3f4f6', overflow: 'hidden' }}>
          {r.imageUrl
            ? <img src={r.imageUrl} alt={r.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>🍴</div>
          }
          {!r.isOpen && (
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontWeight: 700, background: '#ef4444', padding: '6px 14px', borderRadius: 8 }}>Closed</span>
            </div>
          )}
          {r.cuisineType && (
            <span style={{ position: 'absolute', bottom: 10, left: 10, background: 'rgba(0,0,0,.65)', color: '#fff', fontSize: 11, padding: '3px 10px', borderRadius: 20, fontWeight: 500 }}>
              {r.cuisineType}
            </span>
          )}
        </div>
        <div style={{ padding: '14px 16px 16px' }}>
          <h3 style={{ fontWeight: 700, fontSize: 16, color: '#111827', marginBottom: 6 }}>{r.name}</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, color: '#6b7280', fontSize: 13, marginBottom: 10 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Star size={13} fill="#f59e0b" color="#f59e0b" />
              <strong style={{ color: '#374151' }}>{r.avgRating ? r.avgRating.toFixed(1) : '—'}</strong>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={13} /> {r.estimatedDeliveryTime || '30-45 min'}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: r.deliveryFee === 0 ? '#16a34a' : '#9ca3af' }}>
              {r.deliveryFee === 0 ? '🆓 Free delivery' : `₹${r.deliveryFee} delivery`}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#ff5722', fontSize: 13, fontWeight: 600 }}>
              Order <ChevronRight size={14} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
