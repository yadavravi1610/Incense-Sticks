import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import toast from "react-hot-toast";
import AuthLayout, { AuthButton, AuthField } from "../components/store/AuthLayout";
import { isUserLoggedIn, loginUser, pageAfterLogin, postJson } from "../utils/auth";

const RESEND_SECONDS = 30;

// Signup has two steps:
// 1. "details": name, email, mobile and password -> we ask the backend to email an OTP
// 2. "otp": the shopper types the OTP -> the account is created and they are logged in
const SignupPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const goTo = pageAfterLogin(location);

  const [step, setStep] = useState("details");
  const [form, setForm] = useState({ name: "", email: "", mobile_no: "", password: "", confirm_password: "" });
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  // Resend is allowed again RESEND_SECONDS after the last OTP was sent.
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const secondsLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));

  useEffect(() => {
    if (step !== "otp") return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [step]);

  if (isUserLoggedIn() && !done) {
    return <Navigate to={goTo} replace />;
  }

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const sendOtp = async () => {
    setBusy(true);
    const result = await postJson("/api/user/generate-otp", { email: form.email.trim() });
    setBusy(false);

    if (!result.success) {
      toast.error(result.message);
      return false;
    }
    toast.success(`OTP sent to ${form.email.trim()}`);
    setResendAt(Date.now() + RESEND_SECONDS * 1000);
    setNow(Date.now());
    return true;
  };

  const handleDetailsSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      toast.error("Passwords do not match");
      return;
    }
    if (await sendOtp()) {
      setOtp("");
      setStep("otp");
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const details = { ...form, name: form.name.trim(), email: form.email.trim(), OTP: otp };
    const created = await postJson("/api/user/create-new-user", details);
    if (!created.success) {
      setBusy(false);
      toast.error(created.message);
      return;
    }

    // Account is ready: log in straight away so the shopper doesn't type the password again.
    setDone(true);
    const login = await loginUser(details.email, details.password);
    setBusy(false);
    if (login.success) {
      toast.success(`Welcome, ${details.name.split(" ")[0]}!`);
      navigate(goTo, { replace: true });
    } else {
      toast.success("Account created. Please login.");
      navigate("/login", { replace: true, state: location.state });
    }
  };

  if (step === "otp") {
    return (
      <AuthLayout
        title="Verify your email"
        subtitle={
          <>
            We sent a 6-digit code to <span className="font-medium text-ink/80">{form.email.trim()}</span>. It is
            valid for 10 minutes.
          </>
        }
        footer={
          <button
            type="button"
            onClick={() => setStep("details")}
            className="font-medium text-maroon hover:text-saffron-dark"
          >
            ← Change details
          </button>
        }
      >
        <form onSubmit={handleOtpSubmit} className="space-y-5">
          <AuthField
            label="OTP"
            id="otp"
            name="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            pattern="\d{6}"
            maxLength={6}
            title="Enter the 6-digit code"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="••••••"
          />
          <AuthButton type="submit" disabled={busy || otp.length !== 6}>
            {busy ? "Creating account…" : "Verify & create account"}
          </AuthButton>
          <p className="text-center text-sm text-ink/60">
            Didn&apos;t get it? Check spam, or{" "}
            {secondsLeft > 0 ? (
              <span>resend in {secondsLeft}s</span>
            ) : (
              <button
                type="button"
                onClick={sendOtp}
                disabled={busy}
                className="font-medium text-maroon hover:text-saffron-dark disabled:opacity-60"
              >
                resend OTP
              </button>
            )}
          </p>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create account"
      subtitle="Sign up with your email. We'll send you a code to verify it."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" state={location.state} className="font-medium text-maroon hover:text-saffron-dark">
            Login
          </Link>
        </>
      }
    >
      <form onSubmit={handleDetailsSubmit} className="space-y-5">
        <AuthField
          label="Full name"
          id="name"
          name="name"
          autoComplete="name"
          required
          minLength={2}
          maxLength={50}
          value={form.name}
          onChange={handleChange}
          placeholder="Your name"
        />
        <div className="grid gap-5 sm:grid-cols-2">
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
          <AuthField
            label="Mobile number"
            id="mobile_no"
            name="mobile_no"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            required
            pattern="\d{10}"
            maxLength={10}
            title="Enter a 10-digit mobile number"
            value={form.mobile_no}
            onChange={(e) => setForm((prev) => ({ ...prev, mobile_no: e.target.value.replace(/\D/g, "") }))}
            placeholder="10-digit number"
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <AuthField
            label="Password"
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={6}
            maxLength={26}
            value={form.password}
            onChange={handleChange}
            hint="6 to 26 characters"
          />
          <AuthField
            label="Confirm password"
            id="confirm_password"
            name="confirm_password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={6}
            maxLength={26}
            value={form.confirm_password}
            onChange={handleChange}
          />
        </div>
        <label className="flex w-fit cursor-pointer items-center gap-2 text-xs text-ink/60">
          <input
            type="checkbox"
            checked={showPassword}
            onChange={(e) => setShowPassword(e.target.checked)}
            className="accent-maroon"
          />
          Show passwords
        </label>
        <AuthButton type="submit" disabled={busy}>
          {busy ? "Sending OTP…" : "Send OTP"}
        </AuthButton>
      </form>
    </AuthLayout>
  );
};

export default SignupPage;
