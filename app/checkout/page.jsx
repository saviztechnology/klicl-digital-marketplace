"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

/*
  TEMPORARY KLICL PRICES

  Hizi ni bei tulizokubaliana kwa sasa.
  Baadaye tutazitoa hapa na kutumia
  products database.
*/
const productPrices = {
  "KLICL-DEF-001": 100000,
  "KLICL-DEF-002": 100000,

  "KLICL-SAFE-001": 95000,
  "KLICL-SAFE-002": 95000,

  "KLICL-SCH-001": 45000,
  "KLICL-SCH-002": 45000,
};

export default function CheckoutPage() {
  const [cart, setCart] = useState([]);
  const [shops, setShops] = useState([]);

  const [loaded, setLoaded] = useState(false);
  const [shopsLoading, setShopsLoading] = useState(true);
  const [shopsError, setShopsError] = useState("");

  const [fulfillment, setFulfillment] = useState("pickup");
  const [storeId, setStoreId] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    organization: "",
    address: "",
    notes: "",
  });

  /*
    LOAD CART
  */
  useEffect(() => {
    try {
      const savedCart = JSON.parse(
        localStorage.getItem("klicl-cart") || "[]"
      );

      if (!Array.isArray(savedCart)) {
        setCart([]);
        setLoaded(true);
        return;
      }

      /*
        Hakikisha kila item ina price sahihi.
      */
      const updatedCart = savedCart.map((item) => {
        const skuPrice = productPrices[item.sku];

        return {
          ...item,

          price:
            skuPrice !== undefined
              ? skuPrice
              : Number(item.price || 0),

          currency: item.currency || "TZS",

          quantity: Number(item.quantity || 1),
        };
      });

      setCart(updatedCart);

      /*
        Update localStorage pia ili Payment page
        ipate cart yenye prices sahihi.
      */
      localStorage.setItem(
        "klicl-cart",
        JSON.stringify(updatedCart)
      );
    } catch (error) {
      console.error("Cart loading error:", error);
      setCart([]);
    }

    setLoaded(true);
  }, []);

  /*
    LOAD SHOPS FROM POSTGRESQL

    Shops hazitoki tena kwenye hard-coded array.
  */
  useEffect(() => {
    async function loadShops() {
      try {
        setShopsLoading(true);
        setShopsError("");

        const response = await fetch("/api/shops", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load shops");
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.shops)) {
          throw new Error("Invalid shops response");
        }

        setShops(data.shops);

        /*
          Automatically select first active shop.
        */
        if (data.shops.length > 0) {
          setStoreId(String(data.shops[0].id));
        }
      } catch (error) {
        console.error("Shop loading error:", error);
        setShopsError(
          "Unable to load KLICL pickup stores. Please refresh the page."
        );
      } finally {
        setShopsLoading(false);
      }
    }

    loadShops();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  /*
    Calculate subtotal
  */
  const subtotal = cart.reduce((total, item) => {
    return (
      total +
      Number(item.price || 0) *
        Number(item.quantity || 0)
    );
  }, 0);

  /*
    Total number of products
  */
  const totalItems = cart.reduce((total, item) => {
    return total + Number(item.quantity || 0);
  }, 0);

  /*
    Kwa sasa delivery fee = 0.
    Tutakuja kuweka calculation ya delivery baadaye.
  */
  const deliveryFee = 0;

  const total = subtotal + deliveryFee;

  /*
    Find selected PostgreSQL shop
  */
  const selectedStore = shops.find(
    (item) => String(item.id) === String(storeId)
  );

  const formatPrice = (amount) => {
    return new Intl.NumberFormat("en-TZ").format(
      Number(amount || 0)
    );
  };

  function handleSubmit(event) {
    event.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    if (!form.fullName.trim()) {
      alert("Please enter your full name.");
      return;
    }

    if (!form.phone.trim()) {
      alert("Please enter your phone number.");
      return;
    }

    if (
      fulfillment === "pickup" &&
      !selectedStore
    ) {
      alert("Please select a pickup store.");
      return;
    }

    if (
      fulfillment === "delivery" &&
      !form.address.trim()
    ) {
      alert("Please enter your delivery address.");
      return;
    }

    /*
      Create copy of cart with confirmed prices.
    */
    const orderItems = cart.map((item) => {
      const skuPrice = productPrices[item.sku];

      const price =
        skuPrice !== undefined
          ? skuPrice
          : Number(item.price || 0);

      return {
        ...item,
        price,
        currency: item.currency || "TZS",
        quantity: Number(item.quantity || 1),
      };
    });

    /*
      Create pending order.

      IMPORTANT:
      pickupStore.id now comes directly from
      PostgreSQL Shop.id.
    */
    const order = {
      orderId: `KLICL-${Date.now()}`,

      customer: {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        organization: form.organization.trim(),
      },

      items: orderItems,

      fulfillment,

      pickupStore:
        fulfillment === "pickup"
          ? {
              id: selectedStore?.id || "",
              code: selectedStore?.code || "",
              name: selectedStore?.name || "",
              city: selectedStore?.city || "",
              region: selectedStore?.region || "",
            }
          : null,

      deliveryAddress:
        fulfillment === "delivery"
          ? form.address.trim()
          : "",

      notes: form.notes.trim(),

      subtotal,

      deliveryFee,

      total,

      totalItems,

      paymentStatus: "pending",

      orderStatus: "order_placed",

      createdAt: new Date().toISOString(),
    };

    /*
      Save order for Payment page
    */
    localStorage.setItem(
      "klicl-pending-order",
      JSON.stringify(order)
    );

    /*
      Go to payment
    */
    window.location.href = "/payment";
  }

  /*
    Loading checkout
  */
  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#f5f1eb] px-6 py-16 text-[#241812]">
        <div className="mx-auto max-w-7xl text-center">
          Loading checkout...
        </div>
      </main>
    );
  }

  /*
    Empty cart
  */
  if (cart.length === 0) {
    return (
      <main className="min-h-screen bg-[#f5f1eb] px-6 py-16 text-[#241812]">
        <div className="mx-auto max-w-2xl rounded-[1.5rem] bg-white p-10 text-center shadow-sm">

          <div className="text-5xl">
            🛒
          </div>

          <h1 className="mt-5 text-2xl font-bold">
            Your cart is empty
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#6b5548]">
            Add products to your cart before proceeding
            to checkout.
          </p>

          <Link
            href="/"
            className="mt-6 inline-flex rounded-xl bg-[#241812] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#5b3825]"
          >
            Browse Products
          </Link>

        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">

      {/* HEADER */}

      <section className="bg-[#241812] px-6 py-10 text-white">

        <div className="mx-auto max-w-7xl">

          <Link
            href="/cart"
            className="text-sm text-white/60 transition hover:text-white"
          >
            ← Back to Cart
          </Link>

          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.3em] text-[#d8b08a]">
            KLICL Marketplace
          </p>

          <h1 className="mt-3 text-4xl font-bold md:text-5xl">
            Checkout
          </h1>

          <p className="mt-3 max-w-2xl text-sm text-white/60">
            Enter your details and choose how you want
            to receive your order.
          </p>

        </div>

      </section>

      {/* CHECKOUT */}

      <section className="px-6 py-10 md:py-14">

        <div className="mx-auto max-w-7xl">

          <form
            onSubmit={handleSubmit}
            className="grid gap-8 lg:grid-cols-[1.5fr_0.8fr]"
          >

            {/* LEFT SIDE */}

            <div className="space-y-6">

              {/* CUSTOMER INFORMATION */}

              <div className="rounded-[1.5rem] bg-white p-6 shadow-sm md:p-7">

                <h2 className="text-xl font-bold">
                  Customer Information
                </h2>

                <div className="mt-5 grid gap-4 md:grid-cols-2">

                  {/* FULL NAME */}

                  <div>

                    <label className="mb-2 block text-sm font-semibold">
                      Full Name
                    </label>

                    <input
                      required
                      type="text"
                      name="fullName"
                      value={form.fullName}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
                    />

                  </div>

                  {/* PHONE */}

                  <div>

                    <label className="mb-2 block text-sm font-semibold">
                      Phone / WhatsApp
                    </label>

                    <input
                      required
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+255..."
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
                    />

                  </div>

                  {/* EMAIL */}

                  <div>

                    <label className="mb-2 block text-sm font-semibold">
                      Email
                    </label>

                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="yourname@example.com"
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
                    />

                  </div>

                  {/* ORGANIZATION */}

                  <div>

                    <label className="mb-2 block text-sm font-semibold">

                      Organization / Company

                      <span className="ml-1 text-xs font-normal text-[#6b5548]">
                        (Optional)
                      </span>

                    </label>

                    <input
                      type="text"
                      name="organization"
                      value={form.organization}
                      onChange={handleChange}
                      placeholder="School, company, NGO..."
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
                    />

                  </div>

                </div>

              </div>

              {/* RECEIVING METHOD */}

              <div className="rounded-[1.5rem] bg-white p-6 shadow-sm md:p-7">

                <h2 className="text-xl font-bold">
                  How would you like to receive your order?
                </h2>

                <div className="mt-5 grid gap-4 md:grid-cols-2">

                  {/* PICKUP */}

                  <button
                    type="button"
                    onClick={() =>
                      setFulfillment("pickup")
                    }
                    className={`rounded-xl border p-5 text-left transition ${
                      fulfillment === "pickup"
                        ? "border-[#241812] bg-[#f5f1eb]"
                        : "border-[#241812]/10 hover:bg-[#f5f1eb]"
                    }`}
                  >

                    <div className="text-2xl">
                      🏪
                    </div>

                    <h3 className="mt-3 font-bold">
                      Pickup from Store
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-[#6b5548]">
                      Collect your order from a selected
                      KLICL store.
                    </p>

                    {fulfillment === "pickup" && (
                      <div className="mt-3 text-xs font-bold text-[#8a5a35]">
                        ✓ Store pickup selected
                      </div>
                    )}

                  </button>

                  {/* DELIVERY */}

                  <button
                    type="button"
                    onClick={() =>
                      setFulfillment("delivery")
                    }
                    className={`rounded-xl border p-5 text-left transition ${
                      fulfillment === "delivery"
                        ? "border-[#241812] bg-[#f5f1eb]"
                        : "border-[#241812]/10 hover:bg-[#f5f1eb]"
                    }`}
                  >

                    <div className="text-2xl">
                      🚚
                    </div>

                    <h3 className="mt-3 font-bold">
                      Delivery
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-[#6b5548]">
                      Have your order delivered to your
                      location.
                    </p>

                    {fulfillment === "delivery" && (
                      <div className="mt-3 text-xs font-bold text-[#8a5a35]">
                        ✓ Delivery selected
                      </div>
                    )}

                  </button>

                </div>

                {/* PICKUP STORE */}

                {fulfillment === "pickup" && (
                  <div className="mt-5">

                    <label className="mb-2 block text-sm font-semibold">
                      Select Pickup Store
                    </label>

                    {shopsLoading ? (
                      <div className="rounded-xl border border-[#241812]/10 bg-[#f5f1eb] px-4 py-3 text-sm text-[#6b5548]">
                        Loading KLICL pickup stores...
                      </div>
                    ) : shopsError ? (
                      <div className="rounded-xl border border-red-200 bg-red-50 p-4">

                        <p className="text-sm font-semibold text-red-700">
                          {shopsError}
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            window.location.reload()
                          }
                          className="mt-3 rounded-lg bg-[#241812] px-4 py-2 text-xs font-semibold text-white"
                        >
                          Refresh
                        </button>

                      </div>
                    ) : shops.length === 0 ? (
                      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
                        No pickup stores are currently available.
                      </div>
                    ) : (
                      <select
                        value={storeId}
                        onChange={(event) =>
                          setStoreId(event.target.value)
                        }
                        required
                        className="w-full rounded-xl border border-[#241812]/15 bg-white px-4 py-3 text-sm outline-none focus:border-[#8a5a35]"
                      >

                        {shops.map((item) => (
                          <option
                            key={item.id}
                            value={item.id}
                          >
                            {item.name}
                            {item.city
                              ? ` — ${item.city}`
                              : ""}
                          </option>
                        ))}

                      </select>
                    )}

                    {/* STORE NOTICE */}

                    {selectedStore && (
                      <div className="mt-3 rounded-xl bg-[#f5f1eb] p-4">

                        <p className="text-xs font-semibold text-[#8a5a35]">
                          Pickup Location
                        </p>

                        <p className="mt-1 text-sm font-bold text-[#241812]">
                          {selectedStore.name}
                        </p>

                        <p className="mt-1 text-xs font-medium text-[#6b5548]">
                          {selectedStore.city}
                          {selectedStore.region
                            ? `, ${selectedStore.region}`
                            : ""}
                        </p>

                        <p className="mt-2 text-xs leading-5 text-[#6b5548]">
                          Your order will be assigned to this
                          KLICL store for pickup.
                        </p>

                      </div>
                    )}

                  </div>
                )}

                {/* DELIVERY ADDRESS */}

                {fulfillment === "delivery" && (
                  <div className="mt-5">

                    <label className="mb-2 block text-sm font-semibold">
                      Delivery Address
                    </label>

                    <textarea
                      required
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      rows={4}
                      placeholder="Enter your full delivery address..."
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
                    />

                  </div>
                )}

              </div>

              {/* NOTES */}

              <div className="rounded-[1.5rem] bg-white p-6 shadow-sm md:p-7">

                <h2 className="text-xl font-bold">
                  Order Notes
                </h2>

                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Any special instructions?"
                  className="mt-5 w-full rounded-xl border border-[#241812]/15 px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
                />

              </div>

            </div>

            {/* RIGHT SIDE */}

            <aside className="h-fit rounded-[1.5rem] bg-white p-6 shadow-sm md:p-7">

              <h2 className="text-xl font-bold">
                Order Summary
              </h2>

              {/* PRODUCTS */}

              <div className="mt-5 space-y-4">

                {cart.map((item, index) => {

                  const unitPrice =
                    Number(item.price || 0);

                  const quantity =
                    Number(item.quantity || 0);

                  const lineTotal =
                    unitPrice * quantity;

                  return (
                    <div
                      key={`${item.id}-${item.size || ""}-${item.color || ""}-${index}`}
                      className="flex gap-3 border-b border-[#241812]/10 pb-4"
                    >

                      {/* IMAGE */}

                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#e6d8ca]">

                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />

                      </div>

                      {/* PRODUCT INFO */}

                      <div className="min-w-0 flex-1">

                        <p className="text-sm font-bold">
                          {item.name}
                        </p>

                        <p className="mt-1 text-xs text-[#6b5548]">
                          Qty: {quantity}
                        </p>

                        {item.size && (
                          <p className="text-xs text-[#6b5548]">
                            Size: {item.size}
                          </p>
                        )}

                        {item.color && (
                          <p className="text-xs text-[#6b5548]">
                            Color: {item.color}
                          </p>
                        )}

                        <p className="mt-2 text-xs font-semibold text-[#8a5a35]">
                          {unitPrice > 0
                            ? `TZS ${formatPrice(unitPrice)} each`
                            : "Price available soon"}
                        </p>

                      </div>

                      {/* LINE TOTAL */}

                      <div className="shrink-0 text-right">

                        <p className="text-xs text-[#6b5548]">
                          Total
                        </p>

                        <p className="text-sm font-bold text-[#241812]">

                          {unitPrice > 0
                            ? `TZS ${formatPrice(lineTotal)}`
                            : "TBD"}

                        </p>

                      </div>

                    </div>
                  );
                })}

              </div>

              {/* SUMMARY */}

              <div className="mt-5 space-y-3 border-b border-[#241812]/10 pb-5">

                <div className="flex justify-between text-sm">

                  <span className="text-[#6b5548]">
                    Items
                  </span>

                  <span className="font-semibold">
                    {totalItems}
                  </span>

                </div>

                <div className="flex justify-between text-sm">

                  <span className="text-[#6b5548]">
                    Subtotal
                  </span>

                  <span className="font-semibold">
                    {subtotal > 0
                      ? `TZS ${formatPrice(subtotal)}`
                      : "Price available soon"}
                  </span>

                </div>

                <div className="flex justify-between text-sm">

                  <span className="text-[#6b5548]">
                    Receiving
                  </span>

                  <span className="font-semibold">
                    {fulfillment === "pickup"
                      ? "Pickup"
                      : "Delivery"}
                  </span>

                </div>

                {/* PICKUP STORE */}

                {fulfillment === "pickup" &&
                  selectedStore && (
                    <div className="flex justify-between gap-4 text-sm">

                      <span className="text-[#6b5548]">
                        Pickup Point
                      </span>

                      <span className="text-right text-xs font-semibold">
                        {selectedStore.name}
                      </span>

                    </div>
                  )}

                {/* DELIVERY */}

                {fulfillment === "delivery" && (
                  <div className="rounded-xl bg-[#f5f1eb] p-3">

                    <p className="text-xs font-semibold text-[#8a5a35]">
                      Delivery Address
                    </p>

                    <p className="mt-1 text-xs text-[#6b5548]">
                      {form.address ||
                        "Address will be entered above"}
                    </p>

                  </div>
                )}

              </div>

              {/* TOTAL */}

              <div className="mt-5 flex justify-between gap-4">

                <span className="font-bold">
                  Total
                </span>

                <span className="text-xl font-bold text-[#8a5a35]">

                  {total > 0
                    ? `TZS ${formatPrice(total)}`
                    : "TBD"}

                </span>

              </div>

              {/* PAYMENT BUTTON */}

              <button
                type="submit"
                disabled={
                  fulfillment === "pickup" &&
                  (shopsLoading || !selectedStore)
                }
                className="mt-6 w-full rounded-xl bg-[#8a5a35] px-5 py-3.5 font-bold text-white transition hover:bg-[#6f472a] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Continue to Payment →
              </button>

              <p className="mt-4 text-center text-xs leading-5 text-[#6b5548]">
                Your pickup store, product prices and
                order details will be included with your
                order.
              </p>

            </aside>

          </form>

        </div>

      </section>

    </main>
  );
}