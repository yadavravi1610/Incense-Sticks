import { useEffect, useState } from "react";
import { getUserToken, subscribeToAuth } from "../utils/auth";

const API = import.meta.env.VITE_API_BASE_URL;

// Asks the backend how many items are in the logged-in user's cart (0 if not logged in).
const fetchCartCount = async () => {
  const token = getUserToken();
  if (!token) return 0;
  try {
    const response = await fetch(`${API}/api/cart/get-cart-items`, { headers: { token } });
    const json = await response.json();
    return json.success ? json.data.reduce((sum, item) => sum + item.quantity, 0) : 0;
  } catch (error) {
    console.log(error);
    return 0;
  }
};

// Usage: const { cartCount, loadCartCount } = useCartCount();
// cartCount is loaded when the page opens; call loadCartCount() after adding to the cart.
const useCartCount = () => {
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const load = () =>
      fetchCartCount().then((count) => {
        if (!cancelled) setCartCount(count);
      });

    load();
    // Count again when the user logs in or out (logout makes it 0)
    const unsubscribe = subscribeToAuth(load);
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const loadCartCount = () => fetchCartCount().then(setCartCount);

  return { cartCount, loadCartCount };
};

export default useCartCount;
