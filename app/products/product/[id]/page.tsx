
"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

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
  price: string;
  stockQuantity: number;
  reservedQuantity: number;
  availableStock: number;
  minimumOrderQuantity: number;
  leadTime: string | null;
  image: string | null;
  videoUrl: string | null;
  isActive: boolean;
};

type CartItem = {
  id: number;
  name: string;
  sku: string;
  image: string | null;
  price: number;
  currency?: string;
  quantity: number;
  size?: string | null;
  color?: string | null;
};

const categoryLabels: Record<string, string> = {
  DEFENCE_BOOTS: "Defence Boots",
  SCHOOL_SHOES: "School Shoes",
  SAFETY_FOOTWEAR: "Safety Footwear",
  CIVILIAN_SHOES: "Civilian Shoes",
  SLIPPERS: "Slippers",
  LEATHER: "Leather",
  LEATHER_ARTICLES: "Leather Articles",
  SOLES: "Soles",
};

function formatPrice(price: string) {
  const value = Number(price);

  if (Number.isNaN(value)) return price;

  return `TZS ${value.toLocaleString("en-TZ")}`;
}

function parseSizes(sizes: string | null): string[] {
  if (!sizes) return [];

  const cleaned = sizes.trim();
  if (!cleaned) return [];

  const rangeMatch = cleaned.match(/^(\d+)\s*-\s*(\d+)$/);

  if (rangeMatch) {
    const start = Number(rangeMatch[1]);
    const end = Number(rangeMatch[2]);

    if (start <= end && end - start <= 30) {
      const result: string[] = [];

      for (let i = start; i <= end; i++) {
        result.push(String(i));
      }

      return result;
    }
  }

  return cleaned
    .split(/[,/|]+/)
    .map((size) => size.trim())
    .filter(Boolean);
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();

  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const minimumOrder = Math.max(
    Number(product?.minimumOrderQuantity) || 1,
    1
  );

  const availableStock = Math.max(
    0,
    Number(product?.availableStock) || 0
  );

  const isOutOfStock = availableStock < minimumOrder;

  const availableSizes = parseSizes(product?.sizes ?? null);
  const requiresSize = availableSizes.length > 0;

  async function addToCart(): Promise<boolean> {
    if (!product || addingToCart || isOutOfStock) {
      return false;
    }

    if (requiresSize && !selectedSize) {
      alert("Please select a size before adding this product to cart.");
      return false;
    }

    const finalQuantity = Math.floor(Number(quantity));

    if (
      !Number.isFinite(finalQuantity) ||
      finalQuantity < minimumOrder ||
      finalQuantity > availableStock
    ) {
      alert(
        `Available stock is ${availableStock} units. Minimum order is ${minimumOrder} units.`
      );
      return false;
    }

    setAddingToCart(true);
    setAddedToCart(false);

    try {
      const storedCart = localStorage.getItem("klicl-cart");
      const parsedCart: unknown = JSON.parse(storedCart || "[]");

      if (!Array.isArray(parsedCart)) {
        throw new Error("Cart data is invalid.");
      }

      const existingCart = parsedCart as CartItem[];

      const existingIndex = existingCart.findIndex(
        (item) =>
          Number(item.id) === product.id &&
          (item.size || "") === (selectedSize || "")
      );

      const currentCartQuantity =
        existingIndex >= 0
          ? Math.max(
              0,
              Number(existingCart[existingIndex].quantity) || 0
            )
          : 0;

      const resultingQuantity = currentCartQuantity + finalQuantity;

      if (resultingQuantity > availableStock) {
        alert(
          `Available stock is ${availableStock} units. You already have ${currentCartQuantity} units in your cart, so you cannot add ${finalQuantity} more.`
        );
        return false;
      }

      if (existingIndex >= 0) {
        existingCart[existingIndex] = {
          ...existingCart[existingIndex],
          id: product.id,
          name: product.name,
          sku: product.sku,
          image: product.image,
          price: Number(product.price) || 0,
          currency: "TZS",
          size: selectedSize || "",
          quantity: resultingQuantity,
        };
      } else {
        existingCart.push({
          id: product.id,
          name: product.name,
          sku: product.sku,
          image: product.image,
          price: Number(product.price) || 0,
          currency: "TZS",
          quantity: finalQuantity,
          size: selectedSize || "",
          color: "",
        });
      }

      localStorage.setItem("klicl-cart", JSON.stringify(existingCart));
      window.dispatchEvent(new Event("klicl-cart-updated"));

      setAddedToCart(true);
      return true;
    } catch (error) {
      console.error("Add to cart error:", error);

      alert(
        "Unable to add this product to your cart. Please try again."
      );

      return false;
    } finally {
      setAddingToCart(false);
    }
  }

  function increaseQuantity() {
    if (!product || isOutOfStock) return;

    setQuantity((current) =>
      Math.min(current + 1, availableStock)
    );

    setAddedToCart(false);
  }

  function decreaseQuantity() {
    if (!product) return;

    setQuantity((current) =>
      Math.max(current - 1, minimumOrder)
    );

    setAddedToCart(false);
  }

  function handleQuantityChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    if (!product || isOutOfStock) return;

    const rawValue = event.target.value;

    if (rawValue === "") {
      setQuantity(minimumOrder);
      setAddedToCart(false);
      return;
    }

    const value = Number(rawValue);

    if (!Number.isFinite(value)) return;

    setQuantity(
      Math.min(
        Math.max(Math.floor(value), minimumOrder),
        availableStock
      )
    );

    setAddedToCart(false);
  }

  async function handleBuyNow() {
    const success = await addToCart();

    if (success) {
      router.push("/cart");
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadProduct() {
      if (!id) {
        setError("Product ID is missing.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/products/public/${encodeURIComponent(String(id))}`,
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok || !data.success || !data.product) {
          throw new Error(data.message || "Product not found.");
        }

        const fetchedProduct = data.product;

        const totalStock = Math.max(
          0,
          Number(fetchedProduct.stockQuantity) || 0
        );

        const reservedStock = Math.max(
          0,
          Number(fetchedProduct.reservedQuantity) || 0
        );

        const calculatedAvailableStock = Math.max(
          0,
          totalStock - reservedStock
        );

        const apiAvailableStock = Number(
          fetchedProduct.availableStock
        );

        const normalizedProduct: Product = {
          ...fetchedProduct,
          stockQuantity: totalStock,
          reservedQuantity: reservedStock,
          availableStock: Number.isFinite(apiAvailableStock)
            ? Math.max(
                0,
                Math.min(apiAvailableStock, totalStock)
              )
            : calculatedAvailableStock,
          minimumOrderQuantity: Math.max(
            1,
            Number(fetchedProduct.minimumOrderQuantity) || 1
          ),
        };

        if (cancelled) return;

        setProduct(normalizedProduct);
        setSelectedSize("");
        setQuantity(normalizedProduct.minimumOrderQuantity);
        setAddedToCart(false);
      } catch (err) {
        console.error("Product detail error:", err);

        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load product."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const whatsappMessage = product
    ? encodeURIComponent(
        `Hello KLICL, I am interested in ${product.name} (SKU: ${product.sku}). Please provide more information.`
      )
    : "";

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f5f1eb] px-6 py-20 text-[#241812]">
        <div className="mx-auto max-w-7xl rounded-2xl bg-white p-12 text-center shadow-sm">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#8a5a35]/20 border-t-[#8a5a35]" />

          <p className="mt-5 text-sm text-[#241812]/60">
            Loading product...
          </p>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="min-h-screen bg-[#f5f1eb] px-6 py-20 text-[#241812]">
        <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-white p-10 text-center shadow-sm">
          <div className="text-5xl">⚠️</div>

          <h1 className="mt-5 text-2xl font-bold">
            Product Not Found
          </h1>

          <p className="mt-3 text-sm text-[#241812]/60">
            {error || "This product is unavailable."}
          </p>

          <Link
            href="/products"
            className="mt-7 inline-block rounded-xl bg-[#241812] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#8a5a35]"
          >
            ← Back to Products
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      {/* PRODUCT DETAIL NAVBAR */}
      <nav className="sticky top-0 z-40 border-b border-[#8a5a35]/15 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link
            href="/products"
            className="text-sm font-semibold text-[#8a5a35] transition hover:text-[#241812]"
          >
            ← Back to Products
          </Link>

          <Link
            href={`/quote?product=${product.id}`}
            className="shrink-0 rounded-lg bg-[#241812] px-4 py-3 text-center text-xs font-bold text-white transition hover:bg-[#8a5a35] sm:px-5 sm:text-sm"
          >
            Request a Quote →
          </Link>
        </div>
      </nav>

      <section className="mx-auto max-w-7xl px-6 py-10 md:py-14">
        <div className="grid gap-10 lg:grid-cols-2">
          {/* PRODUCT IMAGE */}
          <div>
            <div className="relative overflow-hidden rounded-3xl bg-[#eee7df] shadow-sm">
              <div className="aspect-square">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <div className="text-center">
                      <div className="text-7xl">👞</div>
                      <p className="mt-3 text-sm text-[#241812]/40">
                        No product image
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="absolute left-5 top-5">
                <span className="rounded-full bg-[#241812]/90 px-4 py-2 text-xs font-semibold text-white">
                  {categoryLabels[product.category] || product.category}
                </span>
              </div>
            </div>
          </div>

          {/* PRODUCT INFORMATION */}
          <div className="flex flex-col justify-center">
            {product.brand && (
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#8a5a35]">
                {product.brand}
              </p>
            )}

            <h1 className="mt-2 text-4xl font-bold leading-tight md:text-5xl">
              {product.name}
            </h1>

            <p className="mt-3 text-sm text-[#241812]/45">
              SKU: {product.sku}
            </p>

            {product.shortDescription && (
              <p className="mt-6 text-lg leading-8 text-[#241812]/70">
                {product.shortDescription}
              </p>
            )}

            <div className="mt-7">
              <p className="text-3xl font-bold text-[#8a5a35]">
                {formatPrice(product.price)}
              </p>

              {minimumOrder > 1 && (
                <p className="mt-1 text-sm text-[#241812]/50">
                  Minimum order: {minimumOrder} units
                </p>
              )}
            </div>

            {/* STOCK STATUS */}
            <div className="mt-5">
              {isOutOfStock ? (
                <div className="flex flex-col items-start gap-2">
                  <span className="inline-flex rounded-full bg-red-100 px-4 py-2 text-sm font-semibold text-red-700">
                    Out of Stock
                  </span>

                  <p className="text-xs text-[#241812]/50">
                    {availableStock} units available. Minimum order is{" "}
                    {minimumOrder}.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-start gap-2">
                  <span className="inline-flex rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">
                    ✓ In Stock — {availableStock} units available
                  </span>

                  {product.reservedQuantity > 0 && (
                    <p className="text-xs text-[#241812]/50">
                      {product.reservedQuantity} units reserved
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* SIZE SELECTION */}
            {requiresSize && (
              <div className="mt-7">
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-bold">
                    Select Size
                  </label>

                  {selectedSize && (
                    <span className="text-sm font-semibold text-[#8a5a35]">
                      Selected: {selectedSize}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-3">
                  {availableSizes.map((size) => {
                    const isSelected = selectedSize === size;

                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setSelectedSize(size);
                          setAddedToCart(false);
                        }}
                        disabled={isOutOfStock || addingToCart}
                        className={`min-w-[58px] rounded-xl border px-4 py-3 text-sm font-bold transition ${
                          isSelected
                            ? "border-[#241812] bg-[#241812] text-white shadow-md"
                            : "border-[#241812]/15 bg-white text-[#241812] hover:border-[#8a5a35] hover:bg-[#f5f1eb]"
                        } ${
                          isOutOfStock
                            ? "cursor-not-allowed opacity-50"
                            : ""
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>

                {!selectedSize && !isOutOfStock && (
                  <p className="mt-3 text-xs text-[#241812]/50">
                    Please select your preferred size before adding to cart.
                  </p>
                )}
              </div>
            )}

            {/* QUANTITY */}
            {!isOutOfStock && (
              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold">
                    Quantity
                  </label>

                  <span className="text-xs text-[#241812]/50">
                    Minimum: {minimumOrder}
                  </span>
                </div>

                <div className="mt-3 flex h-12 w-fit overflow-hidden rounded-xl border border-[#241812]/15 bg-white">
                  <button
                    type="button"
                    onClick={decreaseQuantity}
                    disabled={quantity <= minimumOrder}
                    className="w-12 text-xl font-bold transition hover:bg-[#f5f1eb] disabled:cursor-not-allowed disabled:opacity-30"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>

                  <input
                    type="number"
                    min={minimumOrder}
                    max={availableStock}
                    value={quantity}
                    onChange={handleQuantityChange}
                    disabled={addingToCart}
                    className="w-20 border-x border-[#241812]/10 text-center text-sm font-bold outline-none disabled:bg-gray-100"
                    aria-label="Quantity"
                  />

                  <button
                    type="button"
                    onClick={increaseQuantity}
                    disabled={
                      quantity >= availableStock || addingToCart
                    }
                    className="w-12 text-xl font-bold transition hover:bg-[#f5f1eb] disabled:cursor-not-allowed disabled:opacity-30"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <p className="mt-2 text-xs text-[#241812]/45">
                  Available stock: {availableStock} units
                </p>
              </div>
            )}

            {/* ACTION BUTTONS */}
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={addToCart}
                disabled={
                  addingToCart ||
                  addedToCart ||
                  isOutOfStock ||
                  (requiresSize && !selectedSize)
                }
                className={`rounded-xl px-6 py-4 text-center text-sm font-bold transition ${
                  isOutOfStock
                    ? "cursor-not-allowed bg-gray-200 text-gray-500"
                    : addedToCart
                    ? "cursor-default bg-green-600 text-white"
                    : requiresSize && !selectedSize
                    ? "cursor-not-allowed bg-gray-200 text-gray-500"
                    : "bg-[#241812] text-white hover:bg-[#8a5a35] disabled:cursor-not-allowed disabled:opacity-60"
                }`}
              >
                {isOutOfStock
                  ? "Out of Stock"
                  : addingToCart
                  ? "Adding..."
                  : addedToCart
                  ? "✓ Added to Cart"
                  : requiresSize && !selectedSize
                  ? "Select Size"
                  : "Add to Cart"}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={
                  addingToCart ||
                  isOutOfStock ||
                  (requiresSize && !selectedSize)
                }
                className="rounded-xl border border-[#241812]/20 bg-white px-6 py-4 text-center text-sm font-bold transition hover:border-[#8a5a35] hover:bg-[#f5f1eb] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Buy Now
              </button>
            </div>

            {/* WHATSAPP INQUIRY */}
            <a
              href={`https://wa.me/?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 block rounded-xl border border-green-600/20 bg-green-50 px-6 py-4 text-center text-sm font-bold text-green-700 transition hover:bg-green-100"
            >
              WhatsApp Inquiry
            </a>
          </div>
        </div>

        {/* PRODUCT DETAILS */}
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          <div className="rounded-3xl border border-[#8a5a35]/15 bg-white p-7 shadow-sm lg:col-span-2">
            <h2 className="text-2xl font-bold">
              Product Information
            </h2>

            {product.description && (
              <div className="mt-5">
                <h3 className="font-bold">Description</h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#241812]/65">
                  {product.description}
                </p>
              </div>
            )}

            {product.sellingPoints && (
              <div className="mt-6">
                <h3 className="font-bold">Selling Points</h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#241812]/65">
                  {product.sellingPoints}
                </p>
              </div>
            )}

            {product.features && (
              <div className="mt-6">
                <h3 className="font-bold">Features</h3>
                <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#241812]/65">
                  {product.features}
                </p>
              </div>
            )}

            {product.materials && (
              <div className="mt-6">
                <h3 className="font-bold">Materials</h3>
                <p className="mt-2 text-sm leading-7 text-[#241812]/65">
                  {product.materials}
                </p>
              </div>
            )}
          </div>

          {/* SPECIFICATIONS */}
          <div className="rounded-3xl border border-[#8a5a35]/15 bg-white p-7 shadow-sm">
            <h2 className="text-2xl font-bold">
              Specifications
            </h2>

            <div className="mt-5 divide-y divide-[#8a5a35]/10">
              {product.suitableFor && (
                <Specification
                  label="Suitable For"
                  value={product.suitableFor}
                />
              )}

              {product.targetCustomer && (
                <Specification
                  label="Target Customer"
                  value={product.targetCustomer}
                />
              )}

              {product.sizes && (
                <Specification
                  label="Available Sizes"
                  value={product.sizes}
                />
              )}

              {product.colors && (
                <Specification
                  label="Colors"
                  value={product.colors}
                />
              )}

              {product.warranty && (
                <Specification
                  label="Warranty"
                  value={product.warranty}
                />
              )}

              {product.leadTime && (
                <Specification
                  label="Lead Time"
                  value={`${product.leadTime} days`}
                />
              )}

              <Specification
                label="Customization"
                value={
                  product.customizationAvailable
                    ? "Available"
                    : "Not available"
                }
              />

              <Specification
                label="Minimum Order"
                value={`${minimumOrder} unit${
                  minimumOrder === 1 ? "" : "s"
                }`}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function Specification({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-5 py-4">
      <span className="text-sm text-[#241812]/50">
        {label}
      </span>

      <span className="max-w-[60%] text-right text-sm font-semibold text-[#241812]">
        {value}
      </span>
    </div>
  );
}
