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

// Percentage saved on MRP, rounded (0 when there is no discount)
export const percentOff = (product) =>
  product.mrp > product.actual_price
    ? Math.round(((product.mrp - product.actual_price) / product.mrp) * 100)
    : 0;
