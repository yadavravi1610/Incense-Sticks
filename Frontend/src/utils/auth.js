const API = import.meta.env.VITE_API_BASE_URL;
const TOKEN_KEY = "userToken";

const AUTH_EVENT = "user-auth-change";

export const getUserToken = () => localStorage.getItem(TOKEN_KEY);
export const isUserLoggedIn = () => Boolean(getUserToken());

export const saveUserToken = (token) => {
  localStorage.setItem(TOKEN_KEY, token);
  window.dispatchEvent(new Event(AUTH_EVENT));
};

export const logoutUser = () => {
  localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event(AUTH_EVENT));
};

// Calls onChange when the user logs in or out (in this tab or another tab).
// Use with useSyncExternalStore: useSyncExternalStore(subscribeToAuth, isUserLoggedIn)
export const subscribeToAuth = (onChange) => {
  const onStorage = (e) => {
    if (e.key === TOKEN_KEY) onChange();
  };
  window.addEventListener(AUTH_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(AUTH_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
};

// Where to go after login: the page that sent the shopper to login
// (passed as navigate("/login", { state: { from: "/product/123" } })), or home.
export const pageAfterLogin = (location) => {
  const from = location.state?.from;
  const valid = typeof from === "string" && from.startsWith("/") && !["/login", "/signup"].includes(from);
  return valid ? from : "/";
};

// The backend answers either { message } or, when a field is wrong, { errors: [{ msg }] }.
const messageFrom = (json, fallback) => json.message || json.errors?.[0]?.msg || fallback;

// Sends JSON to a user API and returns { success, message, data }.
export const postJson = async (path, body) => {
  try {
    const response = await fetch(`${API}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await response.json();
    return { success: Boolean(json.success), message: messageFrom(json, "Something went wrong"), data: json };
  } catch (error) {
    console.log(error);
    return { success: false, message: "Unable to reach the server. Please try again." };
  }
};

// Logs in and saves the token. Returns { success, message }.
export const loginUser = async (email, password) => {
  const result = await postJson("/api/user/user-login", { email, password });
  if (result.success) saveUserToken(result.data.token);
  return result;
};
