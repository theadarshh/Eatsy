import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from 'lucide-react';
import { fetchCart, updateCartItem, clearCart } from '../../redux/slices/cartSlice';
import { Button, EmptyState, Spinner } from '../../components/common/UI';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cart, loading } = useSelector((s) => s.cart);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  if (loading && !cart) return <Spinner />;

  const items = cart?.items || [];
  const subtotal = cart?.total || 0;

  if (items.length === 0) {
    return (
      <div style={{ maxWidth: 600, margin: '0 auto', padding: '40px 16px' }}>
        <EmptyState
          icon="🛒"
          title="Your cart is empty"
          message="Add some delicious items from a restaurant."
          action={
            <Link to="/">
              <Button>Browse Restaurants</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 6, color: '#6b7280', fontFamily: 'inherit',
          }}
        >
          <ArrowLeft size={18} /> Back
        </button>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>Your Cart</h1>
      </div>

      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        {/* Items list */}
        <div style={{ flex: 1, minWidth: 300 }}>
          {cart?.restaurantName && (
            <div style={{
              background: '#fff7f5', borderRadius: 12, padding: '10px 16px',
              marginBottom: 16, color: '#ff5722', fontWeight: 600, fontSize: 14,
            }}>
              🍴 Ordering from: {cart.restaurantName}
            </div>
          )}

          {items.map((item) => (
            <div
              key={item.id}
              style={{
                background: 'white', borderRadius: 14, padding: 16, marginBottom: 12,
                display: 'flex', gap: 14, alignItems: 'center',
                boxShadow: '0 1px 8px rgba(0,0,0,.06)',
              }}
            >
              {item.menuItem?.imageUrl && (
                <img
                  src={item.menuItem.imageUrl}
                  alt={item.menuItem.name}
                  style={{ width: 64, height: 64, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                />
              )}
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, color: '#111827', marginBottom: 2 }}>
                  {item.menuItem?.name}
                </p>
                <p style={{ color: '#6b7280', fontSize: 13 }}>
                  ₹{item.menuItem?.price?.toFixed(2)} each
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  onClick={() =>
                    dispatch(updateCartItem({ cartItemId: item.id, quantity: item.quantity - 1 }))
                  }
                  style={{
                    width: 30, height: 30, borderRadius: 8, border: '1.5px solid #e5e7eb',
                    background: 'white', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', cursor: 'pointer',
                  }}
                >
                  <Minus size={13} />
                </button>
                <span style={{ fontWeight: 700, minWidth: 20, textAlign: 'center' }}>
                  {item.quantity}
                </span>
                <button
                  onClick={() =>
                    dispatch(updateCartItem({ cartItemId: item.id, quantity: item.quantity + 1 }))
                  }
                  style={{
                    width: 30, height: 30, borderRadius: 8, border: 'none',
                    background: '#ff5722', color: 'white', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                  }}
                >
                  <Plus size={13} />
                </button>
              </div>
              <span style={{ fontWeight: 700, minWidth: 64, textAlign: 'right' }}>
                ₹{(item.itemTotal || 0).toFixed(2)}
              </span>
            </div>
          ))}

          <button
            onClick={() => dispatch(clearCart())}
            style={{
              background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6, fontSize: 13,
              fontFamily: 'inherit', padding: '4px 0', marginTop: 4,
            }}
          >
            <Trash2 size={14} /> Clear cart
          </button>
        </div>

        {/* Order summary */}
        <div style={{
          width: 300, background: 'white', borderRadius: 16, padding: 24,
          boxShadow: '0 2px 16px rgba(0,0,0,.08)', position: 'sticky', top: 90,
        }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Order Summary</h3>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
            <span style={{ color: '#6b7280' }}>Subtotal ({items.length} items)</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
            <span style={{ color: '#6b7280' }}>Delivery fee</span>
            <span style={{ color: '#16a34a' }}>Calculated at checkout</span>
          </div>

          <div style={{
            borderTop: '1px solid #e5e7eb', paddingTop: 12, marginTop: 12,
            display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 16,
          }}>
            <span>Total</span>
            <span style={{ color: '#ff5722' }}>₹{subtotal.toFixed(2)}</span>
          </div>

          <Button
            onClick={() => navigate('/checkout')}
            style={{ width: '100%', justifyContent: 'center', marginTop: 20, gap: 8 }}
          >
            <ShoppingBag size={16} /> Proceed to Checkout
          </Button>

          <Link
            to="/"
            style={{
              display: 'block', textAlign: 'center', marginTop: 12,
              color: '#6b7280', fontSize: 13, textDecoration: 'none',
            }}
          >
            ← Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
