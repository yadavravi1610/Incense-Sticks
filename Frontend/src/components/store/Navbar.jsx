import { useState, useSyncExternalStore } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router";
import toast, { Toaster } from "react-hot-toast";
import LogoutOutlined from "@mui/icons-material/LogoutOutlined";
import { isUserLoggedIn, logoutUser, subscribeToAuth } from "../../utils/auth";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import ShoppingBagOutlined from "@mui/icons-material/ShoppingBagOutlined";
import PersonOutline from "@mui/icons-material/PersonOutlined";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];


const Navbar = ({ cartCount = 0 }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const [search, setSearch] = useState(urlSearch);
  const [menuOpen, setMenuOpen] = useState(false);

  // Keep the box in step with the URL: on /shop?search=rose it shows "rose",
  // and it empties when the search is removed.
  const [lastUrlSearch, setLastUrlSearch] = useState(urlSearch);
  if (urlSearch !== lastUrlSearch) {
    setLastUrlSearch(urlSearch);
    setSearch(urlSearch);
  }
  const location = useLocation();
  const isLoggedIn = useSyncExternalStore(subscribeToAuth, isUserLoggedIn);
  // After login, come back to the page the shopper was on
  const loginState = { from: location.pathname + location.search };

  const handleLogout = () => {
    logoutUser();
    setMenuOpen(false);
    toast.success("You have been logged out");
    navigate("/");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const text = search.trim();
    if (!text) return;
    setMenuOpen(false);
    navigate(`/shop?search=${encodeURIComponent(text)}`);
  };

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? "text-maroon" : "text-ink/70 hover:text-maroon"
    }`;

  const searchForm = (
    <form onSubmit={handleSearch} className="relative w-full">
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search agarbatti, dhoop, fragrance..."
        className="w-full rounded-full border border-sand bg-white py-2.5 pl-5 pr-12 text-sm text-ink outline-none placeholder:text-ink/40 focus:border-saffron focus:ring-2 focus:ring-saffron/20"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-maroon text-white hover:bg-maroon-dark"
      >
        <SearchOutlined fontSize="small" />
      </button>
    </form>
  );

  return (
    <>
      
      <Toaster position="top-center" />
      <header className="sticky top-0 z-40 border-b border-sand/70 bg-cream/95 font-body backdrop-blur">
        {/* Thin offer line on top */}
        <div className="bg-maroon px-4 py-1.5 text-center text-xs tracking-wide text-cream">
          Pure fragrances for every prayer &middot; Secure payments with Razorpay
        </div>

        <nav className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 md:gap-8 md:px-6">
          {/* Logo */}
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-maroon font-heading text-lg font-bold text-saffron">
              R
            </span>
            <span className="font-heading text-xl font-bold leading-none text-maroon">
              Ravi
              <span className="block text-[10px] font-body font-medium uppercase tracking-[0.25em] text-saffron">
                Incense Sticks
              </span>
            </span>
          </Link>

          {/* Links (desktop) */}
          <ul className="hidden items-center gap-6 lg:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end className={linkClass}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Search (desktop) */}
          <div className="ml-auto hidden max-w-md flex-1 md:block">{searchForm}</div>

          {/* Icons */}
          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <Link
              to={isLoggedIn ? "/my-orders" : "/login"}
              state={isLoggedIn ? undefined : loginState}
              aria-label={isLoggedIn ? "My account" : "Login"}
              className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-ink/80 hover:bg-sand/50 hover:text-maroon"
            >
              <PersonOutline fontSize="small" />
              <span className="hidden sm:inline">{isLoggedIn ? "Account" : "Login"}</span>
            </Link>

            {isLoggedIn && (
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Logout"
                title="Logout"
                className="hidden h-10 w-10 items-center justify-center rounded-full text-ink/80 hover:bg-sand/50 hover:text-maroon lg:flex"
              >
                <LogoutOutlined fontSize="small" />
              </button>
            )}

            <Link
              to="/cart"
              aria-label="Cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink/80 hover:bg-sand/50 hover:text-maroon"
            >
              <ShoppingBagOutlined fontSize="small" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-saffron px-1 text-[10px] font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              aria-label="Menu"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-ink/80 hover:bg-sand/50 lg:hidden"
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </nav>

        {/* Search (mobile) */}
        <div className="px-4 pb-3 md:hidden">{searchForm}</div>

        {/* Menu (mobile) */}
        {menuOpen && (
          <ul className="border-t border-sand/70 bg-cream px-4 py-2 lg:hidden">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive ? "bg-sand/50 text-maroon" : "text-ink/80"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
            <li className="mt-1 border-t border-sand/70 pt-1">
              {isLoggedIn ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/80"
                >
                  <LogoutOutlined fontSize="small" /> Logout
                </button>
              ) : (
                <Link
                  to="/signup"
                  state={loginState}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-ink/80"
                >
                  Create an account
                </Link>
              )}
            </li>
          </ul>
        )}
      </header>
    </>
  );
};

export default Navbar;
