import { useEffect, useState } from 'react';
import { restaurantAPI, menuAPI } from '../../api/services';
import { Button, Input, Spinner } from '../../components/common/UI';
import { Plus, Edit2, Trash2, ToggleLeft, ToggleRight, X } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = [
  'STARTER','MAIN_COURSE','DESSERT','BEVERAGE','SNACK',
  'BREAKFAST','PIZZA','BURGER','BIRYANI','SOUTH_INDIAN','CHINESE','ITALIAN','OTHER',
];

const EMPTY_FORM = { name: '', description: '', price: '', imageUrl: '', category: 'MAIN_COURSE', veg: false };

export default function ManageMenu() {
  const [restaurantId, setRestaurantId] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    restaurantAPI.getMyRestaurant()
      .then((res) => {
        const rid = res.data.data.id;
        setRestaurantId(rid);
        return menuAPI.getByRestaurant(rid);
      })
      .then((res) => setItems(res.data.data || []))
      .catch(() => toast.error('Failed to load menu'))
      .finally(() => setLoading(false));
  }, []);

  const openAdd = () => { setEditItem(null); setForm(EMPTY_FORM); setShowForm(true); };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      name: item.name, description: item.description || '',
      price: String(item.price), imageUrl: item.imageUrl || '',
      category: item.category || 'OTHER', veg: item.isVeg || false,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price) { toast.error('Name and price are required'); return; }
    setSaving(true);
    try {
      const payload = { ...form, price: parseFloat(form.price), isVeg: form.veg };
      if (editItem) {
        const res = await menuAPI.update(editItem.id, payload);
        setItems((prev) => prev.map((i) => (i.id === editItem.id ? res.data.data : i)));
        toast.success('Menu item updated!');
      } else {
        const res = await menuAPI.create(restaurantId, payload);
        setItems((prev) => [...prev, res.data.data]);
        toast.success('Menu item added!');
      }
      setShowForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  const toggleAvail = async (item) => {
    try {
      await menuAPI.toggleAvailability(item.id);
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, available: !i.available } : i)));
    } catch { toast.error('Failed to update availability'); }
  };

  const deleteItem = async (id) => {
    if (!window.confirm('Delete this menu item?')) return;
    try {
      await menuAPI.delete(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      toast.success('Item deleted');
    } catch { toast.error('Failed to delete item'); }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800 }}>Menu Management</h1>
        <Button onClick={openAdd}><Plus size={16} /> Add Item</Button>
      </div>

      {/* Modal */}
      {showForm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
        }}>
          <div style={{
            background: '#fff', borderRadius: 20, padding: 32,
            width: '100%', maxWidth: 500, maxHeight: '90vh', overflowY: 'auto',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h3 style={{ fontWeight: 700, fontSize: 18 }}>{editItem ? 'Edit Item' : 'Add Menu Item'}</h3>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280' }}>
                <X size={22} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <Input label="Item Name *" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required placeholder="e.g. Butter Chicken" />
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 6, fontWeight: 500, fontSize: 14, color: '#374151' }}>Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Brief description..."
                  rows={2}
                  style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: 14, outline: 'none', fontFamily: 'inherit', resize: 'vertical', boxSizing: 'border-box' }}
                />
              </div>
              <Input label="Price (₹) *" type="number" min="1" step="0.01" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} required placeholder="e.g. 299" />
              <Input label="Image URL" value={form.imageUrl} onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))} placeholder="https://..." />
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 6, fontWeight: 500, fontSize: 14, color: '#374151' }}>Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: 14, fontFamily: 'inherit', outline: 'none', background: '#fff' }}
                >
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
                </select>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.veg}
                  onChange={(e) => setForm((f) => ({ ...f, veg: e.target.checked }))}
                  style={{ width: 18, height: 18, accentColor: '#16a34a' }}
                />
                <span style={{ fontWeight: 500, color: '#374151', fontSize: 14 }}>
                  🟢 Vegetarian
                </span>
              </label>
              <div style={{ display: 'flex', gap: 10 }}>
                <Button type="button" variant="secondary" onClick={() => setShowForm(false)} style={{ flex: 1, justifyContent: 'center' }}>Cancel</Button>
                <Button type="submit" loading={saving} style={{ flex: 1, justifyContent: 'center' }}>
                  {editItem ? 'Update' : 'Add Item'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grid */}
      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', borderRadius: 16 }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🍽️</div>
          <h3 style={{ fontWeight: 700, marginBottom: 8 }}>No menu items yet</h3>
          <p style={{ color: '#6b7280', marginBottom: 20 }}>Add your first dish to get started!</p>
          <Button onClick={openAdd}><Plus size={16} /> Add First Item</Button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 16 }}>
          {items.map((item) => (
            <div key={item.id} style={{
              background: '#fff', borderRadius: 14, overflow: 'hidden',
              boxShadow: '0 2px 12px rgba(0,0,0,.07)', opacity: item.available ? 1 : 0.65,
            }}>
              <div style={{ height: 130, background: '#f3f4f6', overflow: 'hidden', position: 'relative' }}>
                {item.imageUrl
                  ? <img src={item.imageUrl} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>🍽️</div>
                }
                <span style={{
                  position: 'absolute', top: 8, left: 8, padding: '2px 8px', borderRadius: 20,
                  fontSize: 11, fontWeight: 600,
                  background: item.isVeg ? '#dcfce7' : '#fee2e2',
                  color: item.isVeg ? '#166534' : '#991b1b',
                }}>
                  {item.isVeg ? '🟢 Veg' : '🔴 Non-Veg'}
                </span>
              </div>
              <div style={{ padding: '12px 14px' }}>
                <p style={{ fontWeight: 700, fontSize: 15, marginBottom: 3 }}>{item.name}</p>
                {item.description && (
                  <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 8, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {item.description}
                  </p>
                )}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                  <span style={{ fontWeight: 800, fontSize: 16, color: '#ff5722' }}>₹{item.price}</span>
                  {item.category && (
                    <span style={{ fontSize: 11, background: '#f3f4f6', padding: '2px 8px', borderRadius: 20, color: '#6b7280' }}>
                      {item.category.replace(/_/g, ' ')}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => toggleAvail(item)} style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                    padding: '7px', borderRadius: 8, border: 'none', cursor: 'pointer',
                    fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
                    background: item.available ? '#dcfce7' : '#f3f4f6',
                    color: item.available ? '#166534' : '#6b7280',
                  }}>
                    {item.available ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                    {item.available ? 'Available' : 'Hidden'}
                  </button>
                  <button onClick={() => openEdit(item)} style={{ width: 34, height: 34, border: 'none', background: '#dbeafe', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                    <Edit2 size={14} color="#2563eb" />
                  </button>
                  <button onClick={() => deleteItem(item.id)} style={{ width: 34, height: 34, border: 'none', background: '#fee2e2', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                    <Trash2 size={14} color="#dc2626" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
