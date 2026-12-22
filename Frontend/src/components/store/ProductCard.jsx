import { useState } from "react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";
import ShoppingBagOutlined from "@mui/icons-material/ShoppingBagOutlined";
import LocalFloristOutlined from "@mui/icons-material/LocalFloristOutlined";

const API = import.meta.env.VITE_API_BASE_URL;

const ProductCard = ({ product, onAddedToCart }) => {
  const navigate = useNavigate();
  const [imageFailed, setImageFailed] = useState(false);
  const [adding, setAdding] = useState(false);

  const image = product.images?.[0];
  const outOfStock = product.stock <= 0;
  const percentOff =
    product.mrp > product.actual_price
      ? Math.round(((product.mrp - product.actual_price) / product.mrp) * 100)
      : 0;

  const addToCart = async (e) => {
    e.preventDefault(); // the card is a link; don't open the product page
    const token = localStorage.getItem("userToken");
    if (!token) {
      toast.error("Please login to add items to your cart");
      navigate("/login");
      return;
    }

    setAdding(true);
    try {
      const response = await fetch(`${API}/api/cart/add-to-cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json", token },
        body: JSON.stringify({ product_id: product._id, quantity: 1 }),
      });
      const json = await response.json();
      if (json.success) {
        toast.success("Added to cart");
        onAddedToCart?.();
      } else {
        toast.error(json.message || "Could not add to cart");
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong, please try again");
    } finally {
      setAdding(false);
    }
  };

  return (
    <Link
      to={`/product/${product._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-sand/60 bg-white font-body shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-cream">
        {image && !imageFailed ? (
          <img
            src={image}
            alt={product.productname}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sand">
            <LocalFloristOutlined sx={{ fontSize: 56 }} />
          </div>
        )}

        {percentOff > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-saffron px-2.5 py-1 text-xs font-semibold text-white">
            {percentOff}% OFF
          </span>
        )}
        {outOfStock && (
          <span className="absolute inset-x-0 bottom-0 bg-ink/70 py-1.5 text-center text-xs font-medium text-white">
            Out of stock
          </span>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-medium uppercase tracking-wider text-saffron-dark">
          {product.category}
        </p>
        <h3 className="mt-1 line-clamp-2 font-heading text-base font-semibold leading-snug text-ink">
          {product.productname}
        </h3>
        <p className="mt-1 text-xs text-ink/50">
          {product.brandname}
          {product.fragrance_type ? ` · ${product.fragrance_type}` : ""}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <span className="text-lg font-semibold text-maroon">₹{product.actual_price}</span>
            {percentOff > 0 && (
              <span className="ml-2 text-sm text-ink/40 line-through">₹{product.mrp}</span>
            )}
          </div>
          <button
            type="button"
            onClick={addToCart}
            disabled={outOfStock || adding}
            aria-label="Add to cart"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-maroon text-white transition hover:bg-saffron disabled:cursor-not-allowed disabled:bg-ink/20"
          >
            <ShoppingBagOutlined fontSize="small" />
          </button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
