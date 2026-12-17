import React, { useState, useEffect } from "react";
import { toast, Toaster } from "react-hot-toast";

const ProductForm = ({ setShowForm, product }) => {
  const [isPending, setIsPending] = useState(false);

  
  const initialForm = {
    productname: "",
    brandname: "",
    category: "",
    fragrance_type: "",
    mrp: "",
    discount_rate: "",
    actual_price: "",
    stock: "",
    product_description: "",
    burning_time: "",
    number_of_sticks: "",
    weight: "",
    material: "",
    existingImages: [], 
    newImages: [], 
  };

  const [form, setForm] = useState(initialForm);

  
  useEffect(() => {
    if (product) {
      setForm({
        productname: product.productname || "",
        brandname: product.brandname || "",
        category: product.category || "",
        fragrance_type: product.fragrance_type || "",
        mrp: product.mrp || "",
        discount_rate: product.discount_rate || "",
        actual_price: product.actual_price || "",
        stock: product.stock || "",
        product_description: product.product_description || "",
        burning_time: product.burning_time || "",
        number_of_sticks: product.number_of_sticks || "",
        weight: product.weight || "",
        material: product.material || "",
        existingImages: product.images || [],
        newImages: [],
      });
    } else {
      setForm(initialForm);
    }
  }, [product]);

  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setForm((prev) => ({ ...prev, newImages: [...prev.newImages, ...files] }));
  };

  
  const removeExistingImage = (index) => {
    setForm((prev) => ({
      ...prev,
      existingImages: prev.existingImages.filter((_, i) => i !== index),
    }));
  };

  
  const removeNewImage = (index) => {
    setForm((prev) => ({
      ...prev,
      newImages: prev.newImages.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsPending(true);

    
    try {
      
      if (!product) {
        const formData = new FormData();
        
        formData.append("productname", form.productname);
        formData.append("brandname", form.brandname);
        formData.append("category", form.category);
        formData.append("fragrance_type", form.fragrance_type);
        formData.append("mrp", form.mrp);
        formData.append("discount_rate", form.discount_rate);
        formData.append("actual_price", form.actual_price);
        formData.append("stock", form.stock);
        formData.append("product_description", form.product_description);
        formData.append("burning_time", form.burning_time);
        formData.append("number_of_sticks", form.number_of_sticks);
        formData.append("weight", form.weight);
        formData.append("material", form.material);

        form.newImages.forEach((file) => {
          formData.append("myFiles", file);
        });

        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/api/product/create-new-product`,
          {
            method: "POST",
            headers: { token: sessionStorage.getItem("adminToken") },
            body: formData,
          }
        );
        const json = await response.json();

        if (json.success) {
          toast.success(json.message);
          setTimeout(() => setShowForm(false), 1000);
        } else {
          toast.error(json.message || "Failed to add product");
        }
      } 
      else {
        
        const detailsResponse = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/api/product/update-product-details`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              token: sessionStorage.getItem("adminToken"),
            },
            body: JSON.stringify({
              _id: product._id,
              productname: form.productname,
              brandname: form.brandname,
              category: form.category,
              fragrance_type: form.fragrance_type,
              mrp: form.mrp,
              discount_rate: form.discount_rate,
              actual_price: form.actual_price,
              stock: form.stock,
              product_description: form.product_description,
              burning_time: form.burning_time,
              number_of_sticks: form.number_of_sticks,
              weight: form.weight,
              material: form.material,
            }),
          }
        );
        const detailsJson = await detailsResponse.json();

        if (!detailsJson.success) {
          toast.error(detailsJson.message || "Failed to update details");
          setIsPending(false);
          return; 
        }

        
        if (form.newImages.length > 0) {
          for (let i = 0; i < form.newImages.length; i++) {
            const imageFormData = new FormData();
            imageFormData.append("_id", product._id);
            
            imageFormData.append("index", form.existingImages.length + i);
            imageFormData.append("myFiles", form.newImages[i]);

            const imgResponse = await fetch(
              `${import.meta.env.VITE_API_BASE_URL}/api/product/update-product-image`,
              {
                method: "PUT",
                headers: { token: sessionStorage.getItem("adminToken") },
                body: imageFormData,
              }
            );
            const imgJson = await imgResponse.json();
            if (!imgJson.success) {
              toast.error(imgJson.message || "Image update failed");
              setIsPending(false);
              return;
            }
          }
        }

        toast.success("Product updated successfully");
        setTimeout(() => setShowForm(false), 1000);
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong, please try again");
    } finally {
      setIsPending(false);
    }
  };

  const isEditMode = !!product;

  return (
    <div className="flex h-screen flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
      <Toaster />
      <div className="flex flex-col overflow-y-auto w-full min-h-0 mx-auto max-w-7xl px-4 py-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">
              {isEditMode ? "Edit Product" : "Add Product"}
            </h1>
            <p className="mt-1 text-sm text-white">Fill product details</p>
          </div>
          <button
            onClick={() => setShowForm(false)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6">
          {/* Product Name */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold">Product Name</label>
            <input type="text" name="productname" value={form.productname} onChange={handleChange} placeholder="e.g. Lavender Incense Sticks" className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white" />
          </div>

          {/* Brand Name */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold">Brand Name</label>
            <input type="text" name="brandname" value={form.brandname} onChange={handleChange} placeholder="e.g. Aaradhya" className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white" />
          </div>

          {/* Category + Fragrance */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Category</label>
              <input type="text" name="category" value={form.category} onChange={handleChange} placeholder="e.g. Incense Sticks" className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Fragrance Type</label>
              <input type="text" name="fragrance_type" value={form.fragrance_type} onChange={handleChange} placeholder="e.g. Lavender, Rose" className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white" />
            </div>
          </div>

          {/* MRP + Discount + Actual Price */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-semibold">MRP</label>
              <input type="number" name="mrp" value={form.mrp} onChange={handleChange} placeholder="e.g. 199" className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Discount Rate (%)</label>
              <input type="number" name="discount_rate" value={form.discount_rate} onChange={handleChange} placeholder="e.g. 20" className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Actual Price</label>
              <input type="number" name="actual_price" value={form.actual_price} onChange={handleChange} placeholder="e.g. 159" className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white" />
            </div>
          </div>

          {/* Stock + Number of Sticks */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Stock</label>
              <input type="number" name="stock" value={form.stock} onChange={handleChange} placeholder="e.g. 100" className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Number of Sticks</label>
              <input type="number" name="number_of_sticks" value={form.number_of_sticks} onChange={handleChange} placeholder="e.g. 50" className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white" />
            </div>
          </div>

          {/* Burning Time + Weight + Material */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Burning Time</label>
              <input type="text" name="burning_time" value={form.burning_time} onChange={handleChange} placeholder="e.g. 45 mins" className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Weight</label>
              <input type="text" name="weight" value={form.weight} onChange={handleChange} placeholder="e.g. 100g" className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Material</label>
              <input type="text" name="material" value={form.material} onChange={handleChange} placeholder="e.g. Bamboo, Charcoal" className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white" />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold">Product Description</label>
            <textarea name="product_description" value={form.product_description} onChange={handleChange} rows={4} placeholder="Write about product..." className="w-full resize-none rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white" />
          </div>

          {/* Images */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold">Images</label>
            <input type="file" accept="image/*" multiple onChange={handleImageChange} className="w-full file:bg-black file:text-white file:p-2 file:rounded file:mr-4 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm outline-none focus:border-zinc-900 focus:bg-white" />

            {(form.existingImages.length > 0 || form.newImages.length > 0) && (
              <div className="mt-4 flex flex-wrap gap-4">
                
                {form.existingImages.map((img, index) => (
                  <div key={`old-${index}`} className="relative">
                    <button type="button" onClick={() => removeExistingImage(index)} className="absolute top-0 right-0 z-10 rounded-full bg-white p-1 text-black hover:bg-red-600 hover:text-white">✕</button>
                    <img src={img} alt={`Old ${index}`} className="h-32 w-32 object-cover rounded-xl" />
                  </div>
                ))}
                
                {form.newImages.map((file, index) => (
                  <div key={`new-${index}`} className="relative">
                    <button type="button" onClick={() => removeNewImage(index)} className="absolute top-0 right-0 z-10 rounded-full bg-white p-1 text-black hover:bg-red-600 hover:text-white">✕</button>
                    <img src={URL.createObjectURL(file)} alt={`Preview ${index}`} className="h-32 w-32 object-cover rounded-xl" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <button type="submit" disabled={isPending} className="mt-4 w-full rounded-xl bg-black py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.98] disabled:opacity-50">
            {isPending ? (isEditMode ? "Updating Product..." : "Adding Product...") : isEditMode ? "Update Product" : "Add Product"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;