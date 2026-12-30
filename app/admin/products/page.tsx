"use client";

import { useEffect, useState } from "react";

type Product = {
  id: number;
  name: string;
  sku: string;
  category: string;
  brand: string | null;

  shortDescription: string | null;
  description: string | null;
  materials: string | null;
  suitableFor: string | null;
  targetCustomer: string | null;
  sellingPoints: string | null;

  features: string | null;
  sizes: string | null;
  colors: string | null;
  customizationAvailable: boolean;
  warranty: string | null;

  price: string | number;
  stockQuantity: number;
  minimumOrderQuantity: number;
  leadTime: string | null;

  image: string | null;
  videoUrl: string | null;

    isActive: boolean;
  isTrending: boolean;
  createdAt: string;
  updatedAt: string;
};

const categories = [
  { value: "DEFENCE_BOOTS", label: "Defence Boots" },
  { value: "SCHOOL_SHOES", label: "School Shoes" },
  { value: "SAFETY_FOOTWEAR", label: "Safety Footwear" },
  { value: "CIVILIAN_SHOES", label: "Civilian Shoes" },
  { value: "SLIPPERS", label: "Slippers" },
  { value: "LEATHER", label: "Leather" },
  { value: "LEATHER_ARTICLES", label: "Leather Articles" },
  { value: "SOLES", label: "Soles" },
];

const emptyForm = {
  name: "",
  sku: "",
  category: "SCHOOL_SHOES",
  brand: "",

  shortDescription: "",
  description: "",
  materials: "",
  suitableFor: "",
  targetCustomer: "",
  sellingPoints: "",

  features: "",
  sizes: "",
  colors: "",
  customizationAvailable: false,
  warranty: "",

  price: "",
  stockQuantity: "0",
  minimumOrderQuantity: "1",
  leadTime: "",

  image: "",
  videoUrl: "",
};

