import { useEffect, useState } from 'react';
import { adminAPI } from '../../api/services';
import { Spinner, StatusBadge, Button, Badge } from '../../components/common/UI';
import toast from 'react-hot-toast';

// ─── Admin Users ──────────────────────────────────────────────────────────────
export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  useEffect(() => {
    adminAPI.getUsers()
      .then((r) => setUsers(r.data.data || []))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  }, []);

  const toggleUser = async (id) => {
    try {
      await adminAPI.toggleUser(id);
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, active: !u.active } : u)));
      toast.success('User status updated');
    } catch { toast.error('Failed to update user'); }
  };

  const ROLES = ['ALL', 'CUSTOMER', 'RESTAURANT_OWNER', 'DELIVERY_PARTNER', 'ADMIN'];

  const filtered = users.filter(
    (u) =>
      (roleFilter === 'ALL' || u.role === roleFilter) &&
      (u.name?.toLowerCase().includes(search.toLowerCase()) ||
       u.email?.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 20 }}>
        Users <span style={{ color: '#9ca3af', fontSize: 16, fontWeight: 400 }}>({users.length})</span>
      </h1>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or email..."
          style={{
            padding: '9px 14px', borderRadius: 10, border: '1.5px solid #e5e7eb',
            fontSize: 14, outline: 'none', fontFamily: 'inherit', minWidth: 240,
          }}
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          style={{
            padding: '9px 14px', borderRadius: 10, border: '1.5px solid #e5e7eb',
            fontSize: 14, outline: 'none', fontFamily: 'inherit', background: '#fff',
          }}
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>{r === 'ALL' ? 'All Roles' : r.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,.07)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                {['User', 'Email', 'Phone', 'Role', 'Status', 'Joined', 'Action'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, fontSize: 12, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, whiteSpace: 'nowrap' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 34, height: 34, borderRadius: '50%', background: '#ff5722',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontWeight: 700, fontSize: 14, flexShrink: 0,
                      }}>
                        {u.name?.charAt(0) || '?'}
                      </div>
                      <span style={{ fontWeight: 600, fontSize: 14 }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: '#6b7280' }}>{u.email}</td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: '#6b7280' }}>{u.phone || '—'}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <Badge color={u.role === 'ADMIN' ? 'red' : u.role === 'RESTAURANT_OWNER' ? 'orange' : u.role === 'DELIVERY_PARTNER' ? 'green' : 'blue'}>
                      {u.role?.replace(/_/g, ' ')}
                    </Badge>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <Badge color={u.active ? 'green' : 'red'}>{u.active ? 'Active' : 'Blocked'}</Badge>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 12, color: '#9ca3af' }}>
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <button
                      onClick={() => toggleUser(u.id)}
                      style={{
                        padding: '5px 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
                        fontWeight: 600, fontSize: 12, fontFamily: 'inherit',
                        background: u.active ? '#fee2e2' : '#dcfce7',
                        color: u.active ? '#991b1b' : '#166534',
                      }}
                    >
                      {u.active ? 'Block' : 'Unblock'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div style={{ padding: '40px', textAlign: 'center', color: '#9ca3af' }}>No users found.</div>
        )}
      </div>
    </div>
  );
}

