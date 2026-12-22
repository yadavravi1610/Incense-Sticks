import { useEffect, useState } from "react";
import { Link } from "react-router";
import ArrowForward from "@mui/icons-material/ArrowForward";
import SpaOutlined from "@mui/icons-material/SpaOutlined";
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import VerifiedUserOutlined from "@mui/icons-material/VerifiedUserOutlined";
import FavoriteBorder from "@mui/icons-material/FavoriteBorder";
import Navbar from "../components/store/Navbar";
import Footer from "../components/store/Footer";
import ProductCard from "../components/store/ProductCard";

const API = import.meta.env.VITE_API_BASE_URL;

const HIGHLIGHTS = [
  { icon: <SpaOutlined />, title: "Natural Ingredients", text: "Made with herbs, resins and flowers" },
  { icon: <FavoriteBorder />, title: "Made with Devotion", text: "Crafted for daily pooja and meditation" },
  { icon: <LocalShippingOutlined />, title: "Delivered Safely", text: "Packed with care, right to your door" },
  { icon: <VerifiedUserOutlined />, title: "Secure Payments", text: "UPI, cards and net banking via Razorpay" },
];

const CATEGORY_COLORS = [
  "bg-maroon text-saffron",
  "bg-saffron text-white",
  "bg-sand text-maroon",
  "bg-ink text-sand",
];

// Fetches products from the API
const getProducts = async (query) => {
  const response = await fetch(`${API}/api/product/get-all-products?${query}`);
  const json = await response.json();
  return json.success ? json.data : [];
};

// Grey boxes shown while products are loading.
const ProductSkeletons = ({ count }) =>
  Array.from({ length: count }).map((_, i) => (
    <div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-sand/60 bg-white">
      <div className="aspect-square bg-sand/40" />
      <div className="space-y-2 p-4">
        <div className="h-3 w-1/3 rounded bg-sand/60" />
        <div className="h-4 w-4/5 rounded bg-sand/60" />
        <div className="h-4 w-1/2 rounded bg-sand/60" />
      </div>
    </div>
  ));

const SectionHeading = ({ eyebrow, title, linkTo, linkText }) => (
  <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-saffron-dark">{eyebrow}</p>
      <h2 className="mt-2 font-heading text-3xl font-bold text-ink md:text-4xl">{title}</h2>
    </div>
    {linkTo && (
      <Link
        to={linkTo}
        className="group flex items-center gap-1 text-sm font-medium text-maroon hover:text-saffron-dark"
      >
        {linkText}
        <ArrowForward fontSize="small" className="transition group-hover:translate-x-1" />
      </Link>
    )}
  </div>
);

