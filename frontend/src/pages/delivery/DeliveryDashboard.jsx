import { useEffect, useState, useCallback } from 'react';
import { orderAPI } from '../../api/services';
import { Spinner, StatusBadge, Button } from '../../components/common/UI';
import { MapPin, Phone, CheckCircle, Navigation, Package } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DeliveryDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active');

  const load = useCallback(async () => {
    try {
      const res = await orderAPI.getMyDeliveries();
      setOrders(res.data.data || []);
    } catch {
      toast.error('Failed to load deliveries');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (orderId, status) => {
    try {
      await orderAPI.updateStatus(orderId, status);
      await load();
      toast.success(`Marked as ${status.replace(/_/g, ' ')}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const active    = orders.filter((o) => o.status === 'OUT_FOR_DELIVERY');
  const delivered = orders.filter((o) => o.status === 'DELIVERED');
  const display   = activeTab === 'active' ? active : delivered;

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6 }}>My Deliveries</h1>
      <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 24 }}>
        {active.length} active · {delivered.length} completed
      </p>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Active',    value: active.length,                                              bg: '#dcfce7', tc: '#166534' },
          { label: 'Delivered', value: delivered.length,                                           bg: '#dbeafe', tc: '#1e40af' },
          { label: 'Earnings',  value: `₹${delivered.reduce((s, o) => s + (o.totalAmount || 0) * 0.2, 0).toFixed(0)}`, bg: '#fff7f5', tc: '#ff5722' },
        ].map((s) => (
          <div key={s.label} style={{ background: '#fff', borderRadius: 14, padding: '18px 20px', boxShadow: '0 2px 10px rgba(0,0,0,.06)' }}>
            <p style={{ fontSize: 28, fontWeight: 800, color: s.tc }}>{s.value}</p>
            <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {[['active', 'Active Deliveries'], ['history', 'Completed']].map(([key, label]) => (
          <button key={key} onClick={() => setActiveTab(key)} style={{
            padding: '8px 20px', borderRadius: 30, border: 'none', cursor: 'pointer',
            fontWeight: 600, fontSize: 13, fontFamily: 'inherit', transition: 'all .2s',
            background: activeTab === key ? '#ff5722' : '#fff',
            color: activeTab === key ? '#fff' : '#374151',
            boxShadow: '0 1px 4px rgba(0,0,0,.08)',
          }}>
            {label}
          </button>
        ))}
      </div>

      {/* Orders list */}
      {display.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: 16, color: '#9ca3af' }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>
            {activeTab === 'active' ? '🛵' : '✅'}
          </div>
          <p style={{ fontSize: 15 }}>
            {activeTab === 'active' ? 'No active deliveries right now' : 'No completed deliveries yet'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {display.map((order) => (
            <div key={order.id} style={{
              background: '#fff', borderRadius: 16, padding: 24,
              boxShadow: '0 2px 14px rgba(0,0,0,.08)',
              borderLeft: `4px solid ${activeTab === 'active' ? '#ff5722' : '#22c55e'}`,
            }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 15, marginBottom: 3 }}>#{order.orderNumber}</p>
                  <p style={{ fontSize: 13, color: '#6b7280' }}>{order.restaurant?.name}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <StatusBadge status={order.status} />
                  <p style={{ fontWeight: 700, color: '#ff5722', marginTop: 6, fontSize: 16 }}>
                    ₹{order.totalAmount?.toFixed(0)}
                  </p>
                </div>
              </div>

              {/* Delivery address */}
              <div style={{ background: '#f9fafb', borderRadius: 10, padding: '12px 14px', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
                  <MapPin size={15} color="#ff5722" style={{ marginTop: 2, flexShrink: 0 }} />
                  <div>
                    <p style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', marginBottom: 2 }}>Deliver To</p>
                    <p style={{ fontSize: 14, color: '#374151' }}>{order.deliveryAddress}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Phone size={14} color="#6b7280" />
                  <span style={{ fontSize: 13, color: '#374151' }}>{order.deliveryPhone}</span>
                </div>
              </div>

              {/* OTP */}
              {order.otp && order.status !== 'DELIVERED' && (
                <div style={{
                  background: '#fff7f5', borderRadius: 10, padding: '10px 14px',
                  marginBottom: 14, display: 'flex', alignItems: 'center', gap: 16,
                }}>
                  <div>
                    <p style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', marginBottom: 2 }}>Delivery OTP</p>
                    <p style={{ fontSize: 26, fontWeight: 800, color: '#ff5722', letterSpacing: 6 }}>{order.otp}</p>
                  </div>
                  <p style={{ fontSize: 12, color: '#9ca3af', flex: 1 }}>
                    Share this OTP with the customer only after delivering the order.
                  </p>
                </div>
              )}

              {/* Items summary */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                {order.items?.map((item) => (
                  <span key={item.id} style={{ background: '#f3f4f6', padding: '3px 10px', borderRadius: 20, fontSize: 12, color: '#374151' }}>
                    {item.itemName} × {item.quantity}
                  </span>
                ))}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {order.status === 'OUT_FOR_DELIVERY' && (
                  <Button onClick={() => updateStatus(order.id, 'DELIVERED')}>
                    <CheckCircle size={15} /> Mark Delivered
                  </Button>
                )}
                {order.deliveryAddress && (
                  <Button
                    variant="secondary"
                    onClick={() => window.open(`https://maps.google.com/?q=${encodeURIComponent(order.deliveryAddress)}`, '_blank')}
                  >
                    <Navigation size={15} /> Navigate
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
