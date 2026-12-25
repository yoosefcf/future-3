import { Navigate, Route, Routes, useParams } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Home from "./pages/Home";
import About from "./pages/About";
import Brands from "./pages/Brands";
import Catalog from "./pages/Catalog";
import Catalogues from "./pages/Catalogues";
import Product from "./pages/Product";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";

function LegacyProduct() {
  const { slug } = useParams();
  return <Navigate to={`/products/${encodeURIComponent(slug)}`} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* الصفحات العامة */}
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="official-brands" element={<Brands />} />
        <Route path="products" element={<Catalog />} />
        <Route path="products/:reference" element={<Product />} />
        <Route path="catalogs" element={<Catalogues />} />
        <Route
          path="catalogues"
          element={<Navigate to="/catalogs" replace />}
        />
        <Route path="catalogs/:slug" element={<LegacyProduct />} />
        <Route path="contact" element={<Contact />} />

        {/* 🔥 صفحات Auth (بدون Layout - هنعملهم في الخطوة الجاية) */}
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        {/* 🔥 Dashboard محمي - Admin فقط */}
        <Route
          path="dashboard"
          element={
            <ProtectedRoute adminOnly>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
