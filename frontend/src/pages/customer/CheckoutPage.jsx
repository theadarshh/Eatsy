import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { MapPin, CreditCard, Banknote } from 'lucide-react';
import { fetchCart } from '../../redux/slices/cartSlice';
import { placeOrder } from '../../redux/slices/orderSlice';
import { Button, Input } from '../../components/common/UI';
import toast from 'react-hot-toast';

const PAYMENT_METHODS = [
  { id: 'COD',    label: 'Cash on Delivery', icon: Banknote,    desc: 'Pay when your order arrives' },
  { id: 'ONLINE', label: 'Pay Online',        icon: CreditCard,  desc: 'UPI / Card / Net Banking' },
];

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const cart = useSelector((s) => s.cart.cart);
  const { loading } = useSelector((s) => s.order);

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [address, setAddress]   = useState('');
  const [phone, setPhone]       = useState(user?.phone || '');

  useEffect(() => { dispatch(fetchCart()); }, [dispatch]);

  // Redirect if cart is empty
  if (!cart?.items?.length && !loading) {
    navigate('/cart');
    return null;
  }

  const subtotal    = cart?.total || 0;
  const deliveryFee = 30;
  const tax         = Math.round(subtotal * 0.05 * 100) / 100;
  const total       = Math.round((subtotal + deliveryFee + tax) * 100) / 100;

  const handlePlaceOrder = async () => {
    if (!address.trim()) { toast.error('Please enter delivery address'); return; }
    if (!phone.trim())   { toast.error('Please enter phone number');   return; }
    if (!cart?.restaurantId) { toast.error('Cart is empty'); return; }

    const payload = {
      restaurantId:    cart.restaurantId,
      deliveryAddress: address,
      deliveryPhone:   phone,
      paymentMethod,
      items: cart.items.map((i) => ({ menuItemId: i.menuItem.id, quantity: i.quantity })),
    };

    const result = await dispatch(placeOrder(payload));
    if (!result.error) {
      navigate(`/order/${result.payload.id}/track`);
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 16px' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 28 }}>Checkout</h1>

      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        {/* Left column */}
        <div style={{ flex: 1, minWidth: 300 }}>
          {/* Delivery details */}
          <div style={{ background: '#fff', borderRadius: 16, padding: 24, marginBottom: 20, boxShadow: '0 2px 12px rgba(0,0,0,.07)' }}>
            <h3 style={{ fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8, color: '#111827' }}>
              <MapPin size={18} color="#ff5722" /> Delivery Details
            </h3>
            <Input
              label="Full Delivery Address *"
              placeholder="House No, Street, Area, City"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <Input
              label="Phone Number *"
              placeholder="+91 9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          {/* Payment */}
          <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,.07)' }}>
            <h3 style={{ fontWeight: 700, marginBottom: 16, color: '#111827' }}>Payment Method</h3>
            {PAYMENT_METHODS.map((pm) => (
              <div
                key={pm.id}
                onClick={() => setPaymentMethod(pm.id)}
                style={{
                  padding: '14px 16px', borderRadius: 12, marginBottom: 12, cursor: 'pointer',
                  border: `2px solid ${paymentMethod === pm.id ? '#ff5722' : '#e5e7eb'}`,
                  background: paymentMethod === pm.id ? '#fff7f5' : '#fff',
                  display: 'flex', alignItems: 'center', gap: 14, transition: 'all .2s',
                }}
              >
                <pm.icon size={20} color={paymentMethod === pm.id ? '#ff5722' : '#6b7280'} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: 14, color: paymentMethod === pm.id ? '#ff5722' : '#111827' }}>{pm.label}</p>
                  <p style={{ fontSize: 12, color: '#9ca3af' }}>{pm.desc}</p>
                </div>
                <div style={{
                  width: 18, height: 18, borderRadius: '50%',
                  border: `2px solid ${paymentMethod === pm.id ? '#ff5722' : '#d1d5db'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {paymentMethod === pm.id && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ff5722' }} />}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order summary */}
        <div style={{ width: 300, background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 16px rgba(0,0,0,.08)', position: 'sticky', top: 90 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Order Summary</h3>
          <div style={{ maxHeight: 220, overflowY: 'auto', marginBottom: 16 }}>
            {cart?.items?.map((item) => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: '#374151' }}>{item.menuItem?.name} × {item.quantity}</span>
                <span style={{ fontWeight: 600 }}>₹{(item.itemTotal || 0).toFixed(0)}</span>
              </div>
            ))}
          </div>
          <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 12 }}>
            {[['Subtotal', `₹${subtotal.toFixed(2)}`], ['Delivery', `₹${deliveryFee.toFixed(2)}`], ['GST (5%)', `₹${tax.toFixed(2)}`]].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: '#6b7280' }}>{k}</span>
                <span>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 12, marginTop: 4, display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 17 }}>
            <span>Total</span>
            <span style={{ color: '#ff5722' }}>₹{total.toFixed(2)}</span>
          </div>
          <Button
            onClick={handlePlaceOrder}
            loading={loading}
            style={{ width: '100%', justifyContent: 'center', marginTop: 20, fontSize: 15, padding: '13px' }}
          >
            {paymentMethod === 'ONLINE' ? '💳 Pay & Place Order' : '🤝 Place Order (COD)'}
          </Button>
        </div>
      </div>
    </div>
  );
}
