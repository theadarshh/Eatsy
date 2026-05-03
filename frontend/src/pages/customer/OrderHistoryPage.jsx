import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchMyOrders } from '../../redux/slices/orderSlice';
import { Spinner, EmptyState, StatusBadge } from '../../components/common/UI';

export default function OrderHistoryPage() {
  const dispatch = useDispatch();
  const { orders, loading } = useSelector((s) => s.order);

  useEffect(() => { dispatch(fetchMyOrders()); }, [dispatch]);

  if (loading) return <Spinner />;

  return (
    <div style={{ maxWidth: 780, margin: '0 auto', padding: '32px 16px' }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>Your Orders</h1>

      {orders.length === 0 ? (
        <EmptyState
          icon="📦"
          title="No orders yet"
          message="Start exploring restaurants and place your first order!"
          action={
            <Link to="/" style={{
              background: '#ff5722', color: '#fff', border: 'none', borderRadius: 10,
              padding: '10px 22px', fontWeight: 600, cursor: 'pointer',
              fontFamily: 'inherit', textDecoration: 'none', fontSize: 14,
              display: 'inline-block',
            }}>
              Browse Restaurants
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {orders.map((order) => (
            <div key={order.id} style={{
              background: '#fff', borderRadius: 16, padding: '20px 24px',
              boxShadow: '0 2px 12px rgba(0,0,0,.07)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>{order.restaurant?.name}</span>
                    <StatusBadge status={order.status} />
                  </div>
                  <p style={{ fontSize: 13, color: '#9ca3af', marginBottom: 4 }}>#{order.orderNumber}</p>
                  <p style={{ fontSize: 13, color: '#6b7280' }}>
                    {order.items?.length} item(s) · ₹{order.totalAmount?.toFixed(2)}
                  </p>
                  <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })
                      : '—'}
                  </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                  <span style={{ fontWeight: 800, fontSize: 18, color: '#111827' }}>
                    ₹{order.totalAmount?.toFixed(2)}
                  </span>
                  {['PLACED', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY'].includes(order.status) && (
                    <Link to={`/order/${order.id}/track`} style={{
                      background: '#ff5722', color: '#fff', padding: '7px 16px',
                      borderRadius: 8, fontSize: 13, fontWeight: 600, textDecoration: 'none',
                    }}>
                      Track Order
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
