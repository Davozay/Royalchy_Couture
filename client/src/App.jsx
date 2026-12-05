import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { CurrencyProvider } from './context/CurrencyContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import PromoModal from './components/PromoModal';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import Bespoke from './pages/Bespoke';
import Atelier from './pages/Atelier';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import PaymentCallback from './pages/PaymentCallback';
import { Login, Register } from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Protected({ children, adminOnly }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();
  if (loading) {
    return <div className="center-page"><div><div className="spinner" /></div></div>;
  }
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

function GuestOnly({ children }) {
  const { user, loading, isAdmin } = useAuth();
  if (loading) {
    return <div className="center-page"><div><div className="spinner" /></div></div>;
  }
  if (user) return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />;
  return children;
}

function RoutedViews() {
  const location = useLocation();
  const reduce = useReducedMotion();
  return (
    <ErrorBoundary resetKey={location.pathname}>
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
          transition={{ duration: 0.32, ease: [0.2, 0.6, 0.2, 1] }}
        >
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/bespoke" element={<Bespoke />} />
            <Route path="/atelier" element={<Atelier />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
            <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
            <Route path="/checkout" element={<Protected><Checkout /></Protected>} />
            <Route path="/payment/callback" element={<Protected><PaymentCallback /></Protected>} />
            <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
            <Route path="/admin" element={<Protected adminOnly><Admin /></Protected>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <CurrencyProvider>
        <BrowserRouter>
          <ScrollToTop />
          <PromoModal />
          <Toaster
            position="top-center"
            toastOptions={{
              style: { background: '#161310', color: '#f6f1e6', border: '1px solid rgba(201,162,75,0.4)' },
            }}
          />
          <Navbar />
          <main style={{ minHeight: '80svh' }}>
            <RoutedViews />
          </main>
          <Footer />
        </BrowserRouter>
        </CurrencyProvider>
      </CartProvider>
    </AuthProvider>
  );
}