const HomePage = () => {
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestOffers, setBestOffers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);
  const [brokenImages, setBrokenImages] = useState([]); 

  const loadCartCount = async () => {
    const token = localStorage.getItem("userToken");
    if (!token) return;
    try {
      const response = await fetch(`${API}/api/cart/get-cart-items`, { headers: { token } });
      const json = await response.json();
      if (json.success) {
        setCartCount(json.data.reduce((sum, item) => sum + item.quantity, 0));
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const loadHomePage = async () => {
      try {
        const [latest, offers, categoryResponse] = await Promise.all([
          getProducts("sort=newest&limit=8"),
          getProducts("sort=discount&limit=4"),
          fetch(`${API}/api/category/get-all-categories`).then((res) => res.json()),
        ]);
        setNewArrivals(latest);
        setBestOffers(offers);
        if (categoryResponse.success) setCategories(categoryResponse.data.slice(0, 8));
        await loadCartCount();
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    loadHomePage();
  }, []);

  
  const heroImages = [...newArrivals, ...bestOffers]
    .map((product) => product.images?.[0])
    .filter((src, i, all) => src && all.indexOf(src) === i && !brokenImages.includes(src))
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-cream font-body text-ink">
      <Navbar cartCount={cartCount} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-maroon text-cream">
        
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-saffron/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-sand/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-2">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-cream/20 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-saffron">
              <SpaOutlined sx={{ fontSize: 16 }} /> Pure &middot; Natural &middot; Divine
            </p>
            <h1 className="mt-6 font-heading text-4xl font-bold leading-tight md:text-5xl xl:text-6xl">
              Fill your home with the{" "}
              <span className="italic text-saffron">fragrance of devotion</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-cream/75 md:text-lg">
              Agarbatti, dhoop, sambrani and hawan samagri for your daily pooja, meditation and
              peaceful evenings.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="group inline-flex items-center gap-2 rounded-full bg-saffron px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-saffron-dark"
              >
                Shop Now
                <ArrowForward fontSize="small" className="transition group-hover:translate-x-1" />
              </Link>
              <a
                href="#categories"
                className="inline-flex items-center rounded-full border border-cream/30 px-7 py-3.5 text-sm font-semibold text-cream transition hover:bg-cream/10"
              >
                Explore Categories
              </a>
            </div>
          </div>

          {/* Photo collage */}
          <div className="relative mx-auto hidden h-[420px] w-full max-w-md lg:block">
            {heroImages.length > 0 ? (
              heroImages.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  onError={() => setBrokenImages((prev) => [...prev, src])}
                  className={`absolute rounded-3xl border-4 border-cream/90 object-cover shadow-2xl ${
                    [
                      "left-0 top-6 h-64 w-52 -rotate-6",
                      "right-0 top-0 h-56 w-48 rotate-6",
                      "bottom-0 left-1/2 h-60 w-56 -translate-x-1/2",
                    ][i]
                  }`}
                />
              ))
            ) : (
              <div className="flex h-full items-center justify-center rounded-3xl border border-cream/20">
                <SpaOutlined sx={{ fontSize: 96 }} className="text-saffron/60" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="border-b border-sand/70 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 md:px-6 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream text-maroon">
                {item.icon}
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">{item.title}</p>
                <p className="mt-0.5 text-xs text-ink/55">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section id="categories" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-16 md:px-6">
          <SectionHeading eyebrow="Browse" title="Shop by Category" linkTo="/shop" linkText="View all" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {categories.map((category, i) => (
              <Link
                key={category._id}
                to={`/shop?category=${encodeURIComponent(category.name)}`}
                className="group flex flex-col items-center gap-3 text-center"
              >
                <span
                  className={`flex h-20 w-20 items-center justify-center rounded-full font-heading text-3xl font-bold shadow-md ring-4 ring-white transition group-hover:-translate-y-1 group-hover:shadow-lg ${
                    CATEGORY_COLORS[i % CATEGORY_COLORS.length]
                  }`}
                >
                  {category.name.charAt(0).toUpperCase()}
                </span>
                <span className="text-sm font-medium text-ink/80 group-hover:text-maroon">
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* New arrivals */}
      <section className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <SectionHeading
          eyebrow="Fresh in store"
          title="New Arrivals"
          linkTo="/shop?sort=newest"
          linkText="See all products"
        />
        <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          {loading ? (
            <ProductSkeletons count={8} />
          ) : newArrivals.length > 0 ? (
            newArrivals.map((product) => (
              <ProductCard key={product._id} product={product} onAddedToCart={loadCartCount} />
            ))
          ) : (
            <p className="col-span-full py-10 text-center text-sm text-ink/50">
              No products yet. Please check back soon.
            </p>
          )}
        </div>
      </section>

      {/* Offer banner */}
      <section className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-saffron px-8 py-12 text-white md:px-14">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/15" />
          <div className="pointer-events-none absolute -bottom-20 right-32 h-48 w-48 rounded-full bg-maroon/20" />
          <div className="relative max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
              Festive offers
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold md:text-4xl">
              Big savings on your favourite fragrances
            </h2>
            <p className="mt-3 text-white/85">
              Discover our best deals on agarbatti and dhoop, and apply your coupon code at
              checkout for extra savings.
            </p>
            <Link
              to="/shop?sort=discount"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-maroon transition hover:bg-cream"
            >
              Shop offers <ArrowForward fontSize="small" />
            </Link>
          </div>
        </div>
      </section>

      {/* Best offers */}
      <section className="mx-auto max-w-7xl px-4 pb-20 md:px-6">
        <SectionHeading
          eyebrow="Top deals"
          title="Best Offers"
          linkTo="/shop?sort=discount"
          linkText="See all offers"
        />
        <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          {loading ? (
            <ProductSkeletons count={4} />
          ) : (
            bestOffers.map((product) => (
              <ProductCard key={product._id} product={product} onAddedToCart={loadCartCount} />
            ))
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;
