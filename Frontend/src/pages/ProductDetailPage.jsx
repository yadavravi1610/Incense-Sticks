import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import toast from "react-hot-toast";
import Add from "@mui/icons-material/Add";
import Remove from "@mui/icons-material/Remove";
import ShoppingBagOutlined from "@mui/icons-material/ShoppingBagOutlined";
import LocalFloristOutlined from "@mui/icons-material/LocalFloristOutlined";
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";
import SpaOutlined from "@mui/icons-material/SpaOutlined";
import SearchOff from "@mui/icons-material/SearchOff";
import Navbar from "../components/store/Navbar";
import Footer from "../components/store/Footer";
import ProductCard from "../components/store/ProductCard";
import ProductSkeletons from "../components/store/ProductSkeletons";
import useCartCount from "../hooks/useCartCount";
import { addToCart, percentOff } from "../utils/cart";

const API = import.meta.env.VITE_API_BASE_URL;
const MAX_QUANTITY = 10; // most one shopper can add at a time
const RELATED_COUNT = 4;

// Loads a product and a few more from the same category.
// result.id tells which product the result belongs to; while it differs from
// the id in the URL the new product is still loading.
const useProduct = (id) => {
  const [result, setResult] = useState({ id: null, product: null, related: [], notFound: false });

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetch(`${API}/api/product/get-product/${id}`);
        const json = await response.json();
        if (!json.success) {
          if (!cancelled) setResult({ id, product: null, related: [], notFound: true });
          return;
        }

        const product = json.data;
        let related = [];
        try {
          const query = new URLSearchParams({ category: product.category, limit: RELATED_COUNT + 1 });
          const relatedJson = await fetch(`${API}/api/product/get-all-products?${query}`).then((r) => r.json());
          if (relatedJson.success) {
            related = relatedJson.data.filter((p) => p._id !== product._id).slice(0, RELATED_COUNT);
          }
        } catch (error) {
          console.log(error); // the page still works without "You may also like"
        }

        if (!cancelled) setResult({ id, product, related, notFound: false });
      } catch (error) {
        console.log(error);
        if (!cancelled) setResult({ id, product: null, related: [], notFound: true });
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  return { ...result, loading: result.id !== id };
};

