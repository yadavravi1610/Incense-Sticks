import { Link } from "react-router";
import Navbar from "./Navbar";
import Footer from "./Footer";

// Shared frame for the login and signup pages: a brand panel next to the form.
const AuthLayout = ({ title, subtitle, children, footer }) => (
  <div className="min-h-screen bg-cream font-body text-ink">
    <Navbar />

    <main className="mx-auto max-w-5xl px-4 py-10 md:px-6 md:py-16">
      <div className="grid overflow-hidden rounded-3xl border border-sand/70 bg-white shadow-sm md:grid-cols-[2fr_3fr]">
        {/* Brand panel */}
        <div className="relative hidden flex-col justify-between bg-maroon p-10 text-cream md:flex">
          <div>
            <Link to="/" className="font-heading text-2xl font-bold">
              Ravi <span className="text-saffron">Incense</span>
            </Link>
            <p className="mt-8 font-heading text-3xl font-semibold leading-snug">
              Fragrances for every prayer.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-cream/75">
              Save your cart, check out faster and keep track of every order in one place.
            </p>
          </div>
          <div className="mt-10 h-px w-16 bg-saffron" />
        </div>

        {/* Form */}
        <div className="p-6 sm:p-10">
          <h1 className="font-heading text-3xl font-bold text-maroon">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-ink/60">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-center text-sm text-ink/60">{footer}</div>}
        </div>
      </div>
    </main>

    <Footer />
  </div>
);

// Label + input used by both forms.
export const AuthField = ({ label, id, hint, ...inputProps }) => (
  <div>
    <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink/80">
      {label}
    </label>
    <input
      id={id}
      {...inputProps}
      className="w-full rounded-xl border border-sand bg-cream/40 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-ink/35 focus:border-saffron focus:bg-white focus:ring-2 focus:ring-saffron/20"
    />
    {hint && <p className="mt-1 text-xs text-ink/45">{hint}</p>}
  </div>
);

export const AuthButton = ({ children, ...buttonProps }) => (
  <button
    {...buttonProps}
    className="w-full rounded-full bg-maroon py-3 font-medium text-white transition hover:bg-maroon-dark disabled:cursor-not-allowed disabled:opacity-60"
  >
    {children}
  </button>
);

export default AuthLayout;
