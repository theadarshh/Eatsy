import api from './axios';

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const userAPI = {
  getMe:    ()     => api.get('/users/me'),
  updateMe: (data) => api.put('/users/me', data),
};

// ── Restaurants ───────────────────────────────────────────────────────────────
export const restaurantAPI = {
  getAll:          (search) => api.get('/restaurants', { params: search ? { search } : {} }),
  getById:         (id)     => api.get(`/restaurants/${id}`),
  getMyRestaurant: ()       => api.get('/restaurants/my'),
  create:          (data)   => api.post('/restaurants', data),
  update:          (id, data) => api.put(`/restaurants/${id}`, data),
  toggleOpen:      (id)     => api.patch(`/restaurants/${id}/toggle-open`),
};

// ── Menu ──────────────────────────────────────────────────────────────────────
export const menuAPI = {
  getByRestaurant:    (restaurantId)       => api.get(`/menu/restaurant/${restaurantId}`),
  getById:            (id)                 => api.get(`/menu/${id}`),
  create:             (restaurantId, data) => api.post(`/menu/restaurant/${restaurantId}`, data),
  update:             (id, data)           => api.put(`/menu/${id}`, data),
  toggleAvailability: (id)                 => api.patch(`/menu/${id}/toggle-availability`),
  delete:             (id)                 => api.delete(`/menu/${id}`),
};

// ── Cart ──────────────────────────────────────────────────────────────────────
export const cartAPI = {
  getCart:    ()                      => api.get('/cart'),
  addItem:    (data)                  => api.post('/cart/add', data),
  updateItem: (cartItemId, quantity)  => api.put(`/cart/item/${cartItemId}`, { quantity }),
  clearCart:  ()                      => api.delete('/cart/clear'),
};

// ── Orders ────────────────────────────────────────────────────────────────────
export const orderAPI = {
  placeOrder:          (data)          => api.post('/orders', data),
  getMyOrders:         ()              => api.get('/orders'),
  getOrder:            (id)            => api.get(`/orders/${id}`),
  cancelOrder:         (id, reason)    => api.patch(`/orders/${id}/cancel`, { reason }),
  updateStatus:        (id, status)    => api.patch(`/orders/${id}/status`, { status }),
  getRestaurantOrders: (restaurantId)  => api.get(`/orders/restaurant/${restaurantId}`),
  getMyDeliveries:     ()              => api.get('/orders/my-deliveries'),
};

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getStats:          ()                       => api.get('/admin/stats'),
  getUsers:          ()                       => api.get('/admin/users'),
  toggleUser:        (id)                     => api.patch(`/admin/users/${id}/toggle-active`),
  getRestaurants:    ()                       => api.get('/admin/restaurants'),
  toggleRestaurant:  (id)                     => api.patch(`/admin/restaurants/${id}/toggle-active`),
  getOrders:         ()                       => api.get('/admin/orders'),
  getDeliveryPartners: ()                     => api.get('/admin/delivery-partners'),
  assignPartner:     (orderId, partnerId)     => api.patch(`/admin/orders/${orderId}/assign/${partnerId}`),
};

// ── Payment ───────────────────────────────────────────────────────────────────
export const paymentAPI = {
  createOrder:   (orderId) => api.post(`/payment/create-order/${orderId}`),
  verifyPayment: (data)    => api.post('/payment/verify', data),
};
