"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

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
minimumOrderQuantity: number;
leadTime: string | null;
image: string | null;
videoUrl: string | null;
isActive: boolean;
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
const number = Number(price);

if (Number.isNaN(number)) {
return price;
}

return `TZS ${number.toLocaleString("en-TZ")}`;
}

export default function ProductsPage() {
const [products, setProducts] = useState<Product[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");
const [cartCount, setCartCount] = useState(0);

useEffect(() => {
let cancelled = false;

async function loadProducts() {
  try {
    setLoading(true);
    setError("");

    const response = await fetch(
      "/api/products/public",
      {
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Failed to load products."
      );
    }

    if (!cancelled) {
      setProducts(
        Array.isArray(data.products)
          ? data.products
          : []
      );
    }
  } catch (err) {
    console.error("Products loading error:", err);

    if (!cancelled) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load products."
      );
    }
  } finally {
    if (!cancelled) {
      setLoading(false);
    }
  }
}

loadProducts();

return () => {
  cancelled = true;
};

}, []);

// CART COUNT
useEffect(() => {
const updateCartCount = () => {
try {
const savedCart =
localStorage.getItem("klicl-cart");

    if (!savedCart) {
      setCartCount(0);
      return;
    }

    const cart = JSON.parse(savedCart);

    const totalItems = Array.isArray(cart)
      ? cart.reduce(
          (
            total: number,
            item: {
              quantity?: number;
            }
          ) =>
            total +
            Number(item.quantity || 0),
          0
        )
      : 0;

    setCartCount(totalItems);
  } catch {
    setCartCount(0);
  }
};

updateCartCount();

window.addEventListener(
  "storage",
  updateCartCount
);

window.addEventListener(
  "klicl-cart-updated",
  updateCartCount
);

return () => {
  window.removeEventListener(
    "storage",
    updateCartCount
  );

  window.removeEventListener(
    "klicl-cart-updated",
    updateCartCount
  );
};

}, []);

return ( <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
{/* HEADER */} <section className="border-b border-[#8a5a35]/15 bg-[#241812] text-white"> <div className="mx-auto max-w-7xl px-6 py-10"> <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"> <div> <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#d6b08a]">
KLICL Digital Marketplace </p>

          <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">
            Our Products
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-white/70">
            Explore KLICL leather, footwear and
            industrial products made for
            individuals, schools, organizations
            and bulk buyers.
          </p>
        </div>

        {/* CART SHORTCUT */}
        <Link
          href="/cart"
          className="inline-flex shrink-0 items-center justify-center gap-3 rounded-xl bg-white px-5 py-3 font-semibold text-[#241812] shadow-lg transition hover:bg-[#ead8c8]"
        >
          <span className="text-lg">🛒</span>

          <span>
            View Cart
          </span>

          {cartCount > 0 && (
            <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#8a5a35] px-2 text-xs font-bold text-white">
              {cartCount}
            </span>
          )}
        </Link>
      </div>
    </div>
  </section>

  {/* PRODUCTS */}
  <section className="mx-auto max-w-7xl px-6 py-12">
    {loading && (
      <div className="rounded-2xl border border-[#8a5a35]/15 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#8a5a35]/20 border-t-[#8a5a35]" />

        <p className="mt-4 text-sm text-[#241812]/60">
          Loading products...
        </p>
      </div>
    )}

    {!loading && error && (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
        <h2 className="font-bold text-red-700">
          Unable to load products
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>

        <button
          type="button"
          onClick={() =>
            window.location.reload()
          }
          className="mt-5 rounded-lg bg-[#241812] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3a2920]"
        >
          Try Again
        </button>
      </div>
    )}

    {!loading &&
      !error &&
      products.length === 0 && (
        <div className="rounded-2xl border border-[#8a5a35]/15 bg-white p-10 text-center shadow-sm">
          <h2 className="text-xl font-bold">
            No products available
          </h2>

          <p className="mt-2 text-sm text-[#241812]/60">
            Products will appear here once they
            are published by KLICL.
          </p>
        </div>
      )}

    {!loading &&
      !error &&
      products.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <article
              key={product.id}
              className="group overflow-hidden rounded-2xl border border-[#8a5a35]/15 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              {/* IMAGE */}
              <div className="relative aspect-[4/3] overflow-hidden bg-[#eee7df]">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <div className="text-center">
                      <div className="text-4xl">
                        👞
                      </div>

                      <p className="mt-2 text-xs text-[#241812]/40">
                        No image
                      </p>
                    </div>
                  </div>
                )}

                <div className="absolute left-4 top-4">
                  <span className="rounded-full bg-[#241812]/90 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                    {categoryLabels[
                      product.category
                    ] ||
                      product.category}
                  </span>
                </div>

                <div className="absolute right-4 top-4">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur-sm ${
                      product.stockQuantity > 0
                        ? "bg-white/90 text-green-700"
                        : "bg-red-600/90 text-white"
                    }`}
                  >
                    {product.stockQuantity > 0
                      ? "In Stock"
                      : "Out of Stock"}
                  </span>
                </div>
              </div>

              {/* CONTENT */}
              <div className="p-5">
                {product.brand && (
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8a5a35]">
                    {product.brand}
                  </p>
                )}

                <h2 className="mt-1 line-clamp-2 text-xl font-bold text-[#241812]">
                  {product.name}
                </h2>

                <p className="mt-3 line-clamp-2 min-h-[42px] text-sm leading-6 text-[#241812]/60">
                  {product.shortDescription ||
                    "Quality KLICL product made in Tanzania."}
                </p>

                <div className="mt-5">
                  <p className="text-xl font-bold text-[#8a5a35]">
                    {formatPrice(product.price)}
                  </p>

                  {product.minimumOrderQuantity >
                    1 && (
                    <p className="mt-1 text-xs text-[#241812]/50">
                      Minimum order:{" "}
                      {
                        product.minimumOrderQuantity
                      }{" "}
                      units
                    </p>
                  )}
                </div>

                <Link
                  href={`/products/product/${product.id}`}
                  className="mt-5 block w-full rounded-xl bg-[#241812] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#8a5a35]"
                >
                  View Product
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
  </section>
</main>

);
}