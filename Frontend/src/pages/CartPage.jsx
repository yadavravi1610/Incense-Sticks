import { useEffect, useState, useSyncExternalStore } from "react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";
import Add from "@mui/icons-material/Add";
import Remove from "@mui/icons-material/Remove";
import DeleteOutlined from "@mui/icons-material/DeleteOutlined";
import LocalFloristOutlined from "@mui/icons-material/LocalFloristOutlined";
import ShoppingBagOutlined from "@mui/icons-material/ShoppingBagOutlined";
import LocalOfferOutlined from "@mui/icons-material/LocalOfferOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";
import Navbar from "../components/store/Navbar";
import Footer from "../components/store/Footer";
import { isUserLoggedIn, subscribeToAuth } from "../utils/auth";
import {
  checkCoupon,
  couponDiscount,
  formatRupees,
  getCartItems,
  removeFromCart,
  updateCartQuantity,
} from "../utils/cart";

const MAX_QUANTITY = 10; // same limit as the product page

// Loads the cart once. status is "loading", "ready" or "error".
const useCart = () => {
  const [state, setState] = useState({ status: "loading", items: [], message: "" });

  useEffect(() => {
    let cancelled = false;
    getCartItems().then((result) => {
      if (cancelled) return;
      setState(
        result.success
          ? { status: "ready", items: result.data, message: "" }
          : { status: "error", items: [], message: result.message },
      );
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const setItems = (update) => setState((prev) => ({ ...prev, items: update(prev.items) }));
  return { ...state, setItems };
};

const CartPage = () => {
  const loggedIn = useSyncExternalStore(subscribeToAuth, isUserLoggedIn);

  return (
    <div className="min-h-screen bg-cream font-body text-ink">
      {loggedIn ? (
        <Cart />
      ) : (
        <>
          <Navbar />
          <main className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10">
            <EmptyState
              title="Login to see your cart"
              text="Your cart is saved with your account. Login to see the items you added."
              to="/login"
              state={{ from: "/cart" }}
              button="Login"
            />
          </main>
        </>
      )}
      <Footer />
    </div>
  );
};

const Cart = () => {
  const navigate = useNavigate();
  const { status, items, message, setItems } = useCart();
  const [busyId, setBusyId] = useState(null); // product whose quantity is being saved
  const [coupon, setCoupon] = useState(null);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.product_price * item.quantity, 0);
  const mrpTotal = items.reduce(
    (sum, item) => sum + Math.max(item.product_id.mrp || 0, item.product_price) * item.quantity,
    0,
  );
  const mrpSavings = mrpTotal - subtotal;
  const discount = couponDiscount(coupon, subtotal);
  const total = subtotal - discount;

  // Items the shopper must fix before paying
  const hasProblem = items.some((item) => item.quantity > item.product_id.stock);

  const changeQuantity = async (item, quantity) => {
    const productId = item.product_id._id;
    setBusyId(productId);
    const result = await updateCartQuantity(productId, quantity);
    setBusyId(null);
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    setItems((list) => list.map((i) => (i._id === item._id ? { ...i, quantity } : i)));
  };

  const removeItem = async (item) => {
    const productId = item.product_id._id;
    setBusyId(productId);
    const result = await removeFromCart(productId);
    setBusyId(null);
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    toast.success("Removed from cart");
    setItems((list) => list.filter((i) => i._id !== item._id));
    if (items.length === 1) setCoupon(null);
  };

  const goToCheckout = () => {
    navigate("/checkout", { state: { couponCode: coupon?.coupon_code } });
  };

  return (
    <>
      <Navbar cartCount={itemCount} />

      <main className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10">
        <h1 className="font-heading text-3xl font-bold text-maroon md:text-4xl">Your cart</h1>
        {status === "ready" && items.length > 0 && (
          <p className="mt-1 text-sm text-ink/55">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </p>
        )}

        {status === "loading" ? (
          <CartSkeleton />
        ) : status === "error" ? (
          <EmptyState
            title="Could not load your cart"
            text={message}
            onClick={() => window.location.reload()}
            button="Try again"
          />
        ) : items.length === 0 ? (
          <EmptyState
            title="Your cart is empty"
            text="Find a fragrance you love and add it to your cart."
            to="/shop"
            button="Browse products"
          />
        ) : (
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_360px] lg:gap-8">
            <ul className="space-y-4">
              {items.map((item) => (
                <CartItem
                  key={item._id}
                  item={item}
                  busy={busyId === item.product_id._id}
                  onChangeQuantity={(quantity) => changeQuantity(item, quantity)}
                  onRemove={() => removeItem(item)}
                />
              ))}
            </ul>

            <aside className="rounded-3xl border border-sand/60 bg-white p-5 md:p-6 lg:sticky lg:top-24">
              <h2 className="font-heading text-xl font-semibold text-maroon">Order summary</h2>

              <CouponBox coupon={coupon} onApply={setCoupon} />

              <dl className="mt-5 space-y-3 text-sm">
                <SummaryRow label={`MRP (${itemCount} ${itemCount === 1 ? "item" : "items"})`} value={`₹${formatRupees(mrpTotal)}`} />
                {mrpSavings > 0 && (
                  <SummaryRow label="Discount on MRP" value={`− ₹${formatRupees(mrpSavings)}`} green />
                )}
                {coupon && (
                  <SummaryRow label={`Coupon (${coupon.coupon_code})`} value={`− ₹${formatRupees(discount)}`} green />
                )}
                <SummaryRow label="Delivery" value="Free" green />
                <div className="flex items-baseline justify-between border-t border-sand/60 pt-3">
                  <dt className="font-semibold">Total</dt>
                  <dd className="text-2xl font-semibold text-maroon">₹{formatRupees(total)}</dd>
                </div>
              </dl>

              {mrpSavings + discount > 0 && (
                <p className="mt-3 rounded-xl bg-green-50 px-3 py-2 text-center text-sm font-medium text-green-800">
                  You save ₹{formatRupees(mrpSavings + discount)} on this order
                </p>
              )}

              {hasProblem && (
                <p className="mt-3 text-sm text-red-700">
                  Some items are not available in the quantity you chose. Please change them to continue.
                </p>
              )}

              <button
                type="button"
                onClick={goToCheckout}
                disabled={hasProblem || busyId !== null}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-maroon font-medium text-white transition hover:bg-maroon-dark disabled:opacity-50"
              >
                <LockOutlined fontSize="small" /> Proceed to checkout
              </button>
              <Link
                to="/shop"
                className="mt-3 block text-center text-sm font-medium text-saffron-dark hover:text-maroon"
              >
                ← Continue shopping
              </Link>
            </aside>
          </div>
        )}
      </main>
    </>
  );
};

const CartItem = ({ item, busy, onChangeQuantity, onRemove }) => {
  const product = item.product_id;
  const [imageFailed, setImageFailed] = useState(false);

  const outOfStock = product.stock <= 0;
  const tooMany = !outOfStock && item.quantity > product.stock;
  // Let the shopper go down from a quantity above the limit, but not up
  const maxQuantity = Math.min(product.stock, MAX_QUANTITY);
  // With more than the stock in the cart, − goes straight to the stock, since the server refuses anything above it
  const lowerQuantity = tooMany ? product.stock : item.quantity - 1;
  const mrp = product.mrp > item.product_price ? product.mrp : null;

  return (
    <li className="flex gap-4 rounded-3xl border border-sand/60 bg-white p-3 md:p-4">
      <Link
        to={`/product/${product._id}`}
        className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-cream md:h-28 md:w-28"
      >
        {imageFailed || !item.product_image ? (
          <div className="flex h-full w-full items-center justify-center text-sand">
            <LocalFloristOutlined fontSize="large" />
          </div>
        ) : (
          <img
            src={item.product_image}
            alt={item.product_name}
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover"
          />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wider text-saffron-dark">{product.category}</p>
            <Link
              to={`/product/${product._id}`}
              className="mt-0.5 line-clamp-2 font-medium leading-snug text-ink hover:text-maroon"
            >
              {item.product_name}
            </Link>
          </div>
          <button
            type="button"
            onClick={onRemove}
            disabled={busy}
            aria-label={`Remove ${item.product_name}`}
            className="-mr-1 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink/40 transition hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
          >
            <DeleteOutlined fontSize="small" />
          </button>
        </div>

        <p className="mt-1 text-sm">
          <span className="font-semibold text-maroon">₹{formatRupees(item.product_price)}</span>
          {mrp && <span className="ml-2 text-ink/40 line-through">₹{formatRupees(mrp)}</span>}
        </p>

        {(outOfStock || tooMany) && (
          <p className="mt-1 text-xs font-medium text-red-700">
            {outOfStock ? "Out of stock — please remove this item" : `Only ${product.stock} left — lower the quantity`}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
          <div className="flex items-center rounded-full border border-sand">
            <button
              type="button"
              onClick={() => onChangeQuantity(lowerQuantity)}
              disabled={busy || outOfStock || item.quantity <= 1}
              aria-label="Decrease quantity"
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink/70 transition hover:text-maroon disabled:text-ink/20"
            >
              <Remove fontSize="small" />
            </button>
            <span className="w-8 text-center text-sm font-medium" aria-live="polite">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => onChangeQuantity(item.quantity + 1)}
              disabled={busy || outOfStock || item.quantity >= maxQuantity}
              aria-label="Increase quantity"
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink/70 transition hover:text-maroon disabled:text-ink/20"
            >
              <Add fontSize="small" />
            </button>
          </div>
          <p className="font-semibold text-ink">₹{formatRupees(item.product_price * item.quantity)}</p>
        </div>
      </div>
    </li>
  );
};

const CouponBox = ({ coupon, onApply }) => {
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);

  const apply = async (e) => {
    e.preventDefault();
    const text = code.trim();
    if (!text) return;
    setChecking(true);
    const result = await checkCoupon(text);
    setChecking(false);
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    onApply(result.data);
    setCode("");
    toast.success(`Coupon ${result.data.coupon_code} applied`);
  };

  if (coupon) {
    return (
      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-dashed border-green-600/50 bg-green-50 px-4 py-3">
        <p className="min-w-0 text-sm">
          <LocalOfferOutlined fontSize="small" className="mr-1 text-green-700" />
          <span className="font-semibold text-green-800">{coupon.coupon_code}</span>
          <span className="text-green-800/80">
            {" "}
            · {coupon.discount_percent}% off, up to ₹{formatRupees(coupon.maximum_discount)}
          </span>
        </p>
        <button
          type="button"
          onClick={() => onApply(null)}
          className="shrink-0 text-sm font-medium text-red-700 hover:underline"
        >
          Remove
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={apply} className="mt-4 flex gap-2">
      <label htmlFor="coupon" className="sr-only">
        Coupon code
      </label>
      <input
        id="coupon"
        type="text"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Coupon code"
        className="min-w-0 flex-1 rounded-full border border-sand bg-white px-4 py-2.5 text-sm outline-none placeholder:text-ink/40 focus:border-saffron focus:ring-2 focus:ring-saffron/20"
      />
      <button
        type="submit"
        disabled={checking || !code.trim()}
        className="rounded-full bg-saffron px-5 text-sm font-medium text-white transition hover:bg-saffron-dark disabled:opacity-50"
      >
        {checking ? "Checking…" : "Apply"}
      </button>
    </form>
  );
};

const SummaryRow = ({ label, value, green }) => (
  <div className="flex justify-between gap-4">
    <dt className="text-ink/60">{label}</dt>
    <dd className={`font-medium ${green ? "text-green-700" : "text-ink"}`}>{value}</dd>
  </div>
);

const EmptyState = ({ title, text, to, state, onClick, button }) => (
  <div className="mt-6 flex flex-col items-center rounded-3xl border border-sand/60 bg-white px-6 py-16 text-center">
    <ShoppingBagOutlined sx={{ fontSize: 56 }} className="text-sand" />
    <h2 className="mt-4 font-heading text-2xl font-bold text-maroon">{title}</h2>
    <p className="mt-2 max-w-md text-ink/60">{text}</p>
    {to ? (
      <Link
        to={to}
        state={state}
        className="mt-6 rounded-full bg-maroon px-6 py-3 font-medium text-white transition hover:bg-maroon-dark"
      >
        {button}
      </Link>
    ) : (
      <button
        type="button"
        onClick={onClick}
        className="mt-6 rounded-full bg-maroon px-6 py-3 font-medium text-white transition hover:bg-maroon-dark"
      >
        {button}
      </button>
    )}
  </div>
);

const CartSkeleton = () => (
  <div className="mt-6 grid animate-pulse items-start gap-6 lg:grid-cols-[1fr_360px] lg:gap-8">
    <div className="space-y-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex gap-4 rounded-3xl border border-sand/60 bg-white p-4">
          <div className="h-24 w-24 rounded-2xl bg-sand/40 md:h-28 md:w-28" />
          <div className="flex-1 space-y-3">
            <div className="h-3 w-20 rounded bg-sand/60" />
            <div className="h-4 w-3/4 rounded bg-sand/60" />
            <div className="h-4 w-24 rounded bg-sand/60" />
          </div>
        </div>
      ))}
    </div>
    <div className="h-80 rounded-3xl bg-sand/40" />
  </div>
);

export default CartPage;