// ─── Admin Restaurants ────────────────────────────────────────────────────────
export function AdminRestaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getRestaurants()
      .then((r) => setRestaurants(r.data.data || []))
      .catch(() => toast.error('Failed to load restaurants'))
      .finally(() => setLoading(false));
  }, []);

  const toggleRestaurant = async (id) => {
    try {
      await adminAPI.toggleRestaurant(id);
      setRestaurants((prev) => prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r)));
      toast.success('Restaurant status updated');
    } catch { toast.error('Failed to update restaurant'); }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 24 }}>
        Restaurants <span style={{ color: '#9ca3af', fontSize: 16, fontWeight: 400 }}>({restaurants.length})</span>
      </h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {restaurants.map((r) => (
          <div key={r.id} style={{
            background: '#fff', borderRadius: 14, overflow: 'hidden',
            boxShadow: '0 2px 12px rgba(0,0,0,.07)', opacity: r.active ? 1 : 0.65,
          }}>
            <div style={{ height: 120, background: '#f3f4f6', overflow: 'hidden' }}>
              {r.imageUrl
                ? <img src={r.imageUrl} alt={r.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>🍴</div>
              }
            </div>
            <div style={{ padding: '14px 16px' }}>
              <p style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{r.name}</p>
              <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 2 }}>{r.cuisineType} · {r.city}</p>
              <p style={{ fontSize: 12, color: '#9ca3af', marginBottom: 12 }}>
                Owner: {r.owner?.name || '—'}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Badge color={r.active ? 'green' : 'red'}>{r.active ? 'Active' : 'Inactive'}</Badge>
                <button
                  onClick={() => toggleRestaurant(r.id)}
                  style={{
                    padding: '5px 12px', borderRadius: 8, border: 'none', cursor: 'pointer',
                    fontWeight: 600, fontSize: 12, fontFamily: 'inherit',
                    background: r.active ? '#fee2e2' : '#dcfce7',
                    color: r.active ? '#991b1b' : '#166534',
                  }}
                >
                  {r.active ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          </div>
        ))}
        {restaurants.length === 0 && (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px', color: '#9ca3af' }}>
            No restaurants found.
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Admin Orders ─────────────────────────────────────────────────────────────
export function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  const loadData = async () => {
    try {
      const [oRes, pRes] = await Promise.all([adminAPI.getOrders(), adminAPI.getDeliveryPartners()]);
      setOrders(oRes.data.data || []);
      setPartners(pRes.data.data || []);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const assignPartner = async (orderId, partnerId) => {
    try {
      await adminAPI.assignPartner(orderId, partnerId);
      await loadData();
      toast.success('Delivery partner assigned!');
    } catch { toast.error('Failed to assign partner'); }
  };

  const STATUSES = ['ALL', 'PLACED', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];
  const filtered = statusFilter === 'ALL' ? orders : orders.filter((o) => o.status === statusFilter);

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 20 }}>
        All Orders <span style={{ color: '#9ca3af', fontSize: 16, fontWeight: 400 }}>({orders.length})</span>
      </h1>

      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        style={{
          padding: '9px 14px', borderRadius: 10, border: '1.5px solid #e5e7eb',
          fontSize: 14, outline: 'none', fontFamily: 'inherit', background: '#fff', marginBottom: 20,
        }}
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s === 'ALL' ? 'All Statuses' : s.replace(/_/g, ' ')}</option>
        ))}
      </select>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtered.map((order) => (
          <div key={order.id} style={{
            background: '#fff', borderRadius: 14, padding: '18px 22px',
            boxShadow: '0 2px 10px rgba(0,0,0,.06)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>#{order.orderNumber}</span>
                  <StatusBadge status={order.status} />
                </div>
                <p style={{ fontSize: 13, color: '#6b7280' }}>
                  {order.user?.name} → {order.restaurant?.name}
                </p>
                <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>
                  {order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN') : '—'}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontWeight: 800, fontSize: 17, color: '#ff5722' }}>
                  ₹{order.totalAmount?.toFixed(2)}
                </p>
                <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>{order.paymentMethod}</p>
              </div>
            </div>

            {/* Assign delivery partner for CONFIRMED orders without a partner */}
            {order.status === 'CONFIRMED' && !order.deliveryPartner && partners.length > 0 && (
              <div style={{ marginTop: 14, padding: '12px 14px', background: '#f9fafb', borderRadius: 10 }}>
                <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: '#374151' }}>
                  🛵 Assign Delivery Partner
                </p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {partners.filter((p) => p.active).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => assignPartner(order.id, p.id)}
                      style={{
                        padding: '6px 14px', borderRadius: 8, border: 'none',
                        background: '#dbeafe', color: '#1e40af', fontWeight: 600,
                        fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
                      }}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '50px', color: '#9ca3af', background: '#fff', borderRadius: 14 }}>
            No orders found for this status.
          </div>
        )}
      </div>
    </div>
  );
}
