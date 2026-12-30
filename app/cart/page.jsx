
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

export default function CartPage() {
  const [cart, setCart] = useState([]);
  const [stockInfo, setStockInfo] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [checkingStock, setCheckingStock] = useState(false);
  const [stockError, setStockError] = useState("");

  const saveCart = useCallback((updatedCart) => {
    setCart(updatedCart);

    localStorage.setItem(
      "klicl-cart",
      JSON.stringify(updatedCart)
    );

    window.dispatchEvent(new Event("klicl-cart-updated"));
  }, []);

  const checkStock = useCallback(async (items) => {
    setCheckingStock(true);
    setStockError("");

    const results = {};

    try {
      const uniqueIds = [
        ...new Set(
          items
            .map((item) => Number(item.id))
            .filter((id) => Number.isInteger(id) && id > 0)
        ),
      ];

      await Promise.all(
        uniqueIds.map(async (id) => {
          const response = await fetch(
            `/api/products/public/${id}`,
            { cache: "no-store" }
          );

          const data = await response.json();

          if (!response.ok || !data.success || !data.product) {
            results[id] = {
              availableStock: 0,
              minimumOrderQuantity: 1,
              error: data.message || "Product could not be verified.",
            };
            return;
          }

          results[id] = {
            availableStock: Number(
              data.product.availableStock ?? 0
            ),
            minimumOrderQuantity: Number(
              data.product.minimumOrderQuantity ?? 1
            ),
            name: data.product.name,
          };
        })
      );

      setStockInfo(results);

      const unavailable = items.some((item) => {
        const info = results[Number(item.id)];

        return (
          !info ||
          info.error ||
          Number(item.quantity) > info.availableStock ||
          Number(item.quantity) < info.minimumOrderQuantity
        );
      });

      if (unavailable) {
        setStockError(
          "Baadhi ya bidhaa kwenye cart hazina stock ya kutosha au hazijaweza kuthibitishwa. Rekebisha quantity kabla ya checkout."
        );
      }

      return { results, valid: !unavailable };
    } catch (error) {
      console.error("Cart stock check failed:", error);

      setStockError(
        "Imeshindikana kuthibitisha stock. Angalia internet/server kisha ujaribu tena."
      );

      return { results: {}, valid: false };
    } finally {
      setCheckingStock(false);
    }
  }, []);

  useEffect(() => {
    try {
      const savedCart = JSON.parse(
        localStorage.getItem("klicl-cart") || "[]"
      );

      const safeCart = Array.isArray(savedCart)
        ? savedCart.map((item) => ({
            ...item,
            quantity: Math.max(
              1,
              Math.floor(Number(item.quantity) || 1)
            ),
          }))
        : [];

      setCart(safeCart);
      setLoaded(true);

      if (safeCart.length > 0) {
        checkStock(safeCart);
      }
    } catch (error) {
      console.error("Failed to load cart:", error);
      setCart([]);
      setLoaded(true);
    }
  }, [checkStock]);

  function updateQuantity(index, newQuantity) {
    const quantity = Math.floor(Number(newQuantity));

    if (!Number.isFinite(quantity) || quantity < 1) return;

    const item = cart[index];
    if (!item) return;

    const info = stockInfo[Number(item.id)];

    if (info?.error) {
      setStockError(
        "Bidhaa hii haijaweza kuthibitishwa. Bonyeza Refresh Stock kabla ya kuendelea."
      );
      return;
    }

    if (
      info &&
      quantity > info.availableStock
    ) {
      setStockError(
        `${item.name}: stock inayopatikana ni ${info.availableStock} tu.`
      );
      return;
    }

    const updatedCart = cart.map((cartItem, i) =>
      i === index
        ? { ...cartItem, quantity }
        : cartItem
    );

    saveCart(updatedCart);
    setStockError("");
  }

  function removeItem(index) {
    const updatedCart = cart.filter((_, i) => i !== index);

    saveCart(updatedCart);
    setStockError("");

    const remainingIds = new Set(
      updatedCart.map((item) => Number(item.id))
    );

    setStockInfo((previous) =>
      Object.fromEntries(
        Object.entries(previous).filter(([id]) =>
          remainingIds.has(Number(id))
        )
      )
    );
  }

  const subtotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
        Number(item.quantity || 0),
    0
  );

  const totalItems = cart.reduce(
    (total, item) =>
      total + Number(item.quantity || 0),
    0
  );

  const hasStockIssue = cart.some((item) => {
    const info = stockInfo[Number(item.id)];

    return (
      !info ||
      Boolean(info.error) ||
      Number(item.quantity) > info.availableStock ||
      Number(item.quantity) < info.minimumOrderQuantity
    );
  });

  async function handleCheckout(event) {
    event.preventDefault();

    if (cart.length === 0) return;

    const result = await checkStock(cart);

    if (!result.valid) return;

    window.location.href = "/checkout";
  }

  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#f5f1eb] px-6 py-16 text-[#241812]">
        <div className="mx-auto max-w-7xl text-center">
          Loading cart...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      <section className="bg-[#241812] px-6 py-12 text-white">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/#marketplace"
            className="text-sm text-white/60 transition hover:text-white"
          >
            ← Continue Shopping
          </Link>

          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.3em] text-[#d8b08a]">
            KLICL Marketplace
          </p>

          <h1 className="mt-3 text-4xl font-bold md:text-5xl">
            Your Cart
          </h1>

          <p className="mt-3 text-sm text-white/60">
            Review your selected products before checkout.
          </p>
        </div>
      </section>

      <section className="px-6 py-10 md:py-14">
        <div className="mx-auto max-w-7xl">
          {cart.length === 0 ? (
            <div className="rounded-[1.5rem] bg-white p-10 text-center shadow-sm">
              <div className="text-5xl">🛒</div>

              <h2 className="mt-5 text-2xl font-bold">
                Your cart is empty
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#6b5548]">
                You have not added any products to your cart yet.
                Browse our marketplace and select the products you
                need.
              </p>

              <Link
                href="/#marketplace"
                className="mt-6 inline-flex rounded-xl bg-[#241812] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#5b3825]"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-[1.6fr_0.8fr]">
              <div className="space-y-4">
                {cart.map((item, index) => {
                  const info = stockInfo[Number(item.id)];
                  const availableStock = info?.availableStock;
                  const stockProblem =
                    !info ||
                    Boolean(info.error) ||
                    Number(item.quantity) > availableStock ||
                    Number(item.quantity) <
                      (info?.minimumOrderQuantity || 1);

                  return (
                    <article
                      key={`${item.id}-${item.size}-${item.color}-${index}`}
                      className="rounded-[1.5rem] bg-white p-4 shadow-sm md:p-5"
                    >
                      <div className="flex flex-col gap-5 sm:flex-row">
                        <div className="h-40 w-full overflow-hidden rounded-xl bg-[#e6d8ca] sm:h-32 sm:w-32">
                          <img
                            src={item.image || "/images/placeholder.png"}
                            alt={item.name || "KLICL product"}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a5a35]">
                                {item.sku}
                              </p>

                              <h2 className="mt-1 text-xl font-bold">
                                {item.name}
                              </h2>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(index)}
                              className="text-sm text-red-600 transition hover:text-red-800"
                            >
                              Remove
                            </button>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-2 text-xs">
                            {item.size && (
                              <span className="rounded-full bg-[#f5f1eb] px-3 py-1">
                                Size: {item.size}
                              </span>
                            )}

                            {item.color && (
                              <span className="rounded-full bg-[#f5f1eb] px-3 py-1">
                                Color: {item.color}
                              </span>
                            )}
                          </div>

                          <div className="mt-4 text-sm">
                            {checkingStock && !info ? (
                              <p className="text-[#6b5548]">
                                Checking stock...
                              </p>
                            ) : info?.error ? (
                              <p className="font-semibold text-red-700">
                                Stock haijaweza kuthibitishwa.
                              </p>
                            ) : info ? (
                              <p className={
                                stockProblem
                                  ? "font-semibold text-red-700"
                                  : "font-semibold text-green-700"
                              }>
                                {stockProblem
                                  ? `Stock inayopatikana: ${availableStock}. Rekebisha quantity.`
                                  : `In stock: ${availableStock} available`}
                              </p>
                            ) : (
                              <p className="text-[#6b5548]">
                                Stock haijathibitishwa bado.
                              </p>
                            )}
                          </div>

                          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              {Number(item.price) > 0 ? (
                                <p className="font-bold text-[#8a5a35]">
                                  {item.currency || "TZS"}{" "}
                                  {Number(item.price).toLocaleString()}
                                </p>
                              ) : (
                                <p className="text-sm font-semibold text-[#8a5a35]">
                                  Price available soon
                                </p>
                              )}
                            </div>

                            <div className="flex items-center overflow-hidden rounded-lg border border-[#241812]/15">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    index,
                                    Number(item.quantity) - 1
                                  )
                                }
                                disabled={Number(item.quantity) <= 1}
                                className="px-4 py-2 transition hover:bg-[#f5f1eb] disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label={`Decrease ${item.name} quantity`}
                              >
                                −
                              </button>

                              <span className="min-w-[45px] px-3 text-center text-sm font-semibold">
                                {item.quantity}
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    index,
                                    Number(item.quantity) + 1
                                  )
                                }
                                disabled={
                                  !info ||
                                  Boolean(info.error) ||
                                  Number(item.quantity) >=
                                    info.availableStock
                                }
                                className="px-4 py-2 transition hover:bg-[#f5f1eb] disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label={`Increase ${item.name} quantity`}
                              >
                                +
                              </button>
                            </div>
                          </div>

                          {info &&
                            !info.error &&
                            Number(item.quantity) >
                              info.availableStock && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    index,
                                    info.availableStock
                                  )
                                }
                                className="mt-3 text-sm font-semibold text-[#8a5a35] underline"
                              >
                                Set quantity to available stock
                              </button>
                            )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <aside className="h-fit rounded-[1.5rem] bg-white p-6 shadow-sm">
                <h2 className="text-xl font-bold">
                  Order Summary
                </h2>

                <div className="mt-6 space-y-4 border-b border-[#241812]/10 pb-5">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#6b5548]">Items</span>
                    <span className="font-semibold">
                      {totalItems}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-[#6b5548]">Subtotal</span>
                    <span className="font-semibold">
                      {subtotal > 0
                        ? `TZS ${subtotal.toLocaleString()}`
                        : "Price available soon"}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between pt-5">
                  <span className="font-bold">Total</span>

                  <span className="text-xl font-bold text-[#8a5a35]">
                    {subtotal > 0
                      ? `TZS ${subtotal.toLocaleString()}`
                      : "TBD"}
                  </span>
                </div>

                {stockError && (
                  <div
                    role="alert"
                    className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-800"
                  >
                    {stockError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={
                    checkingStock ||
                    hasStockIssue ||
                    cart.length === 0
                  }
                  className="mt-6 block w-full rounded-xl bg-[#241812] px-6 py-4 text-center text-sm font-semibold text-white transition hover:bg-[#5b3825] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {checkingStock
                    ? "Checking Stock..."
                    : hasStockIssue
                      ? "Fix Stock Issues to Continue"
                      : "Proceed to Checkout →"}
                </button>

                <button
                  type="button"
                  onClick={() => checkStock(cart)}
                  disabled={checkingStock}
                  className="mt-3 block w-full rounded-xl border border-[#241812]/15 px-6 py-3 text-center text-sm font-semibold transition hover:bg-[#f5f1eb] disabled:opacity-50"
                >
                  {checkingStock ? "Refreshing..." : "Refresh Stock"}
                </button>

                <Link
                  href="/#marketplace"
                  className="mt-3 block w-full rounded-xl border border-[#241812]/15 px-6 py-3 text-center text-sm font-semibold transition hover:bg-[#f5f1eb]"
                >
                  Continue Shopping
                </Link>

                <p className="mt-5 text-center text-xs leading-5 text-[#6b5548]">
                  Stock is checked again before checkout. Final
                  availability is confirmed when your order is placed.
                </p>
              </aside>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
