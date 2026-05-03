import { useEffect, useState, useCallback } from 'react';
import { restaurantAPI, orderAPI } from '../../api/services';
import { Spinner, StatusBadge, Button } from '../../components/common/UI';
import toast from 'react-hot-toast';

const STATUS_FLOW = {
  PLACED:           ['CONFIRMED', 'CANCELLED'],
  CONFIRMED:        ['PREPARING'],
  PREPARING:        ['OUT_FOR_DELIVERY'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
};

const TABS = ['PLACED', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

export default function RestaurantOrders() {
  const [restaurantId, setRestaurantId] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('PLACED');

  const loadOrders = useCallback(async (rid) => {
    const res = await orderAPI.getRestaurantOrders(rid);
    setOrders(res.data.data || []);
  }, []);

  useEffect(() => {
    restaurantAPI.getMyRestaurant()
      .then((res) => {
        const rid = res.data.data.id;
        setRestaurantId(rid);
        return loadOrders(rid);
      })
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, [loadOrders]);

  const updateStatus = async (orderId, status) => {
    try {
      await orderAPI.updateStatus(orderId, status);
      if (restaurantId) await loadOrders(restaurantId);
      toast.success(`Order marked as ${status.replace(/_/g, ' ')}`);
    } catch { toast.error('Failed to update order status'); }
  };

  const filtered = orders.filter((o) => o.status === activeTab);

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>Orders</h1>

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 24, paddingBottom: 4, scrollbarWidth: 'none' }}>
        {TABS.map((tab) => {
          const count = orders.filter((o) => o.status === tab).length;
          return (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              padding: '8px 16px', borderRadius: 30, border: 'none', whiteSpace: 'nowrap',
              background: activeTab === tab ? '#ff5722' : '#fff',
              color: activeTab === tab ? '#fff' : '#374151',
              fontWeight: 600, fontSize: 13, cursor: 'pointer',
              boxShadow: '0 1px 4px rgba(0,0,0,.08)', fontFamily: 'inherit', transition: 'all .2s',
            }}>
              {tab.replace(/_/g, ' ')}
              {count > 0 && (
                <span style={{
                  marginLeft: 6, padding: '0 6px', borderRadius: 20, fontSize: 11,
                  background: activeTab === tab ? 'rgba(255,255,255,.3)' : '#e5e7eb',
                  color: activeTab === tab ? '#fff' : '#374151',
                }}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: 16, color: '#9ca3af' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
          <p style={{ fontSize: 15 }}>No {activeTab.replace(/_/g, ' ').toLowerCase()} orders</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.map((order) => (
            <div key={order.id} style={{ background: '#fff', borderRadius: 14, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,.07)' }}>
              {/* Header row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>#{order.orderNumber}</span>
                    <StatusBadge status={order.status} />
                  </div>
                  <p style={{ fontSize: 13, color: '#6b7280' }}>
                    {order.user?.name} · {order.deliveryPhone} · {order.paymentMethod}
                  </p>
                </div>
                <span style={{ fontWeight: 800, fontSize: 17, color: '#ff5722' }}>
                  ₹{order.totalAmount?.toFixed(2)}
                </span>
              </div>

              {/* Items */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                {order.items?.map((item) => (
                  <span key={item.id} style={{
                    background: '#f3f4f6', padding: '4px 10px', borderRadius: 20,
                    fontSize: 12, color: '#374151',
                  }}>
                    {item.itemName} × {item.quantity}
                  </span>
                ))}
              </div>

              {/* Address + time */}
              <p style={{ fontSize: 12, color: '#9ca3af', marginBottom: 12 }}>
                📍 {order.deliveryAddress} &nbsp;·&nbsp;
                🕒 {order.createdAt ? new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—'}
              </p>

              {/* Action buttons */}
              {STATUS_FLOW[order.status] && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {STATUS_FLOW[order.status].map((next) => (
                    <Button
                      key={next}
                      variant={next === 'CANCELLED' ? 'danger' : 'primary'}
                      size="sm"
                      onClick={() => updateStatus(order.id, next)}
                    >
                      Mark as {next.replace(/_/g, ' ')}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
