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

function LegacyProduct() {
  const { slug } = useParams();
  return <Navigate to={`/products/${encodeURIComponent(slug)}`} replace />;
}

export default function App() {
  return (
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
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
