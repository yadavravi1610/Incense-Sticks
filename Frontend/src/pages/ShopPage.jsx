import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import CloseIcon from "@mui/icons-material/Close";
import SearchOff from "@mui/icons-material/SearchOff";
import Navbar from "../components/store/Navbar";
import Footer from "../components/store/Footer";
import ProductCard from "../components/store/ProductCard";
import ProductSkeletons from "../components/store/ProductSkeletons";
import Pagination from "../components/store/Pagination";
import useCartCount from "../hooks/useCartCount";

const API = import.meta.env.VITE_API_BASE_URL;
const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_low_high", label: "Price: Low to High" },
  { value: "price_high_low", label: "Price: High to Low" },
  { value: "discount", label: "Biggest discount" },
];

const ShopPage = () => {
  // Everything the shopper picks lives in the URL, e.g. /shop?category=Kapoor&sort=discount&page=2,
  // so the Back button works and the link can be shared.
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const sort = SORT_OPTIONS.some((o) => o.value === searchParams.get("sort"))
    ? searchParams.get("sort")
    : "newest";
  const page = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);

  // The request we need for the current URL. When it changes, products are loaded again.
  const query = new URLSearchParams({ sort, page, limit: PAGE_SIZE });
  if (search) query.set("search", search);
  if (category) query.set("category", category);
  const queryKey = query.toString();

  // result.key tells which request the result belongs to; while it differs from
  // queryKey the new products are still loading.
  const [result, setResult] = useState({ key: null, products: [], total: 0, totalPages: 0 });
  const [categories, setCategories] = useState([]);
  const { cartCount, loadCartCount } = useCartCount();
  const loading = result.key !== queryKey;

  useEffect(() => {
    let cancelled = false; // ignore the answer if the shopper changed filters meanwhile
    fetch(`${API}/api/product/get-all-products?${queryKey}`)
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        setResult({
          key: queryKey,
          products: json.success ? json.data : [],
          total: json.success ? json.total : 0,
          totalPages: json.success ? json.totalPages : 0,
          error: json.success ? null : json.message || "Could not load products",
        });
      })
      .catch(() => {
        if (!cancelled) {
          setResult({ key: queryKey, products: [], total: 0, totalPages: 0, error: "Could not load products" });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [queryKey]);

  useEffect(() => {
    fetch(`${API}/api/category/get-all-categories`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setCategories(json.data);
      })
      .catch((error) => console.log(error));
  }, []);

  // Changes some URL values. Any filter change goes back to page 1.
  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (!("page" in changes)) next.delete("page");
    setSearchParams(next);
  };

  const goToPage = (newPage) => {
    updateParams({ page: newPage > 1 ? String(newPage) : "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const title = search ? `Results for “${search}”` : category || "All Products";
  const firstShown = (page - 1) * PAGE_SIZE + 1;
  const lastShown = Math.min(page * PAGE_SIZE, result.total);

  const categoryButton = (name, label = name) => {
    const active = category.toLowerCase() === name.toLowerCase();
    return (
      <button
        key={name || "all"}
        type="button"
        onClick={() => updateParams({ category: name })}
        className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
          active ? "bg-maroon font-medium text-white" : "text-ink/75 hover:bg-sand/50 hover:text-maroon"
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-cream font-body text-ink">
      <Navbar cartCount={cartCount} />

      {/* Page title */}
      <section className="border-b border-sand/70 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-10">
          <p className="text-xs text-ink/50">
            <Link to="/" className="hover:text-maroon">
              Home
            </Link>{" "}
            / <span className="text-ink/80">Shop</span>
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-maroon md:text-4xl">{title}</h1>
          <p className="mt-1 text-sm text-ink/55">
            {loading ? "Loading products…" : `${result.total} product${result.total === 1 ? "" : "s"} found`}
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 md:px-6 lg:grid-cols-[230px_1fr]">
        {/* Categories (desktop sidebar) */}
        <aside className="hidden lg:block">
          <div className="sticky top-32 rounded-2xl border border-sand/60 bg-white p-4">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-saffron-dark">
              Categories
            </p>
            <div className="max-h-[60vh] space-y-0.5 overflow-y-auto">
              {categoryButton("", "All Products")}
              {categories.map((c) => categoryButton(c.name))}
            </div>
          </div>
        </aside>

        {/* min-w-0 stops the long row of category chips from stretching the page sideways */}
        <main className="min-w-0">
          {/* Categories (mobile chips) */}
          <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
            {[{ _id: "all", name: "" }, ...categories].map((c) => {
              const active = category.toLowerCase() === c.name.toLowerCase();
              return (
                <button
                  key={c._id}
                  type="button"
                  onClick={() => updateParams({ category: c.name })}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm ${
                    active ? "border-maroon bg-maroon text-white" : "border-sand bg-white text-ink/75"
                  }`}
                >
                  {c.name || "All"}
                </button>
              );
            })}
          </div>

          {/* Toolbar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-sm text-ink/60">
              {!loading && result.total > 0 && (
                <span>
                  Showing {firstShown}–{lastShown} of {result.total}
                </span>
              )}
              {search && (
                <button
                  type="button"
                  onClick={() => updateParams({ search: "" })}
                  className="inline-flex items-center gap-1 rounded-full bg-sand/60 py-1 pl-3 pr-2 text-xs font-medium text-maroon hover:bg-sand"
                >
                  Search: {search} <CloseIcon sx={{ fontSize: 14 }} />
                </button>
              )}
              {category && (
                <button
                  type="button"
                  onClick={() => updateParams({ category: "" })}
                  className="inline-flex items-center gap-1 rounded-full bg-sand/60 py-1 pl-3 pr-2 text-xs font-medium text-maroon hover:bg-sand"
                >
                  {category} <CloseIcon sx={{ fontSize: 14 }} />
                </button>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm text-ink/60">
              Sort by
              <select
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value === "newest" ? "" : e.target.value })}
                className="cursor-pointer rounded-full border border-sand bg-white px-4 py-2 text-sm text-ink outline-none focus:border-saffron"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Products */}
          {loading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
              <ProductSkeletons count={PAGE_SIZE} />
            </div>
          ) : result.products.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
                {result.products.map((product) => (
                  <ProductCard key={product._id} product={product} onAddedToCart={loadCartCount} />
                ))}
              </div>
              <Pagination page={page} totalPages={result.totalPages} onPageChange={goToPage} />
            </>
          ) : (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-sand bg-white px-6 py-16 text-center">
              <SearchOff sx={{ fontSize: 48 }} className="text-sand" />
              <p className="mt-4 font-heading text-xl font-semibold text-ink">
                {result.error ? "Something went wrong" : "No products found"}
              </p>
              <p className="mt-1 max-w-sm text-sm text-ink/55">
                {result.error || "Try a different word, or remove a filter to see more products."}
              </p>
              {(search || category || page > 1) && (
                <button
                  type="button"
                  onClick={() => setSearchParams({})}
                  className="mt-6 rounded-full bg-maroon px-6 py-2.5 text-sm font-semibold text-white hover:bg-maroon-dark"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default ShopPage;
