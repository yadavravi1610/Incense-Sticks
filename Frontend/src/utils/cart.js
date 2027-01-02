import { getUserToken } from "./auth";

const API = import.meta.env.VITE_API_BASE_URL;

// Adds a product to the logged-in user's cart.
// Returns { success, message, needsLogin } so the caller can show a toast.
export const addToCart = async (productId, quantity = 1) => {
  const token = getUserToken();
  if (!token) {
    return { success: false, needsLogin: true, message: "Please login to add items to your cart" };
  }

  try {
    const response = await fetch(`${API}/api/cart/add-to-cart`, {
      method: "POST",
      headers: { "Content-Type": "application/json", token },
      body: JSON.stringify({ product_id: productId, quantity }),
    });
    const json = await response.json();
    return {
      success: Boolean(json.success),
      message: json.success ? "Added to cart" : json.message || "Could not add to cart",
    };
  } catch (error) {
    console.log(error);
    return { success: false, message: "Something went wrong, please try again" };
  }
};

// Calls a cart/order API with the user's token.
// Returns { success, message, data } and never throws.
const cartRequest = async (path, method, body) => {
  const token = getUserToken();
  if (!token) return { success: false, needsLogin: true, message: "Please login to see your cart" };

  try {
    const response = await fetch(`${API}${path}`, {
      method,
      headers: { "Content-Type": "application/json", token },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await response.json();
    return {
      success: Boolean(json.success),
      message: json.message || json.errors?.[0]?.msg || "Something went wrong, please try again",
      data: json.data,
    };
  } catch (error) {
    console.log(error);
    return { success: false, message: "Unable to reach the server. Please try again." };
  }
};

export const getCartItems = () => cartRequest("/api/cart/get-cart-items", "GET");

export const updateCartQuantity = (productId, quantity) =>
  cartRequest("/api/cart/update-quantity", "PUT", { product_id: productId, quantity });

export const removeFromCart = (productId) =>
  cartRequest("/api/cart/remove-from-cart", "DELETE", { product_id: productId });

// Checks a coupon against the cart; data has discount_percent and maximum_discount.
export const checkCoupon = (couponCode) =>
  cartRequest("/api/order/check-coupon", "POST", { coupon_code: couponCode });

// Same rule as the backend: a percent of the total, but never more than the maximum.
export const couponDiscount = (coupon, total) =>
  coupon ? Math.min((total * coupon.discount_percent) / 100, coupon.maximum_discount) : 0;

// Shows rupees with at most 2 decimals: 1204 -> "1,204", 120.4 -> "120.40"
export const formatRupees = (amount) =>
  amount.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  });

// Percentage saved on MRP, rounded (0 when there is no discount)
export const percentOff = (product) =>
  product.mrp > product.actual_price
    ? Math.round(((product.mrp - product.actual_price) / product.mrp) * 100)
    : 0;
