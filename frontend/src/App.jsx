import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';

// Layouts
import MainLayout from './components/layout/MainLayout';
import DashboardLayout from './components/layout/DashboardLayout';

// Auth pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Customer pages
import HomePage from './pages/customer/HomePage';
import RestaurantPage from './pages/customer/RestaurantPage';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrderTrackingPage from './pages/customer/OrderTrackingPage';
import OrderHistoryPage from './pages/customer/OrderHistoryPage';
import ProfilePage from './pages/customer/ProfilePage';

// Restaurant Owner pages
import RestaurantDashboard from './pages/restaurant/RestaurantDashboard';
import ManageMenu from './pages/restaurant/ManageMenu';
import RestaurantOrders from './pages/restaurant/RestaurantOrders';
import RestaurantSetup from './pages/restaurant/RestaurantSetup';

// Delivery pages
import DeliveryDashboard from './pages/delivery/DeliveryDashboard';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminRestaurants from './pages/admin/AdminRestaurants';
import AdminOrders from './pages/admin/AdminOrders';

// ── Route Guard ───────────────────────────────────────────────────────────────
function PrivateRoute({ children, roles }) {
  const { user, token } = useSelector((s) => s.auth);
  if (!token || !user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: { fontFamily: 'Inter, sans-serif', fontSize: '14px' },
        }}
      />
      <Routes>
        {/* ── Auth ── */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* ── Customer (public + auth) ── */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/restaurant/:id" element={<RestaurantPage />} />
          <Route
            path="/cart"
            element={
              <PrivateRoute roles={['CUSTOMER']}>
                <CartPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <PrivateRoute roles={['CUSTOMER']}>
                <CheckoutPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/order/:id/track"
            element={
              <PrivateRoute roles={['CUSTOMER']}>
                <OrderTrackingPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <PrivateRoute roles={['CUSTOMER']}>
                <OrderHistoryPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <ProfilePage />
              </PrivateRoute>
            }
          />
        </Route>

        {/* ── Restaurant Owner ── */}
        <Route
          path="/restaurant-dashboard"
          element={
            <PrivateRoute roles={['RESTAURANT_OWNER']}>
              <DashboardLayout role="restaurant" />
            </PrivateRoute>
          }
        >
          <Route index element={<RestaurantDashboard />} />
          <Route path="menu" element={<ManageMenu />} />
          <Route path="orders" element={<RestaurantOrders />} />
          <Route path="setup" element={<RestaurantSetup />} />
        </Route>

        {/* ── Delivery Partner ── */}
        <Route
          path="/delivery-dashboard"
          element={
            <PrivateRoute roles={['DELIVERY_PARTNER']}>
              <DashboardLayout role="delivery" />
            </PrivateRoute>
          }
        >
          <Route index element={<DeliveryDashboard />} />
        </Route>

        {/* ── Admin ── */}
        <Route
          path="/admin"
          element={
            <PrivateRoute roles={['ADMIN']}>
              <DashboardLayout role="admin" />
            </PrivateRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="restaurants" element={<AdminRestaurants />} />
          <Route path="orders" element={<AdminOrders />} />
        </Route>

        {/* ── Catch-all ── */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
