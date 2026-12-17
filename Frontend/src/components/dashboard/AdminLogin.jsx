import React, { useActionState, useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router";

function AdminLogin() {
  const navigate = useNavigate();

  useEffect(()=>{
    if(sessionStorage.getItem("adminToken")){
      navigate("/dashboard")
    }
  },[])
  const handleLogin = async (prevState, formData) => {
    try {
      const email = formData.get("email");
      const password = formData.get("password");

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/admin/admin-login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email,
            password: password,
          }),
        },
      );

      const json = await response.json();

      // console.log(json)

      if (json.success) {
        toast.success(json.message);
        sessionStorage.setItem("adminToken", json.token);

        setTimeout(() => {
          navigate("/dashboard");
        }, 2000);
      } else {
        toast.error(json.message);
        return {
          email: email,
          password: password,
          error: json.message,
        };
      }

      return {
        email: "",
        password: "",
        error: "",
      };
    } catch (error) {
      return { error: error.message };
    }
  };

  const [state, formAction, isPending] = useActionState(handleLogin, {
    email: "",
    password: "",
    error: "",
  });

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
        <div className="bg-white w-full max-w-sm rounded-xl shadow-md p-7">
          <h2 className="text-2xl font-semibold text-center text-gray-800">
            Admin Login
          </h2>
          <p className="text-center text-sm text-gray-500 mt-1 mb-6">
            Welcome back, please login
          </p>

          <form action={formAction} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                defaultValue={state.email}
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                defaultValue={state.password}
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              />
            </div>

            <div className="text-right">
              <a href="#" className="text-sm text-blue-600 hover:underline">
                Forgot Password?
              </a>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 text-white rounded-lg text- font-medium active:bg-blue-800 transition"
            >
              {isPending ? "Loading" : "Login"}
            </button>
          </form>
        </div>
      </div>
      <Toaster />
    </>
  );
}

export default AdminLogin;
