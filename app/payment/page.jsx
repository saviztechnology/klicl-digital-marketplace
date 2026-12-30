"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function PaymentPage() {
  const [order, setOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("mobile-money");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedOrder = localStorage.getItem("klicl-pending-order");

      if (!savedOrder) {
        setOrder(null);
        setLoaded(true);
        return;
      }

      const parsedOrder = JSON.parse(savedOrder);

      if (
        !parsedOrder ||
        !Array.isArray(parsedOrder.items) ||
        parsedOrder.items.length === 0
      ) {
        setOrder(null);
        setLoaded(true);
        return;
      }

      setOrder(parsedOrder);
    } catch (error) {
      console.error("Failed to load order:", error);
      setOrder(null);
    }

    setLoaded(true);
  }, []);

  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#f5f1eb] flex items-center justify-center">
        <p className="text-[#241812]">Loading payment...</p>
      </main>
    );
  }

  if (!order || !order.items?.length) {
    return (
      <main className="min-h-screen bg-[#f5f1eb] px-6 py-20">
        <div className="mx-auto max-w-2xl rounded-3xl bg-white p-10 text-center shadow-xl">
          <div className="mb-6 text-6xl">🛒</div>

          <h1 className="text-3xl font-bold text-[#241812]">
            Order Not Found
          </h1>

          <p className="mt-3 text-gray-600">
            Your checkout order could not be found. Please return to your cart
            and try again.
          </p>

          <Link
            href="/cart"
            className="mt-8 inline-block rounded-xl bg-[#8a5a35] px-6 py-3 font-semibold text-white"
          >
            Return to Cart
          </Link>
        </div>
      </main>
    );
  }

  const items = order.items;

  const subtotal = items.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const deliveryFee = Number(order.deliveryFee || 0);

  const total = subtotal + deliveryFee;

  const totalItems = items.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  const formatPrice = (amount) => {
    return new Intl.NumberFormat("en-TZ").format(amount);
  };

  const handlePayment = async () => {
  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customer: order.customer,
        items: order.items,
        fulfillment: order.fulfillment,
        pickupStore: order.pickupStore || null,
        deliveryAddress: order.deliveryAddress || "",
        notes: order.notes || "",
        subtotal,
        deliveryFee,
        total,
        totalItems,

        paymentMethod:
          paymentMethod === "mobile-money"
            ? "Mobile Money"
            : "Debit / Credit Card",

        paymentType: paymentMethod,

        simulatePayment: true,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      console.error("Order creation failed:", data);

      alert(
        data.message ||
          "Failed to create order. Please try again."
      );

      return;
    }

    console.log("ORDER CREATED:", data);

    const savedOrder = {
      ...order,

      databaseOrderId: data.order.id,
      orderNumber: data.order.orderNumber,
      receiptId: data.order.receiptId,

      paymentStatus: "paid",
      paymentMethod:
        paymentMethod === "mobile-money"
          ? "Mobile Money"
          : "Debit / Credit Card",
      paymentType: paymentMethod,

      paidAt: new Date().toISOString(),
      orderStatus: "payment_confirmed",
    };

    localStorage.setItem(
      "klicl-pending-order",
      JSON.stringify(savedOrder)
    );

    window.location.href = "/receipt";
  } catch (error) {
    console.error("PAYMENT ERROR:", error);

    alert(
      "Something went wrong while processing your payment."
    );
  }
};

  return (
    <main className="min-h-screen bg-[#f5f1eb] px-6 py-12">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}
        <div className="mb-10">
          <Link
            href="/checkout"
            className="text-sm font-semibold text-[#8a5a35] hover:underline"
          >
            ← Back to Checkout
          </Link>

          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.3em] text-[#8a5a35]">
            KLICL Marketplace
          </p>

          <h1 className="mt-3 text-4xl font-bold text-[#241812]">
            Payment
          </h1>

          <p className="mt-2 text-gray-600">
            Choose your preferred payment method and complete your order.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">

          {/* PAYMENT */}
          <section className="rounded-3xl bg-white p-6 shadow-sm md:p-8">

            <h2 className="text-2xl font-bold text-[#241812]">
              Choose Payment Method
            </h2>

            <div className="mt-6 space-y-4">

              {/* MOBILE MONEY */}
              <button
                type="button"
                onClick={() => setPaymentMethod("mobile-money")}
                className={`w-full rounded-2xl border p-5 text-left ${
                  paymentMethod === "mobile-money"
                    ? "border-[#8a5a35] bg-[#8a5a35]/5"
                    : "border-gray-200"
                }`}
              >
                <div className="flex items-center gap-4">

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#241812] text-xl">
                    📱
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold text-[#241812]">
                      Mobile Money
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Pay using your mobile money account
                    </p>
                  </div>

                  <div
                    className={`h-5 w-5 rounded-full border-2 ${
                      paymentMethod === "mobile-money"
                        ? "border-[#8a5a35] bg-[#8a5a35]"
                        : "border-gray-300"
                    }`}
                  />
                </div>
              </button>

              {/* CARD */}
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`w-full rounded-2xl border p-5 text-left ${
                  paymentMethod === "card"
                    ? "border-[#8a5a35] bg-[#8a5a35]/5"
                    : "border-gray-200"
                }`}
              >
                <div className="flex items-center gap-4">

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#241812] text-xl">
                    💳
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold text-[#241812]">
                      Debit / Credit Card
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Pay using your bank card
                    </p>
                  </div>

                  <div
                    className={`h-5 w-5 rounded-full border-2 ${
                      paymentMethod === "card"
                        ? "border-[#8a5a35] bg-[#8a5a35]"
                        : "border-gray-300"
                    }`}
                  />
                </div>
              </button>

            </div>

            {/* INFORMATION */}
            <div className="mt-6 rounded-2xl bg-[#f5f1eb] p-5">
              <h3 className="font-bold text-[#241812]">
                {paymentMethod === "mobile-money"
                  ? "Mobile Money Payment"
                  : "Card Payment"}
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                {paymentMethod === "mobile-money"
                  ? "You will be able to select your mobile money network when payment processing is connected."
                  : "You will be redirected to a secure card payment process when the payment gateway is connected."}
              </p>
            </div>

            {/* SECURITY */}
            <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-4">
              <p className="font-semibold text-green-800">
                🔒 Secure Payment
              </p>

              <p className="mt-1 text-sm text-green-700">
                Your payment information will be processed securely.
              </p>
            </div>

          </section>

          {/* ORDER SUMMARY */}
          <aside className="h-fit rounded-3xl bg-[#241812] p-6 text-white shadow-xl md:p-8">

            <h2 className="text-2xl font-bold">
              Order Summary
            </h2>

            {/* ORDER */}
            <div className="mt-4 rounded-xl bg-white/5 p-3">
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">
                Order Number
              </p>

              <p className="mt-1 text-xs font-semibold text-white/80">
                {order.orderNumber || order.orderId || "Pending"}
              </p>
            </div>

            {/* ITEMS */}
            <div className="mt-6 space-y-4">
              {items.map((item) => {
                const price = Number(item.price || 0);
                const quantity = Number(item.quantity || 0);
                const lineTotal = price * quantity;

                return (
                  <div
                    key={`${item.id}-${item.size || ""}-${item.color || ""}`}
                    className="border-b border-white/10 pb-4"
                  >
                    <div className="flex justify-between gap-4">

                      <div>
                        <p className="font-semibold">
                          {item.name}
                        </p>

                        <p className="mt-1 text-sm text-white/50">
                          Qty: {quantity}
                        </p>

                        {item.size && (
                          <p className="text-xs text-white/50">
                            Size: {item.size}
                          </p>
                        )}

                        {item.color && (
                          <p className="text-xs text-white/50">
                            Color: {item.color}
                          </p>
                        )}
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-bold">
                          TZS {formatPrice(lineTotal)}
                        </p>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>

            {/* FULFILLMENT */}
            <div className="mt-5 rounded-xl bg-white/5 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d8b08a]">
                Fulfillment
              </p>

              <p className="mt-1 font-semibold">
                {order.fulfillment === "pickup"
                  ? "🏪 Pickup"
                  : "🚚 Delivery"}
              </p>

              {order.fulfillment === "pickup" && (
                <p className="mt-2 text-sm text-white/60">
                  📍 {order.pickupStore?.name || "-"}
                </p>
              )}

              {order.fulfillment === "delivery" && (
                <p className="mt-2 text-sm text-white/60">
                  {order.deliveryAddress || "-"}
                </p>
              )}
            </div>

            {/* TOTALS */}
            <div className="mt-6 space-y-3 border-t border-white/10 pt-5">

              <div className="flex justify-between text-white/70">
                <span>Items</span>
                <span>{totalItems}</span>
              </div>

              <div className="flex justify-between text-white/70">
                <span>Subtotal</span>
                <span>
                  TZS {formatPrice(subtotal)}
                </span>
              </div>

              <div className="flex justify-between text-white/70">
                <span>Delivery</span>
                <span>
                  {deliveryFee > 0
                    ? `TZS ${formatPrice(deliveryFee)}`
                    : "Free / Pickup"}
                </span>
              </div>

            </div>

            {/* TOTAL */}
            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-5">
              <span className="text-lg font-semibold">
                Total
              </span>

              <span className="text-2xl font-bold">
                TZS {formatPrice(total)}
              </span>
            </div>

            {/* BUTTON */}
            <button
              type="button"
              onClick={handlePayment}
              className="mt-7 w-full rounded-xl bg-[#8a5a35] px-5 py-4 font-bold text-white hover:bg-[#a06b42]"
            >
              Pay TZS {formatPrice(total)} →
            </button>

          </aside>

        </div>
      </div>
    </main>
  );
}