type FormState = typeof emptyForm;

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [form, setForm] = useState<FormState>(emptyForm);

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

    const [updatingTrendingId, setUpdatingTrendingId] =
    useState<number | null>(null);

  async function loadProducts() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/products", {
        method: "GET",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load products."
        );
      }

      setProducts(data.products || []);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load products."
      );
    } finally {
      setLoading(false);
    }
  }

    async function toggleTrending(product: Product) {
    try {
      setUpdatingTrendingId(product.id);
      setMessage("");
      setError("");

      const response = await fetch(
        `/api/products/${product.id}/trending`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            isTrending: !product.isTrending,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update Product Marquee."
        );
      }

      setProducts((currentProducts) =>
        currentProducts.map((item) =>
          item.id === product.id
            ? {
                ...item,
                isTrending: data.product.isTrending,
              }
            : item
        )
      );

      setMessage(data.message);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update Product Marquee."
      );
    } finally {
      setUpdatingTrendingId(null);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const target = e.target;
    const name = target.name as keyof FormState;

    if (
      target instanceof HTMLInputElement &&
      target.type === "checkbox"
    ) {
      setForm((previous) => ({
        ...previous,
        [name]: target.checked,
      }));

      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: target.value,
    }));
  }

  function handleImageChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError(
        "Only JPG, PNG and WEBP images are allowed."
      );

      e.target.value = "";
      setImageFile(null);
      setImagePreview("");

      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");

      e.target.value = "";
      setImageFile(null);
      setImagePreview("");

      return;
    }

    setError("");
    setImageFile(file);

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  }

  function resetForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview("");
  }

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview("");
    setMessage("");
    setError("");
    setShowForm(true);
  }

  function openEditForm(product: Product) {
    setEditingId(product.id);

    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      brand: product.brand || "",

      shortDescription: product.shortDescription || "",
      description: product.description || "",
      materials: product.materials || "",
      suitableFor: product.suitableFor || "",
      targetCustomer: product.targetCustomer || "",
      sellingPoints: product.sellingPoints || "",

      features: product.features || "",
      sizes: product.sizes || "",
      colors: product.colors || "",
      customizationAvailable:
        product.customizationAvailable,
      warranty: product.warranty || "",

      price: String(product.price),
      stockQuantity: String(product.stockQuantity),
      minimumOrderQuantity: String(
        product.minimumOrderQuantity
      ),
      leadTime: product.leadTime || "",

      image: product.image || "",
      videoUrl: product.videoUrl || "",
    });

    setImageFile(null);
    setImagePreview(product.image || "");

    setMessage("");
    setError("");
    setShowForm(true);
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      let imageUrl = form.image;

      if (imageFile) {
        const uploadData = new FormData();

        uploadData.append("file", imageFile);

        const uploadResponse = await fetch(
          "/api/uploads/products",
          {
            method: "POST",
            credentials: "include",
            body: uploadData,
          }
        );

        const uploadResult =
          await uploadResponse.json();

        if (!uploadResponse.ok) {
          throw new Error(
            uploadResult.message ||
              "Failed to upload product image."
          );
        }

        imageUrl = uploadResult.imageUrl;
      }

      const payload = {
        ...form,
        image: imageUrl,
        price: Number(form.price),
        stockQuantity: Number(form.stockQuantity),
        minimumOrderQuantity: Number(
          form.minimumOrderQuantity
        ),
      };

      const url =
        editingId === null
          ? "/api/products"
          : `/api/products/${editingId}`;

      const method =
        editingId === null ? "POST" : "PUT";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to save product."
        );
      }

      setMessage(
        editingId === null
          ? "Product created successfully."
          : "Product updated successfully."
      );

      resetForm();

      await loadProducts();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to save product."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleProduct(product: Product) {
    try {
      setMessage("");
      setError("");

      if (product.isActive) {
        const confirmed = window.confirm(
          `Deactivate "${product.name}"?`
        );

        if (!confirmed) {
          return;
        }

        const response = await fetch(
          `/api/products/${product.id}`,
          {
            method: "DELETE",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Failed to deactivate product."
          );
        }

        setMessage(
          "Product deactivated successfully."
        );

        await loadProducts();

        return;
      }

      const response = await fetch(
        `/api/products/${product.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            name: product.name,
            sku: product.sku,
            category: product.category,
            brand: product.brand,

            shortDescription:
              product.shortDescription,
            description: product.description,
            materials: product.materials,
            suitableFor: product.suitableFor,
            targetCustomer:
              product.targetCustomer,
            sellingPoints:
              product.sellingPoints,

            features: product.features,
            sizes: product.sizes,
            colors: product.colors,
            customizationAvailable:
              product.customizationAvailable,
            warranty: product.warranty,

            price: Number(product.price),
            stockQuantity:
              product.stockQuantity,
            minimumOrderQuantity:
              product.minimumOrderQuantity,
            leadTime: product.leadTime,

            image: product.image,
            videoUrl: product.videoUrl,

            isActive: true,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to activate product."
        );
      }

      setMessage(
        "Product activated successfully."
      );

      await loadProducts();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to update product."
      );
    }
  }

  function formatPrice(value: string | number) {
    const amount = Number(value);

    if (!Number.isFinite(amount)) {
      return "-";
    }

    return new Intl.NumberFormat("en-TZ").format(
      amount
    );
  }

  function categoryLabel(value: string) {
    return (
      categories.find(
        (category) => category.value === value
      )?.label || value
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] p-6 text-[#241812]">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#8a5a35]">
              KLICL Admin
            </p>

            <h1 className="mt-1 text-3xl font-bold">
              Product Management
            </h1>

            <p className="mt-2 text-sm text-[#241812]/70">
              Manage KLICL products, pricing, stock and
              customer-facing information.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="rounded-xl bg-[#241812] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8a5a35]"
          >
            + Add Product
          </button>
        </div>

        {message && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {error}
          </div>
        )}

        {showForm && (
          <section className="mb-8 rounded-2xl border border-[#8a5a35]/20 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  {editingId === null
                    ? "Add New Product"
                    : "Edit Product"}
                </h2>

                <p className="mt-1 text-sm text-[#241812]/60">
                  Enter complete product information.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-[#241812]/70 hover:bg-[#f5f1eb]"
              >
                Close
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-8"
            >
              {/* BASIC INFORMATION */}

              <div>
                <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-[#8a5a35]">
                  Basic Information
                </h3>

                <div className="grid gap-4 md:grid-cols-2">
                  <Field
                    label="Product Name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />

                  <Field
                    label="SKU"
                    name="sku"
                    value={form.sku}
                    onChange={handleChange}
                    required
                  />

                  <SelectField
                    label="Category"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    options={categories}
                    required
                  />

                  <Field
                    label="Brand"
                    name="brand"
                    value={form.brand}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* MARKETING CONTENT */}

              <div>
                <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-[#8a5a35]">
                  Marketing Content
                </h3>

                <div className="space-y-4">
                  <Field
                    label="Short Description"
                    name="shortDescription"
                    value={form.shortDescription}
                    onChange={handleChange}
                  />

                  <TextAreaField
                    label="Description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                  />

                  <div className="grid gap-4 md:grid-cols-2">
                    <TextAreaField
                      label="Materials"
                      name="materials"
                      value={form.materials}
                      onChange={handleChange}
                      rows={3}
                    />

                    <TextAreaField
                      label="Suitable For / Uses"
                      name="suitableFor"
                      value={form.suitableFor}
                      onChange={handleChange}
                      rows={3}
                    />

                    <TextAreaField
                      label="Target Customer"
                      name="targetCustomer"
                      value={form.targetCustomer}
                      onChange={handleChange}
                      rows={3}
                    />

                    <TextAreaField
                      label="Selling Points"
                      name="sellingPoints"
                      value={form.sellingPoints}
                      onChange={handleChange}
                      rows={3}
                    />
                  </div>
                </div>
              </div>

              {/* PRODUCT DETAILS */}

              <div>
                <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-[#8a5a35]">
                  Product Details
                </h3>

                <div className="space-y-4">
                  <TextAreaField
                    label="Features"
                    name="features"
                    value={form.features}
                    onChange={handleChange}
                    rows={3}
                  />

                  <div className="grid gap-4 md:grid-cols-2">
                    <Field
                      label="Sizes"
                      name="sizes"
                      value={form.sizes}
                      onChange={handleChange}
                      placeholder="e.g. 38, 39, 40, 41, 42"
                    />

                    <Field
                      label="Colors"
                      name="colors"
                      value={form.colors}
                      onChange={handleChange}
                      placeholder="e.g. Black, Brown"
                    />

                    <Field
                      label="Warranty"
                      name="warranty"
                      value={form.warranty}
                      onChange={handleChange}
                    />

                    <label className="flex items-center gap-3 rounded-xl border border-black/10 px-4 py-3">
                      <input
                        type="checkbox"
                        name="customizationAvailable"
                        checked={
                          form.customizationAvailable
                        }
                        onChange={handleChange}
                        className="h-4 w-4"
                      />

                      <span className="text-sm font-medium">
                        Customization Available
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* COMMERCIAL INFORMATION */}

              <div>
                <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-[#8a5a35]">
                  Commercial Information
                </h3>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <Field
                    label="Price (TZS)"
                    name="price"
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={handleChange}
                    required
                  />

                  <Field
                    label="Stock Quantity"
                    name="stockQuantity"
                    type="number"
                    min="0"
                    value={form.stockQuantity}
                    onChange={handleChange}
                  />

                  <Field
                    label="Minimum Order"
                    name="minimumOrderQuantity"
                    type="number"
                    min="1"
                    value={form.minimumOrderQuantity}
                    onChange={handleChange}
                  />

                  <Field
                    label="Lead Time"
                    name="leadTime"
                    value={form.leadTime}
                    onChange={handleChange}
                    placeholder="e.g. 7-14 days"
                  />
                </div>
              </div>

              {/* MEDIA */}

              <div>
                <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-[#8a5a35]">
                  Media
                </h3>

                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold">
                        Product Image
                      </span>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageChange}
                        className="block w-full cursor-pointer rounded-xl border border-black/10 bg-white px-4 py-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-[#241812] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-[#8a5a35]"
                      />
                    </label>

                    <p className="mt-2 text-xs text-[#241812]/50">
                      JPG, PNG or WEBP. Maximum size: 5 MB.
                    </p>

                    {imagePreview && (
                      <div className="mt-4 overflow-hidden rounded-xl border border-black/10 bg-[#f5f1eb] p-3">
                        <p className="mb-3 text-xs font-semibold text-[#241812]/60">
                          Image Preview
                        </p>

                        <img
                          src={imagePreview}
                          alt="Product preview"
                          className="h-48 w-full rounded-lg object-contain"
                        />
                      </div>
                    )}
                  </div>

                  <Field
                    label="Video URL"
                    name="videoUrl"
                    value={form.videoUrl}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>
              </div>

              {/* BUTTONS */}

              <div className="flex flex-col gap-3 border-t border-black/10 pt-6 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-black/10 px-5 py-3 text-sm font-semibold hover:bg-[#f5f1eb]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#241812] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#8a5a35] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingId === null
                    ? "Create Product"
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* PRODUCTS TABLE */}

        <section className="overflow-hidden rounded-2xl border border-[#8a5a35]/20 bg-white shadow-sm">
          <div className="border-b border-black/10 px-6 py-5">
            <h2 className="text-lg font-bold">
              Products
            </h2>

            <p className="mt-1 text-sm text-[#241812]/60">
              {products.length} product
              {products.length === 1 ? "" : "s"} found
            </p>
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-[#241812]/60">
              Loading products...
            </div>
          ) : products.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-semibold">
                No products yet.
              </p>

              <p className="mt-1 text-sm text-[#241812]/60">
                Click “Add Product” to create your first
                product.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="bg-[#f5f1eb]">
                  <tr>
                    <th className="px-5 py-4 font-bold">
                      Product
                    </th>

                    <th className="px-5 py-4 font-bold">
                      SKU
                    </th>

                    <th className="px-5 py-4 font-bold">
                      Category
                    </th>

                    <th className="px-5 py-4 font-bold">
                      Price
                    </th>

                    <th className="px-5 py-4 font-bold">
                      Stock
                    </th>

                    <th className="px-5 py-4 font-bold">
                      Status
                    </th>

                   <th className="px-5 py-4 font-bold">
  Product Marquee
</th>

<th className="px-5 py-4 font-bold">
  Actions
</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="border-t border-black/5"
                    >
                                          <td className="px-5 py-4">
                        <button
                          type="button"
                          disabled={
                            updatingTrendingId === product.id ||
                            !product.isActive
                          }
                          onClick={() => toggleTrending(product)}
                          className={
                            product.isTrending
                              ? "rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                              : "rounded-lg border border-[#8a5a35]/30 px-3 py-2 text-xs font-semibold text-[#8a5a35] hover:bg-[#f5f1eb] disabled:opacity-50"
                          }
                        >
                          {updatingTrendingId === product.id
                            ? "Updating..."
                            : product.isTrending
                              ? "Remove from Marquee"
                              : "Add to Marquee"}
                        </button>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="h-12 w-12 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#f5f1eb] text-xs text-[#8a5a35]">
                              No Image
                            </div>
                          )}

                          <div>
                            <p className="font-semibold">
                              {product.name}
                            </p>

                            {product.brand && (
                              <p className="text-xs text-[#241812]/50">
                                {product.brand}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 font-mono text-xs">
                        {product.sku}
                      </td>

                      <td className="px-5 py-4">
                        {categoryLabel(product.category)}
                      </td>

                      <td className="px-5 py-4 font-semibold">
                        TZS {formatPrice(product.price)}
                      </td>

                      <td className="px-5 py-4">
                        {product.stockQuantity}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={
                            product.isActive
                              ? "rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800"
                              : "rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800"
                          }
                        >
                          {product.isActive
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              openEditForm(product)
                            }
                            className="rounded-lg border border-black/10 px-3 py-2 text-xs font-semibold hover:bg-[#f5f1eb]"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              toggleProduct(product)
                            }
                            className={
                              product.isActive
                                ? "rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                                : "rounded-lg border border-green-200 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-50"
                            }
                          >
                            {product.isActive
                              ? "Deactivate"
                              : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  min,
  placeholder,
  required = false,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => void;
  type?: string;
  min?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold">
        {label}

        {required && (
          <span className="ml-1 text-red-600">*</span>
        )}
      </span>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        min={min}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-black/30 focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/10"
      />
    </label>
  );
}

function TextAreaField({
  label,
  name,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => void;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold">
        {label}
      </span>

      <textarea
        name={name}
        value={value}
        onChange={onChange}
        rows={rows}
        className="w-full resize-y rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-black/30 focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/10"
      />
    </label>
  );
}

function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  required = false,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => void;
  options: {
    value: string;
    label: string;
  }[];
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold">
        {label}

        {required && (
          <span className="ml-1 text-red-600">*</span>
        )}
      </span>

      <select
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/10"
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}