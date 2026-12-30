"use client";

import { useState } from "react";
import Link from "next/link";

export default function ProductDetailsClient({ product }) {
  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.[0] || ""
  );

  const [selectedColor, setSelectedColor] = useState(
    product.colors?.[0] || ""
  );

  const [quantity, setQuantity] = useState(1);

  const addToCart = () => {
    const savedCart = localStorage.getItem("klicl-cart");

    let cart = [];

    try {
      cart = savedCart ? JSON.parse(savedCart) : [];
    } catch {
      cart = [];
    }

    const existingIndex = cart.findIndex(
      (item) =>
        item.id === product.id &&
        item.size === selectedSize &&
        item.color === selectedColor
    );

    let updatedCart;

    if (existingIndex !== -1) {
      updatedCart = [...cart];

      updatedCart[existingIndex] = {
        ...updatedCart[existingIndex],
        quantity:
          Number(updatedCart[existingIndex].quantity || 0) +
          Number(quantity),
      };
    } else {
      updatedCart = [
        ...cart,
        {
          id: product.id,
          name: product.name,
          sku: product.sku,
          image: product.image,
          price: product.price,
          currency: product.currency,
          quantity: Number(quantity),
          size: selectedSize,
          color: selectedColor,
        },
      ];
    }

    // SAVE CART
    localStorage.setItem(
      "klicl-cart",
      JSON.stringify(updatedCart)
    );

    // UPDATE NAVBAR CART COUNT
    window.dispatchEvent(
      new Event("klicl-cart-updated")
    );

    alert("Product added to cart 🛒");
  };

  const increaseQuantity = () => {
    setQuantity((current) => current + 1);
  };

  const decreaseQuantity = () => {
    setQuantity((current) =>
      current > 1 ? current - 1 : 1
    );
  };

  return (
    <main className="min-h-screen bg-[#f5f1eb] px-6 py-12">
      <div className="mx-auto max-w-7xl">

        {/* BACK */}
        <Link
          href={`/products/${product.categorySlug}`}
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#8a5a35] transition hover:text-[#241812]"
        >
          ← Back to Products
        </Link>

        {/* PRODUCT */}
        <div className="grid gap-10 lg:grid-cols-2">

          {/* IMAGE */}
          <div className="overflow-hidden rounded-3xl bg-white shadow-xl">
            <img
              src={product.image}
              alt={product.name}
              className="h-full min-h-[420px] w-full object-cover"
            />
          </div>

          {/* DETAILS */}
          <div className="rounded-3xl bg-white p-7 shadow-xl md:p-10">

            {/* CATEGORY */}
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
              {product.category}
            </p>

            {/* NAME */}
            <h1 className="mt-3 text-3xl font-bold text-[#241812] md:text-4xl">
              {product.name}
            </h1>

            {/* SKU */}
            <p className="mt-3 text-sm text-[#6b5548]">
              SKU:{" "}
              <span className="font-semibold text-[#241812]">
                {product.sku}
              </span>
            </p>

            {/* DESCRIPTION */}
            <p className="mt-6 leading-7 text-[#6b5548]">
              {product.description}
            </p>

            {/* PRICE */}
            <div className="mt-7 border-y border-[#ead8c8] py-5">
              {Number(product.price) > 0 ? (
                <div className="text-3xl font-bold text-[#241812]">
                  {Number(product.price).toLocaleString()}{" "}
                  {product.currency || "TZS"}
                </div>
              ) : (
                <div className="text-xl font-bold text-[#8a5a35]">
                  Price available soon
                </div>
              )}
            </div>

            {/* SIZE */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="mt-6">
                <p className="mb-3 text-sm font-bold text-[#241812]">
                  Select Size
                </p>

                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                        selectedSize === size
                          ? "border-[#8a5a35] bg-[#8a5a35] text-white"
                          : "border-[#d8b08a] bg-white text-[#241812] hover:bg-[#f5f1eb]"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* COLOR */}
            {product.colors && product.colors.length > 0 && (
              <div className="mt-6">
                <p className="mb-3 text-sm font-bold text-[#241812]">
                  Select Color
                </p>

                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                        selectedColor === color
                          ? "border-[#8a5a35] bg-[#8a5a35] text-white"
                          : "border-[#d8b08a] bg-white text-[#241812] hover:bg-[#f5f1eb]"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* QUANTITY */}
            <div className="mt-6">
              <p className="mb-3 text-sm font-bold text-[#241812]">
                Quantity
              </p>

              <div className="flex w-fit items-center overflow-hidden rounded-xl border border-[#d8b08a]">

                <button
                  type="button"
                  onClick={decreaseQuantity}
                  className="flex h-11 w-11 items-center justify-center bg-[#f5f1eb] text-lg font-bold text-[#241812] transition hover:bg-[#ead8c8]"
                >
                  −
                </button>

                <div className="flex h-11 w-14 items-center justify-center bg-white font-bold text-[#241812]">
                  {quantity}
                </div>

                <button
                  type="button"
                  onClick={increaseQuantity}
                  className="flex h-11 w-11 items-center justify-center bg-[#f5f1eb] text-lg font-bold text-[#241812] transition hover:bg-[#ead8c8]"
                >
                  +
                </button>

              </div>
            </div>

            {/* ADD TO CART */}
            <button
              type="button"
              onClick={addToCart}
              className="mt-8 w-full rounded-2xl bg-[#241812] px-6 py-4 font-bold text-white transition hover:bg-[#8a5a35]"
            >
              🛒 Add to Cart
            </button>

            {/* VIEW CART */}
            <Link
              href="/cart"
              className="mt-3 block w-full rounded-2xl border border-[#241812] px-6 py-4 text-center font-bold text-[#241812] transition hover:bg-[#f5f1eb]"
            >
              View Cart
            </Link>

            {/* NOTE */}
            <p className="mt-5 text-center text-xs leading-5 text-[#8a7568]">
              Product availability, pricing and bulk order requirements
              can be confirmed with KLICL.
            </p>

          </div>
        </div>
      </div>
    </main>
  );
}