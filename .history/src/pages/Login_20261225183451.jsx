import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Seo from "../components/Seo";
import { pageSeo } from "../data/seo";

const inputClass =
  "mt-1.5 w-full rounded-sm border border-line bg-porcelain px-3 py-2.5 text-[13.5px] text-ink placeholder:text-muted/50 focus:border-teal focus:outline-none transition-colors";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // لو المستخدم جاي من صفحة محمية، نرجعه لها بعد الدخول
  const from = location.state?.from?.pathname || "/dashboard";

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await login(email, password);

      if (result.success) {
        navigate(from, { replace: true });
      } else {
        setError(
          result.error || "فشل تسجيل الدخول. تأكد من البريد وكلمة المرور.",
        );
      }
    } catch (err) {
      setError("حدث خطأ غير متوقع. يرجى المحاولة لاحقاً.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-x py-16 lg:py-24">
      <Seo
        title="تسجيل الدخول - Future Medical"
        description="سجل الدخول إلى لوحة تحكم Future Medical لإدارة المنتجات والتصنيفات."
        path="/login"
        noindex
      />

      <div className="mx-auto max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl tracking-[-0.03em] text-ink">
            تسجيل الدخول
          </h1>
          <p className="mt-2 text-[13.5px] text-muted">
            أدخل بياناتك للوصول إلى لوحة التحكم
          </p>
        </div>

        <div className="rounded border border-line bg-paper p-6 lg:p-8">
          {error && (
            <div className="mb-5 rounded-sm border border-sand/40 bg-sand/10 px-3 py-2.5 text-[12.5px] text-sand">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-[13.5px] font-medium text-ink"
              >
                البريد الإلكتروني
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="admin@future-medicale.com"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-[13.5px] font-medium text-ink"
              >
                كلمة المرور
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <Link
                to="/forgot-password"
                className="text-[12.5px] text-teal transition-colors hover:text-teal/80"
              >
                نسيت كلمة المرور؟
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-[13.5px] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
            </button>
          </form>

          <div className="mt-6 text-center text-[13px] text-muted">
            ليس لديك حساب؟{" "}
            <Link
              to="/register"
              className="text-teal transition-colors hover:text-teal/80 font-medium"
            >
              إنشاء حساب جديد
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
