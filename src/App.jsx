import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Brands from './pages/Brands';
import Catalog from './pages/Catalog';
import Catalogues from './pages/Catalogues';
import Product from './pages/Product';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import Dashboard from './pages/Dashboard';
import Register from './pages/Register';
import SignIn from './pages/SignIn';
import Account from './pages/Account';
import VerifyEmail from './pages/VerifyEmail';
import ResetPassword from './pages/ResetPassword';
import ForgotPassword from './pages/ForgotPassword';
import Cart from './pages/Cart';
import { DashboardGate, DashboardLogin } from './pages/DashboardAccess';
import { SessionProvider } from './lib/session';
import { CartProvider } from './lib/cart';

function LegacyProduct() {
  const { slug } = useParams();
  return <Navigate to={`/products/${encodeURIComponent(slug)}`} replace />;
}

export default function App() {
  return (
    <SessionProvider>
      <CartProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="official-brands" element={<Brands />} />
          <Route path="products" element={<Catalog />} />
          <Route path="products/:reference" element={<Product />} />
          <Route path="catalogs" element={<Catalogues />} />
          <Route path="catalogues" element={<Navigate to="/catalogs" replace />} />
          <Route path="catalogs/:slug" element={<LegacyProduct />} />
          <Route path="contact" element={<Contact />} />
          <Route path="cart" element={<Cart />} />
          <Route path="register" element={<Register />} />
          <Route path="login" element={<SignIn />} />
          <Route path="account" element={<Account />} />
          <Route path="verify-email/:token" element={<VerifyEmail />} />
          <Route path="reset-password/:token" element={<ResetPassword />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="dashboard" element={<DashboardGate><Dashboard /></DashboardGate>} />
          <Route path="dashboard/login" element={<DashboardLogin />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      </CartProvider>
    </SessionProvider>
  );
}
