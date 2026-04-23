import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createProduct } from "../services/productService";
import { PRODUCT_CATEGORIES } from "../constants/categories";

const AddProductPage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
    usedDuration: "",
    images: []
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const imageCount = form.images?.length || 0;
    if (imageCount < 3 || imageCount > 5) {
      setError("Please upload minimum 3 and maximum 5 product photos.");
      return;
    }

    const fd = new FormData();
    fd.append("title", form.title);
    fd.append("description", form.description);
    fd.append("price", form.price);
    fd.append("category", form.category);
    fd.append("usedDuration", form.usedDuration);
    Array.from(form.images).forEach((img) => fd.append("images", img));
    try {
      setError("");
      await createProduct(fd);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create listing. Please try again.");
    }
  };

  const handleAddImages = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const existing = form.images || [];
    const existingIds = new Set(existing.map((file) => `${file.name}-${file.size}-${file.lastModified}`));
    const uniqueNew = selectedFiles.filter(
      (file) => !existingIds.has(`${file.name}-${file.size}-${file.lastModified}`)
    );
    const nextImages = [...existing, ...uniqueNew];

    if (nextImages.length > 5) {
      setError("You can upload maximum 5 photos.");
      e.target.value = "";
      return;
    }

    setForm({ ...form, images: nextImages });
    setError("");
    e.target.value = "";
  };

  const handleRemoveImage = (indexToRemove) => {
    const nextImages = form.images.filter((_, index) => index !== indexToRemove);
    setForm({ ...form, images: nextImages });
    setError("");
  };

  return (
    <div className="max-w-xl mx-auto mt-8 bg-white p-6 rounded shadow">
      <h1 className="text-2xl font-bold mb-4">Add Product</h1>
      <form className="space-y-3" onSubmit={handleSubmit}>
        <input className="w-full border p-2 rounded" placeholder="Title" onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea className="w-full border p-2 rounded" placeholder="Description" onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input className="w-full border p-2 rounded" type="number" placeholder="Price" onChange={(e) => setForm({ ...form, price: e.target.value })} />
        <select
          className="w-full border p-2 rounded bg-white"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          required
        >
          <option value="">Select Category</option>
          {PRODUCT_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <input className="w-full border p-2 rounded" placeholder="Used Duration" onChange={(e) => setForm({ ...form, usedDuration: e.target.value })} />
        <div className="w-full border border-slate-300 rounded-xl p-3 bg-slate-50">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <p className="font-semibold text-slate-900">Add Photos</p>
              <p className="text-xs text-slate-600">Minimum 3 and maximum 5 photos</p>
            </div>
            <button
              type="button"
              className="bg-white border border-slate-300 px-3 py-1.5 rounded-md text-sm font-medium hover:bg-slate-100"
              onClick={() => fileInputRef.current?.click()}
            >
              Add file
            </button>
          </div>

          <input
            ref={fileInputRef}
            className="hidden"
            type="file"
            multiple
            accept="image/*"
            onChange={handleAddImages}
          />

          {form.images.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {form.images.map((file, index) => (
                <div
                  key={`${file.name}-${file.size}-${file.lastModified}`}
                  className="flex items-center gap-2 rounded-full border border-emerald-300 bg-white px-3 py-1.5 text-sm"
                >
                  <span className="max-w-[180px] truncate">{file.name}</span>
                  <button
                    type="button"
                    className="text-rose-600 font-bold leading-none"
                    onClick={() => handleRemoveImage(index)}
                    aria-label={`Remove ${file.name}`}
                  >
                    x
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No photos selected yet.</p>
          )}
        </div>
        <p className="text-xs text-slate-600">{form.images.length}/5 photos selected.</p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="w-full bg-blue-600 text-white p-2 rounded">Create Listing</button>
      </form>
    </div>
  );
};

export default AddProductPage;
