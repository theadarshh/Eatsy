import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrder } from '../../redux/slices/orderSlice';
import { Spinner, StatusBadge } from '../../components/common/UI';
import { Phone, MapPin } from 'lucide-react';

const STEPS = [
  { key: 'PLACED',           emoji: '📋', label: 'Order Placed',    desc: 'Your order has been received' },
  { key: 'CONFIRMED',        emoji: '✅', label: 'Confirmed',        desc: 'Restaurant confirmed your order' },
  { key: 'PREPARING',        emoji: '👨‍🍳', label: 'Preparing',        desc: 'Chef is preparing your food' },
  { key: 'OUT_FOR_DELIVERY', emoji: '🛵', label: 'On the Way',       desc: 'Delivery partner is on the way' },
  { key: 'DELIVERED',        emoji: '🎉', label: 'Delivered',        desc: 'Enjoy your meal!' },
];

const STATUS_INDEX = { PLACED: 0, CONFIRMED: 1, PREPARING: 2, OUT_FOR_DELIVERY: 3, DELIVERED: 4 };

export default function OrderTrackingPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { current: order, loading } = useSelector((s) => s.order);

  useEffect(() => {
    dispatch(fetchOrder(id));
    // Poll every 15 seconds if not delivered
    const interval = setInterval(() => dispatch(fetchOrder(id)), 15000);
    return () => clearInterval(interval);
  }, [id, dispatch]);

  if (loading && !order) return <Spinner />;
  if (!order) return (
    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
      <p style={{ color: '#6b7280' }}>Order not found.</p>
      <Link to="/orders" style={{ color: '#ff5722', fontWeight: 600, marginTop: 12, display: 'inline-block' }}>View all orders</Link>
    </div>
  );

  const currentStep = STATUS_INDEX[order.status] ?? 0;

  return (
    <div style={{ maxWidth: 680, margin: '0 auto', padding: '32px 16px' }}>
      {/* Status card */}
      <div style={{ background: '#fff', borderRadius: 20, padding: 28, marginBottom: 18, boxShadow: '0 2px 16px rgba(0,0,0,.08)', textAlign: 'center' }}>
        <div style={{ fontSize: 52, marginBottom: 10 }}>{STEPS[currentStep]?.emoji}</div>
        <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 6 }}>
          {order.status === 'DELIVERED' ? 'Order Delivered! 🎉' : order.status === 'CANCELLED' ? 'Order Cancelled' : 'Order In Progress'}
        </h2>
        <p style={{ color: '#9ca3af', fontSize: 13, marginBottom: 12 }}>#{order.orderNumber}</p>
        <StatusBadge status={order.status} />

        {/* OTP */}
        {order.otp && order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
          <div style={{ background: '#fff7f5', borderRadius: 12, padding: '12px 20px', marginTop: 16, display: 'inline-block' }}>
            <p style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600, marginBottom: 2, textTransform: 'uppercase' }}>Delivery OTP</p>
            <p style={{ fontSize: 28, fontWeight: 800, color: '#ff5722', letterSpacing: 8 }}>{order.otp}</p>
          </div>
        )}
      </div>

      {/* Progress tracker */}
      {order.status !== 'CANCELLED' && (
        <div style={{ background: '#fff', borderRadius: 20, padding: 28, marginBottom: 18, boxShadow: '0 2px 16px rgba(0,0,0,.08)' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 24, fontSize: 16 }}>Order Progress</h3>
          <div style={{ position: 'relative' }}>
            {/* Track line */}
            <div style={{ position: 'absolute', left: 19, top: 20, bottom: 20, width: 2, background: '#e5e7eb' }} />
            <div style={{
              position: 'absolute', left: 19, top: 20, width: 2,
              height: `${(currentStep / (STEPS.length - 1)) * 100}%`,
              background: 'linear-gradient(to bottom, #ff5722, #ff8a65)',
              transition: 'height 1s ease',
            }} />
            {STEPS.map((step, idx) => {
              const done = idx <= currentStep;
              const active = idx === currentStep;
              return (
                <div key={step.key} style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 24, position: 'relative', zIndex: 2 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                    background: done ? '#ff5722' : '#fff',
                    border: `2px solid ${done ? '#ff5722' : '#e5e7eb'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
                    boxShadow: active ? '0 0 0 4px rgba(255,87,34,.15)' : 'none',
                    transition: 'all .4s',
                  }}>
                    {done ? step.emoji : '○'}
                  </div>
                  <div style={{ paddingTop: 8 }}>
                    <p style={{ fontWeight: done ? 700 : 400, color: done ? '#111827' : '#9ca3af', fontSize: 15 }}>{step.label}</p>
                    {active && <p style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{step.desc}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Order items */}
      <div style={{ background: '#fff', borderRadius: 20, padding: 24, marginBottom: 18, boxShadow: '0 2px 16px rgba(0,0,0,.08)' }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: 16 }}>Order Details</h3>
        <div style={{ marginBottom: 14 }}>
          {order.items?.map((item) => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
              <span style={{ color: '#374151' }}>{item.itemName} × {item.quantity}</span>
              <span style={{ fontWeight: 600 }}>₹{item.totalPrice?.toFixed(0)}</span>
            </div>
          ))}
        </div>
        <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 12 }}>
          {[
            ['Subtotal',  `₹${order.subtotal?.toFixed(2)}`],
            ['Delivery',  `₹${order.deliveryFee?.toFixed(2)}`],
            ['GST',       `₹${order.tax?.toFixed(2)}`],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
              <span style={{ color: '#9ca3af' }}>{k}</span><span>{v}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 16, marginTop: 8 }}>
            <span>Total</span>
            <span style={{ color: '#ff5722' }}>₹{order.totalAmount?.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Delivery partner */}
      {order.deliveryPartner && (
        <div style={{ background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 2px 16px rgba(0,0,0,.08)' }}>
          <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: 16 }}>🛵 Delivery Partner</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#ff5722', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 18 }}>
              {order.deliveryPartner.name?.charAt(0)}
            </div>
            <div>
              <p style={{ fontWeight: 600 }}>{order.deliveryPartner.name}</p>
              {order.deliveryPartner.phone && (
                <p style={{ fontSize: 13, color: '#6b7280', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                  <Phone size={12} /> {order.deliveryPartner.phone}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <Link to="/orders" style={{ display: 'block', textAlign: 'center', marginTop: 24, color: '#ff5722', fontWeight: 600, fontSize: 14, textDecoration: 'none' }}>
        ← View All Orders
      </Link>
    </div>
  );
}
