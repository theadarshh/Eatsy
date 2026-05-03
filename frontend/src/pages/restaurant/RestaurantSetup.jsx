import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { restaurantAPI } from '../../api/services';
import { Button, Input } from '../../components/common/UI';
import toast from 'react-hot-toast';

const CUISINES = ['Multi-Cuisine','Pizza','Burger','Biryani','Chinese','South Indian','North Indian','Italian','Fast Food','Desserts','Beverages'];

const EMPTY = {
  name: '', description: '', imageUrl: '', cuisineType: 'Multi-Cuisine',
  address: '', city: '', pincode: '', contactPhone: '',
  openingTime: '09:00', closingTime: '23:00',
  estimatedDeliveryTime: '30-45 min', deliveryFee: '30', minimumOrder: '100',
};

export default function RestaurantSetup() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [existingId, setExistingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    restaurantAPI.getMyRestaurant()
      .then((res) => {
        const r = res.data.data;
        setExistingId(r.id);
        setForm({
          name: r.name || '', description: r.description || '',
          imageUrl: r.imageUrl || '', cuisineType: r.cuisineType || 'Multi-Cuisine',
          address: r.address || '', city: r.city || '', pincode: r.pincode || '',
          contactPhone: r.contactPhone || '', openingTime: r.openingTime || '09:00',
          closingTime: r.closingTime || '23:00',
          estimatedDeliveryTime: r.estimatedDeliveryTime || '30-45 min',
          deliveryFee: String(r.deliveryFee ?? 30),
          minimumOrder: String(r.minimumOrder ?? 100),
        });
      })
      .catch(() => {})
      .finally(() => setFetching(false));
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.address.trim() || !form.city.trim()) {
      toast.error('Name, address, and city are required'); return;
    }
    setLoading(true);
    const payload = {
      ...form,
      deliveryFee: parseFloat(form.deliveryFee) || 0,
      minimumOrder: parseFloat(form.minimumOrder) || 0,
    };
    try {
      if (existingId) {
        await restaurantAPI.update(existingId, payload);
        toast.success('Restaurant updated!');
      } else {
        await restaurantAPI.create(payload);
        toast.success('Restaurant created! 🎉');
        navigate('/restaurant-dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save restaurant');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af' }}>Loading...</div>;

  return (
    <div style={{ maxWidth: 680 }}>
      <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 28 }}>
        {existingId ? 'Edit Restaurant' : 'Set Up Your Restaurant'}
      </h1>

      <form onSubmit={handleSubmit}>
        {/* Basic Info */}
        <Section title="Basic Information">
          <Input label="Restaurant Name *" value={form.name} onChange={set('name')} required placeholder="e.g. Spice Garden" />
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, fontWeight: 500, fontSize: 14, color: '#374151' }}>Description</label>
            <textarea
              value={form.description}
              onChange={set('description')}
              placeholder="Tell customers about your restaurant..."
              rows={3}
              style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: 14, outline: 'none', fontFamily: 'inherit', resize: 'vertical', boxSizing: 'border-box' }}
            />
          </div>
          <Input label="Cover Image URL" value={form.imageUrl} onChange={set('imageUrl')} placeholder="https://images.example.com/restaurant.jpg" />
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', marginBottom: 6, fontWeight: 500, fontSize: 14, color: '#374151' }}>Cuisine Type</label>
            <select value={form.cuisineType} onChange={set('cuisineType')} style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: 14, fontFamily: 'inherit', outline: 'none', background: '#fff' }}>
              {CUISINES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </Section>

        {/* Location */}
        <Section title="Location & Contact">
          <Input label="Address *" value={form.address} onChange={set('address')} required placeholder="Street address" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="City *" value={form.city} onChange={set('city')} required placeholder="e.g. Bengaluru" />
            <Input label="Pincode" value={form.pincode} onChange={set('pincode')} placeholder="e.g. 560001" />
          </div>
          <Input label="Contact Phone" value={form.contactPhone} onChange={set('contactPhone')} placeholder="+91 9876543210" />
        </Section>

        {/* Operations */}
        <Section title="Operations">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Opening Time" type="time" value={form.openingTime} onChange={set('openingTime')} />
            <Input label="Closing Time" type="time" value={form.closingTime} onChange={set('closingTime')} />
          </div>
          <Input label="Estimated Delivery Time" value={form.estimatedDeliveryTime} onChange={set('estimatedDeliveryTime')} placeholder="e.g. 30-45 min" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Delivery Fee (₹)" type="number" min="0" value={form.deliveryFee} onChange={set('deliveryFee')} />
            <Input label="Minimum Order (₹)" type="number" min="0" value={form.minimumOrder} onChange={set('minimumOrder')} />
          </div>
        </Section>

        <Button type="submit" loading={loading} size="lg" style={{ width: '100%', justifyContent: 'center' }}>
          {existingId ? 'Save Changes' : 'Create Restaurant'}
        </Button>
      </form>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ background: '#fff', borderRadius: 16, padding: 24, marginBottom: 20, boxShadow: '0 2px 10px rgba(0,0,0,.06)' }}>
      <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 18, color: '#111827', borderBottom: '1px solid #f3f4f6', paddingBottom: 12 }}>
        {title}
      </h3>
      {children}
    </div>
  );
}
