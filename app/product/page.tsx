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

  price: string | number;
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

function formatPrice(value: string | number) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "Price on request";
  }

  return `TZS ${new Intl.NumberFormat("en-TZ").format(
    amount
  )}`;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/products/public",
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Failed to load products."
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

    loadProducts();
  }, []);

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      {/* HEADER */}

      <section className="border-b border-[#8a5a35]/15 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#8a5a35]">
            KLICL Marketplace
          </p>

          <h1 className="mt-2 text-4xl font-bold tracking-tight md:text-5xl">
            Leather & Footwear
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-[#241812]/65">
            Explore KLICL products made for schools,
            organizations, businesses and individual
            customers.
          </p>
        </div>
      </section>

      {/* PRODUCTS */}

      <section className="mx-auto max-w-7xl px-6 py-12">
        {loading && (
          <div className="rounded-2xl border border-black/10 bg-white p-10 text-center">
            <p className="font-semibold">
              Loading products...
            </p>

            <p className="mt-2 text-sm text-[#241812]/60">
              Please wait while we load the latest
              KLICL products.
            </p>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800">
            <p className="font-semibold">
              Unable to load products
            </p>

            <p className="mt-2 text-sm">
              {error}
            </p>
          </div>
        )}

        {!loading &&
          !error &&
          products.length === 0 && (
            <div className="rounded-2xl border border-black/10 bg-white p-10 text-center">
              <p className="text-lg font-semibold">
                No products available.
              </p>

              <p className="mt-2 text-sm text-[#241812]/60">
                Please check back soon for new KLICL
                products.
              </p>
            </div>
          )}

        {!loading &&
          !error &&
          products.length > 0 && (
            <>
              <div className="mb-8 flex items-end justify-between">
                <div>
                  <h2 className="text-2xl font-bold">
                    Our Products
                  </h2>

                  <p className="mt-1 text-sm text-[#241812]/60">
                    {products.length} product
                    {products.length === 1
                      ? ""
                      : "s"} available
                  </p>
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <article
                    key={product.id}
                    className="group overflow-hidden rounded-2xl border border-[#8a5a35]/15 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    {/* IMAGE */}

                    <div className="relative aspect-[4/3] overflow-hidden bg-[#f5f1eb]">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm font-medium text-[#8a5a35]">
                          No Image
                        </div>
                      )}

                      <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#241812] shadow-sm backdrop-blur">
                        {categoryLabels[
                          product.category
                        ] || product.category}
                      </div>
                    </div>

                    {/* CONTENT */}

                    <div className="p-5">
                      {product.brand && (
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#8a5a35]">
                          {product.brand}
                        </p>
                      )}

                      <h3 className="mt-1 text-lg font-bold">
                        {product.name}
                      </h3>

                      {product.shortDescription && (
                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#241812]/60">
                          {product.shortDescription}
                        </p>
                      )}

                      <div className="mt-4 flex items-center justify-between">
                        <p className="text-base font-bold text-[#241812]">
                          {formatPrice(product.price)}
                        </p>

                        {product.stockQuantity > 0 ? (
                          <span className="text-xs font-semibold text-green-700">
                            In Stock
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-red-700">
                            Out of Stock
                          </span>
                        )}
                      </div>

                      <Link
  href={`/products/product/${product.id}`}
  className="mt-5 block rounded-xl bg-[#241812] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#8a5a35]"
>
  View Product
</Link>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
      </section>
    </main>
  );
}