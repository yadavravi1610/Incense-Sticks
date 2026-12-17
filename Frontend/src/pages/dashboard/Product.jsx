import React, { useState, useEffect } from "react";
import Navbar from "../../components/dashboard/Navbar";
import ProductForm from "../../components/dashboard/ProductForm";
import { useNavigate } from "react-router";
import { toast, Toaster } from "react-hot-toast";

const Product = () => {
  const navigate = useNavigate();
  const [productlist, setProductlist] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [showform, setShowForm] = useState(false);
  const [editselectedProduct, setEditSelcetedProduct] = useState(null);

  const fetchAllProducts = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/product/get-all-products?search=${search}`,
        { method: "GET" },
      );
      const json = await response.json();
      console.log(json);
      if (json.success) {
        setProductlist(json.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const deleteSpecificProduct = async (product) => {
    try {
      // console.log(product)

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/product/delete_specific-product`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            token: sessionStorage.getItem("adminToken"),
          },
          body: JSON.stringify({
            _id: product._id,
          }),
        },
      );

      const json = await response.json();
      if (json.success) {
        toast.success(json.message);
        setProductlist(json.data)
      } else {
        toast.error(json.message);
      }
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    fetchAllProducts();
  }, [search]);

  useEffect(() => {
    if (!sessionStorage.getItem("adminToken")) {
      navigate("/dashboard/adminLogin");
    }
  }, []);

  // console.log(editselectedProduct)

  return (
    <div className="min-h-screen bg-gray-100">
      <Toaster />
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Products</h1>
            <p className="text-sm text-gray-500">
              Manage your products inventory
            </p>
          </div>

          {/* Search + Category + Add Button */}
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full sm:w-72 px-4 py-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm outline-none cursor-pointer"
            >
              <option>All Categories</option>
              <option>Electronics</option>
              <option>Apparel</option>
              <option>Footwear</option>
              <option>Accessories</option>
            </select>
            <button
              onClick={() => {
                setShowForm(true);
                setEditSelcetedProduct(null);
              }}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg whitespace-nowrap"
            >
              + Add Product
            </button>
          </div>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 bg-blue-50 rounded-lg flex items-center justify-center text-xl">
              📦
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">
                {productlist.length}
              </p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 bg-orange-50 rounded-lg flex items-center justify-center text-xl">
              ⚠️
            </div>
            <div>
              <p className="text-sm text-gray-500">Low Stock</p>
              <p className="text-2xl font-bold text-orange-500">9</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 bg-red-50 rounded-lg flex items-center justify-center text-xl">
              🚫
            </div>
            <div>
              <p className="text-sm text-gray-500">Out of Stock</p>
              <p className="text-2xl font-bold text-red-500">3</p>
            </div>
          </div>
        </div>

        {/* Product Table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Product List</h2>
            <span className="text-sm text-gray-500">
              {productlist.length} products
            </span>
          </div>

          {/* Table Header */}
          <div className="hidden md:grid grid-cols-12 px-6 py-3 bg-gray-50 text-xs font-medium text-gray-500 uppercase">
            <span className="col-span-5">Product</span>
            <span className="col-span-2">Category</span>
            <span className="col-span-2">Price</span>
            <span className="col-span-1">Stock</span>
            <span className="col-span-2 text-right">Actions</span>
          </div>

          {/* Table Body */}
          <div>
            {productlist.length > 0 ? (
              productlist.map((product) => (
                <div
                  key={product._id}
                  className="grid grid-cols-1 md:grid-cols-12 items-center px-6 py-4 border-b border-gray-50 hover:bg-gray-50 gap-2"
                >
                  <div className="col-span-5 flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-lg">
                      {product.images?.[0] ? (
                        <img
                          src={product.images[0]}
                          alt=""
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        "📦"
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">
                        {product.productname}
                      </p>
                      <p className="text-xs text-gray-400">
                        {product._id?.slice(-6)}
                      </p>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <span className="px-2.5 py-1 bg-blue-50 text-blue-600 text-xs font-medium rounded-full">
                      {product.category || "General"}
                    </span>
                  </div>
                  <div className="col-span-2 font-medium text-gray-900 text-sm">
                    ₹{product.actual_price || 0}
                  </div>
                  <div className="col-span-1 text-sm text-gray-600">
                    {product.stock ?? 0}
                  </div>
                  <div className="col-span-2 flex justify-end gap-2">
                    <button
                      onClick={() => {
                        setShowForm(true);
                        setEditSelcetedProduct(product);
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-gray-100 hover:bg-gray-200 rounded-md"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        const isConfirmed = window.confirm(`Are you sure you want to delete the ${product.productname}`)
                        if(isConfirmed){

                          deleteSpecificProduct(product);
                        }
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 rounded-md"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-gray-400 text-sm">
                No products found
              </div>
            )}
          </div>
        </div>
      </div>

      {showform && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setShowForm(false)}
        >
          <ProductForm
            setShowForm={setShowForm}
            product={editselectedProduct}
            onClose={() => {
              setShowForm(false);
              setEditSelcetedProduct(null);
            }}
          />
        </div>
      )}
    </div>
  );
};

export default Product;
