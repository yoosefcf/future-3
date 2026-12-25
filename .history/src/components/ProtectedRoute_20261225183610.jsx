import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // لسه بنحمل بيانات المستخدم
  if (loading) {
    return (
      <section className="page-x py-16 lg:py-24">
        <div className="flex min-h-[50vh] items-center justify-center">
          <p className="text-[13.5px] text-muted">جاري التحميل...</p>
        </div>
      </section>
    );
  }

  // مش مسجل دخول → حوّله لصفحة Login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // مسجل دخول بس مش Admin → حوّله للـ Home
  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  // كل حاجة تمام → اعرض الصفحة
  return children;
}
