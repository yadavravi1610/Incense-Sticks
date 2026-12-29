import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import toast from "react-hot-toast";
import AuthLayout, { AuthButton, AuthField } from "../components/store/AuthLayout";
import { isUserLoggedIn, loginUser, pageAfterLogin } from "../utils/auth";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const goTo = pageAfterLogin(location);

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (isUserLoggedIn() && !submitting) {
    return <Navigate to={goTo} replace />;
  }

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await loginUser(form.email.trim(), form.password);
    if (result.success) {
      toast.success("Welcome back!");
      navigate(goTo, { replace: true });
    } else {
      setSubmitting(false);
      toast.error(result.message);
    }
  };

  return (
    <AuthLayout
      title="Login"
      subtitle="Welcome back! Login to see your cart and orders."
      footer={
        <>
          New here?{" "}
          <Link to="/signup" state={location.state} className="font-medium text-maroon hover:text-saffron-dark">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthField
          label="Email"
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
        />
        <div>
          <AuthField
            label="Password"
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            minLength={6}
            value={form.password}
            onChange={handleChange}
            placeholder="Your password"
          />
          <label className="mt-2 flex w-fit cursor-pointer items-center gap-2 text-xs text-ink/60">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              className="accent-maroon"
            />
            Show password
          </label>
        </div>
        <AuthButton type="submit" disabled={submitting}>
          {submitting ? "Logging in…" : "Login"}
        </AuthButton>
      </form>
    </AuthLayout>
  );
};

export default LoginPage;
