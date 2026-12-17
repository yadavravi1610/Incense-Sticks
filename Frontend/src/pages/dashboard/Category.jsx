import React, { useState, useEffect, useActionState } from "react";
import { useNavigate } from "react-router";
import Navbar from "../../components/dashboard/Navbar";
import { toast, Toaster } from "react-hot-toast";

const Category = () => {
  const [categorylist, setCategorylist] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [search, setSearch] = useState("");

  const [editData, setEditData] = useState(null);
  const [deleteData, setDeleteData] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (!sessionStorage.getItem("adminToken")) {
      navigate("/dashboard/adminLogin");
    }
  }, []);

  const createCategory = async (prevState, formData) => {
    try {
      const category = formData.get("category");
      if (!category?.trim()) {
        toast.error("Please create a valid name");
        return { category: "", error: "empty" };
      }
      const res = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/category/create-new-category`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            token: sessionStorage.getItem("adminToken"),
          },
          body: JSON.stringify({ name: category }),
        },
      );
      const json = await res.json();
      if (json.success) {
        toast.success(json.message);
        fetchAllCategories();
        setShowPopup(false);
      } else {
        toast.error(json.message);
        return { category, error: json.message };
      }
      return { category: "", error: "" };
    } catch (error) {
      toast.error(error.message);
      return { error: error.message };
    }
  };

  const [state, formAction, isPending] = useActionState(createCategory, {
    category: "",
    error: "",
  });

  const fetchAllCategories = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/category/get-all-categories`,
        {
          method: "GET",
          headers: { token: sessionStorage.getItem("adminToken") },
        },
      );
      const json = await res.json();
      if (json.success) setCategorylist(json.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchAllCategories();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    console.log(editData);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/category/update-category`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            token: sessionStorage.getItem("adminToken"),
          },
          body: JSON.stringify({
            _id: editData._id,
            name: editData.name,
          }),
        },
      );
      const json = await response.json();
      if (json.success) {
        toast.success(json.message || "Category updated successfully");
        setEditData(null);
        fetchAllCategories();
      } else {
        toast.error(json.message);
      }
    } catch (err) {
      console.log(err);
      toast.error(err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/api/category/delete-category`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            token: sessionStorage.getItem("adminToken"),
          },
          body: JSON.stringify({
            _id: deleteData._id,
          }),
        },
      );
      console.log(res);
      const json = await res.json();
      if (json.success) {
        toast.success(json.message || "Category Deleted Successfully");
        setDeleteData(null);
        fetchAllCategories();
      } else {
        toast.error(json.message);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const filtered = categorylist.filter((c) =>
    c.name?.toLowerCase().includes(search.toLowerCase()),
  );

  const colors = [
    "bg-violet-100 text-violet-700",
    "bg-emerald-100 text-emerald-700",
    "bg-pink-100 text-pink-700",
    "bg-orange-100 text-orange-700",
    "bg-blue-100 text-blue-700",
    "bg-teal-100 text-teal-700",
  ];

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Navbar />
      <div className=" flex flex-1 flex-col overflow-hidden min-h-0 bg-[#F7F7F5]">
        {/* HEADER */}
        <div className="border-b shrink-0 border-zinc-200 bg-white/80 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-medium text-zinc-400">
                Dashboard / Categories
              </p>
              <h1 className="mt-1 text- font-bold leading-none tracking-tight text-zinc-900">
                Categories
              </h1>
              <p className="mt-2 text-sm text-zinc-500">
                {categorylist.length} categories
              </p>
            </div>
            <button
              onClick={() => setShowPopup(true)}
              className="flex items-center justify-center gap-2 rounded-full bg-zinc-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-zinc-900/20 transition hover:bg-black active:scale-[0.98]"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
                +
              </span>
              Add Category
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col min-h-0 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
          {/* SEARCH */}
          <div className="flex flex-col shrink-0  gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-md">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
                🔍
              </span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search categories..."
                className="w-full rounded-full border border-zinc-200 bg-white py-3 pl-11 pr-4 text-sm shadow-sm outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/5"
              />
            </div>
            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 ring-1 ring-zinc-200">
              {filtered.length} categories found
            </span>
          </div>
          <div className="mt-6 flex-1 overflow-y-auto min-h-0 pb-2">
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((category, index) => (
                  <div
                    key={category._id}
                    className="group relative overflow-hidden rounded- border border-zinc-200 bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)]"
                  >
                    <div className="flex items-start justify-between">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-bold ${colors[index % colors.length]}`}
                      >
                        {category.name?.charAt(0)?.toUpperCase()}
                      </div>
                      {/* EDIT / DELETE BUTTONS */}
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setEditData(category)}
                          className="rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-900 hover:text-white"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteData(category)}
                          className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-600 hover:text-white"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-5 truncate text- font-bold text-zinc-900">
                      {category.name}
                    </h3>
                    <p className="mt-1 text-sm text-zinc-500 line-clamp-1">
                      All products with the category.
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-600">
                        <span className="h-2 w-2 rounded-full bg-green-500"></span>
                        Active
                      </span>
                      <span className="text-xs text-zinc-400">
                        ID: {category._id?.slice(-6)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 flex flex-col items-center rounded- border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 text-3xl">
                  📁
                </div>
                <h3 className="mt-4 text-lg font-bold">No Categories found</h3>
                <p className="mt-1 text-sm text-zinc-500">
                  Add your first category to get started.
                </p>
                <button
                  onClick={() => setShowPopup(true)}
                  className="mt-5 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white"
                >
                  + Add Category
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showPopup && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setShowPopup(false)}
        >
          <div
            className="w-full max-w-md rounded-t- bg-white shadow-2xl sm:rounded-"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between px-6 pt-6">
              <div>
                <h2 className="text-xl font-bold">New Category</h2>
                <p className="mt-0.5 text-sm text-zinc-500">
                  Create a new category
                </p>
              </div>
              <button
                onClick={() => setShowPopup(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100"
              >
                ✕
              </button>
            </div>
            <form action={formAction} className="flex flex-col gap-4 p-6">
              <input
                type="text"
                name="category"
                defaultValue={state.category}
                placeholder="e.g. Technology, Sports..."
                autoFocus
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white"
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowPopup(false)}
                  className="flex-1 rounded-xl border border-zinc-200 py-3 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex-1 rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {isPending ? "Creating..." : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editData && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setEditData(null)}
        >
          <div
            className="w-full max-w-md rounded-t- bg-white rounded shadow-2xl sm:rounded-"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between px-6 pt-6">
              <div>
                <h2 className="text-xl font-bold">Edit Category</h2>
                <p className="mt-0.5 text-sm text-zinc-500">
                  Change the name and update the category
                </p>
              </div>
              <button
                onClick={() => setEditData(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleUpdate} className="flex flex-col gap-4 p-6">
              <div>
                <label className="mb-1.5 block text-sm font-semibold">
                  Category Name
                </label>
                <input
                  type="text"
                  value={editData.name}
                  onChange={(e) =>
                    setEditData({ ...editData, name: e.target.value })
                  }
                  autoFocus
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setEditData(null)}
                  className="flex-1 rounded-xl border border-zinc-200 py-3 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="flex-1 rounded-xl bg-zinc-900 py-3 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {isUpdating ? "Updating..." : "Update Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteData && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setDeleteData(null)}
        >
          <div
            className="w-full max-w-sm rounded-t- bg-white p-6 text-center shadow-2xl sm:rounded-"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl">
              🗑️
            </div>
            <h2 className="mt-4 text-lg font-bold">Are You Sure?</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Are you sure you want to delete{" "}
              <span className="font-bold text-zinc-900">
                "{deleteData.name}"
              </span>
              . This action is not reversible.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteData(null)}
                className="flex-1 rounded-xl border border-zinc-200 py-3 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 rounded-xl bg-red-600 py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Toaster />
    </div>
  );
};

export default Category;
