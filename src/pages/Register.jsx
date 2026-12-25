import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Seo from "../components/Seo";

const inputClass =
  "mt-1.5 w-full rounded-sm border border-line bg-porcelain px-3 py-2.5 text-[13.5px] text-ink placeholder:text-muted/50 focus:border-teal focus:outline-none transition-colors";

export default function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    // Validation بسيط
    if (formData.password.length < 8) {
      setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل.");
      return;
    }

    setLoading(true);

    try {
      const result = await register(
        formData.name,
        formData.email,
        formData.password,
        formData.phone || null,
      );

      if (result.success) {
        navigate("/dashboard", { replace: true });
      } else {
        setError(result.error || "فشل إنشاء الحساب. يرجى المحاولة مرة أخرى.");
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
        title="إنشاء حساب - Future Medical"
        description="أنشئ حسابك في Future Medical للوصول إلى لوحة التحكم."
        path="/register"
        noindex
      />

      <div className="mx-auto max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl tracking-[-0.03em] text-ink">
            إنشاء حساب جديد
          </h1>
          <p className="mt-2 text-[13.5px] text-muted">
            أدخل بياناتك لإنشاء حساب جديد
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
                htmlFor="name"
                className="block text-[13.5px] font-medium text-ink"
              >
                الاسم الكامل
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className={inputClass}
                placeholder="محمد أحمد"
                required
                autoComplete="name"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-[13.5px] font-medium text-ink"
              >
                البريد الإلكتروني
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className={inputClass}
                placeholder="admin@future-medicale.com"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-[13.5px] font-medium text-ink"
              >
                رقم الهاتف <span className="text-muted">(اختياري)</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                className={inputClass}
                placeholder="+201012345678"
                autoComplete="tel"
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
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                className={inputClass}
                placeholder="8 أحرف على الأقل"
                required
                autoComplete="new-password"
                minLength={8}
              />
              <p className="mt-1 text-[11px] text-muted/80">
                يجب أن تكون كلمة المرور 8 أحرف على الأقل
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-[13.5px] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "جاري إنشاء الحساب..." : "إنشاء حساب"}
            </button>
          </form>

          <div className="mt-6 text-center text-[13px] text-muted">
            لديك حساب بالفعل؟{" "}
            <Link
              to="/login"
              className="text-teal transition-colors hover:text-teal/80 font-medium"
            >
              تسجيل الدخول
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