const ProductDetailPage = () => {
  const { id } = useParams();
  const { cartCount, loadCartCount } = useCartCount();
  const { product, related, notFound, loading } = useProduct(id);

  return (
    <div className="min-h-screen bg-cream font-body text-ink">
      <Navbar cartCount={cartCount} />

      <main className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10">
        {loading ? (
          <DetailSkeleton />
        ) : notFound ? (
          <ProductNotFound />
        ) : (
          // key makes the photo and quantity start fresh when another product opens
          <ProductDetails key={product._id} product={product} onAddedToCart={loadCartCount} />
        )}

        {!loading && related.length > 0 && (
          <section className="mt-16">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-heading text-2xl font-bold text-maroon md:text-3xl">You may also like</h2>
              <Link
                to={`/shop?category=${encodeURIComponent(product.category)}`}
                className="text-sm font-medium text-saffron-dark hover:text-maroon"
              >
                View all →
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item._id} product={item} onAddedToCart={loadCartCount} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

const ProductDetails = ({ product, onAddedToCart }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selected, setSelected] = useState(0);
  const [failedImages, setFailedImages] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  // Some products repeat the same photo; show each photo once and skip ones that fail to load.
  const images = [...new Set(product.images || [])].filter((src) => !failedImages.includes(src));
  const mainImage = images[Math.min(selected, images.length - 1)];

  const discount = percentOff(product);
  const outOfStock = product.stock <= 0;
  const maxQuantity = Math.min(product.stock, MAX_QUANTITY);
  const lowStock = !outOfStock && product.stock <= 10;

  const handleAddToCart = async (goToCart) => {
    setAdding(true);
    const result = await addToCart(product._id, quantity);
    setAdding(false);

    if (result.success) {
      toast.success(quantity > 1 ? `${quantity} items added to cart` : result.message);
      onAddedToCart();
      if (goToCart) navigate("/cart");
    } else {
      toast.error(result.message);
      if (result.needsLogin) navigate("/login", { state: { from: location.pathname + location.search } });
    }
  };

  const details = [
    ["Brand", product.brandname],
    ["Category", product.category],
    ["Fragrance", product.fragrance_type],
    ["Burning time", product.burning_time],
    ["Sticks in pack", product.number_of_sticks],
    ["Weight", product.weight],
    ["Material", product.material],
  ].filter(([, value]) => value !== undefined && value !== "");

  return (
    <>
      {/* Breadcrumb */}
      <p className="truncate text-xs text-ink/50">
        <Link to="/" className="hover:text-maroon">
          Home
        </Link>{" "}
        /{" "}
        <Link to="/shop" className="hover:text-maroon">
          Shop
        </Link>{" "}
        /{" "}
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-maroon">
          {product.category}
        </Link>{" "}
        / <span className="text-ink/80">{product.productname}</span>
      </p>

      <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Photos */}
        <div className="min-w-0">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-sand/60 bg-white">
            {mainImage ? (
              <img
                src={mainImage}
                alt={product.productname}
                onError={() => setFailedImages((prev) => [...prev, mainImage])}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sand">
                <LocalFloristOutlined sx={{ fontSize: 96 }} />
              </div>
            )}
            {discount > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-saffron px-3 py-1 text-sm font-semibold text-white">
                {discount}% OFF
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSelected(i)}
                  aria-label={`Show photo ${i + 1}`}
                  className={`h-20 w-20 overflow-hidden rounded-xl border-2 bg-white transition ${
                    src === mainImage ? "border-maroon" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={src}
                    alt=""
                    onError={() => setFailedImages((prev) => [...prev, src])}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-saffron-dark">{product.category}</p>
          <h1 className="mt-2 font-heading text-3xl font-bold leading-tight text-ink md:text-4xl">
            {product.productname}
          </h1>
          <p className="mt-2 text-sm text-ink/55">
            by <span className="font-medium text-ink/80">{product.brandname}</span>
            {product.fragrance_type ? ` · ${product.fragrance_type} fragrance` : ""}
          </p>

          {/* Price */}
          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-semibold text-maroon">₹{product.actual_price}</span>
            {discount > 0 && (
              <>
                <span className="text-lg text-ink/40 line-through">₹{product.mrp}</span>
                <span className="text-sm font-medium text-green-700">
                  You save ₹{product.mrp - product.actual_price}
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-ink/45">Inclusive of all taxes</p>

          {/* Stock */}
          <p
            className={`mt-4 text-sm font-medium ${
              outOfStock ? "text-red-700" : lowStock ? "text-saffron-dark" : "text-green-700"
            }`}
          >
            {outOfStock ? "Out of stock" : lowStock ? `Only ${product.stock} left — order soon` : "In stock"}
          </p>

          {/* Quantity + buttons */}
          {!outOfStock && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border border-sand bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-ink/70 transition hover:text-maroon disabled:text-ink/20"
                >
                  <Remove fontSize="small" />
                </button>
                <span className="w-8 text-center font-medium" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
                  disabled={quantity >= maxQuantity}
                  aria-label="Increase quantity"
                  className="flex h-11 w-11 items-center justify-center rounded-full text-ink/70 transition hover:text-maroon disabled:text-ink/20"
                >
                  <Add fontSize="small" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleAddToCart(false)}
                disabled={adding}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-maroon px-6 font-medium text-white transition hover:bg-maroon-dark disabled:opacity-60 sm:flex-none"
              >
                <ShoppingBagOutlined fontSize="small" />
                {adding ? "Adding…" : "Add to cart"}
              </button>
              <button
                type="button"
                onClick={() => handleAddToCart(true)}
                disabled={adding}
                className="h-11 w-full rounded-full bg-saffron px-6 font-medium text-white transition hover:bg-saffron-dark disabled:opacity-60 sm:w-auto"
              >
                Buy now
              </button>
            </div>
          )}

          {/* Promises */}
          <ul className="mt-8 grid gap-3 rounded-2xl border border-sand/60 bg-white p-4 text-sm text-ink/70 sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <SpaOutlined fontSize="small" className="text-saffron" /> Natural ingredients
            </li>
            <li className="flex items-center gap-2">
              <LocalShippingOutlined fontSize="small" className="text-saffron" /> Packed with care
            </li>
            <li className="flex items-center gap-2">
              <LockOutlined fontSize="small" className="text-saffron" /> Secure payment
            </li>
          </ul>

          {/* Description */}
          {product.product_description && (
            <section className="mt-8">
              <h2 className="font-heading text-xl font-semibold text-maroon">About this product</h2>
              <p className="mt-2 leading-relaxed text-ink/75">{product.product_description}</p>
            </section>
          )}

          {/* Details */}
          <section className="mt-8">
            <h2 className="font-heading text-xl font-semibold text-maroon">Product details</h2>
            <dl className="mt-3 divide-y divide-sand/60 rounded-2xl border border-sand/60 bg-white text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[140px_1fr] gap-4 px-4 py-3">
                  <dt className="text-ink/50">{label}</dt>
                  <dd className="font-medium text-ink/85">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </>
  );
};

const DetailSkeleton = () => (
  <>
    <div className="h-3 w-64 animate-pulse rounded bg-sand/60" />
    <div className="mt-5 grid animate-pulse gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="aspect-square rounded-3xl bg-sand/40" />
      <div className="space-y-4">
        <div className="h-3 w-24 rounded bg-sand/60" />
        <div className="h-9 w-4/5 rounded bg-sand/60" />
        <div className="h-4 w-1/3 rounded bg-sand/60" />
        <div className="h-8 w-40 rounded bg-sand/60" />
        <div className="h-11 w-72 rounded-full bg-sand/60" />
        <div className="h-32 w-full rounded-2xl bg-sand/40" />
      </div>
    </div>
    <div className="mt-16 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
      <ProductSkeletons count={RELATED_COUNT} />
    </div>
  </>
);

const ProductNotFound = () => (
  <div className="flex flex-col items-center py-20 text-center">
    <SearchOff sx={{ fontSize: 56 }} className="text-sand" />
    <h1 className="mt-4 font-heading text-3xl font-bold text-maroon">Product not found</h1>
    <p className="mt-2 max-w-md text-ink/60">
      This product may have been removed, or the link is not correct.
    </p>
    <Link
      to="/shop"
      className="mt-6 rounded-full bg-maroon px-6 py-3 font-medium text-white transition hover:bg-maroon-dark"
    >
      Browse all products
    </Link>
  </div>
);

export default ProductDetailPage;
