
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type Order = {
  id: number;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  total: number;
  subtotal?: number;
  deliveryFee?: number;
  paymentMethod: string | null;
  paymentNumber: string | null;
  paymentStatus: string;
  status: string;
  createdAt: string;
  items?: {
    id?: number;
    quantity?: number;
    price?: number;
    product?: { name?: string };
    productName?: string;
  }[];
};

const money = (amount: number) =>
  new Intl.NumberFormat("en-TZ", {
    style: "currency",
    currency: "TZS",
    maximumFractionDigits: 0,
  }).format(amount);

export default function PaymentDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrder() {
      try {
        const response = await fetch("/api/orders", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Imeshindikana kupakia oda."
          );
        }

        const found = (data.orders || []).find(
          (item: Order) => String(item.id) === String(id)
        );

        if (!found) {
          throw new Error(
            "Oda haijapatikana au huna ruhusa ya kuiona."
          );
        }

        setOrder(found);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Hitilafu imetokea."
        );
      } finally {
        setLoading(false);
      }
    }

    if (id) loadOrder();
  }, [id]);

  return (
    <main className="min-h-screen bg-[#f5f1eb] p-4 text-[#241812] sm:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          href="/admin/payments"
          className="text-sm text-[#8a5a35] hover:underline"
        >
          ← Rudi kwenye Payments
        </Link>

        <div>
          <h1 className="mt-3 text-3xl font-bold">
            Payment Details
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Maelezo ya oda na taarifa za malipo.
          </p>
        </div>

        {loading && (
          <div className="rounded-xl bg-white p-6 text-gray-500 shadow-sm">
            Inapakia maelezo ya oda...
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {order && (
          <>
            <section className="rounded-xl border border-[#e5ddd3] bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-gray-500">
                    Order Number
                  </p>
                  <h2 className="mt-1 text-xl font-bold">
                    {order.orderNumber}
                  </h2>
                  <p className="mt-2 text-sm text-gray-500">
                    Tarehe:{" "}
                    {new Date(order.createdAt).toLocaleString(
                      "en-GB"
                    )}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-sm font-semibold ${
                    order.paymentStatus === "PAID"
                      ? "bg-green-100 text-green-800"
                      : order.paymentStatus === "FAILED"
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {order.paymentStatus}
                </span>
              </div>

              <div className="mt-6 grid gap-5 border-t pt-5 sm:grid-cols-2">
                <Detail
                  label="Customer Name"
                  value={order.customerName}
                />
                <Detail
                  label="Phone Number"
                  value={order.customerPhone}
                />
                <Detail
                  label="Email"
                  value={order.customerEmail || "Not provided"}
                />
                <Detail
                  label="Order Status"
                  value={order.status}
                />
                <Detail
                  label="Payment Method"
                  value={order.paymentMethod || "Not specified"}
                />
                <Detail
                  label="Payment Number"
                  value={order.paymentNumber || "Not provided"}
                />
              </div>
            </section>

            <section className="rounded-xl border border-[#e5ddd3] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold">
                Payment Summary
              </h2>

              <div className="mt-4 space-y-3">
                <AmountRow
                  label="Subtotal"
                  value={money(
                    Number(order.subtotal ?? order.total)
                  )}
                />
                <AmountRow
                  label="Delivery Fee"
                  value={money(Number(order.deliveryFee || 0))}
                />
                <div className="border-t pt-3">
                  <AmountRow
                    label="Total Amount"
                    value={money(Number(order.total || 0))}
                    bold
                  />
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-[#e5ddd3] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold">
                Order Items
              </h2>

              {!order.items?.length ? (
                <p className="mt-3 text-sm text-gray-500">
                  Hakuna taarifa za bidhaa zilizorudishwa na API.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {order.items.map((item, index) => (
                    <div
                      key={item.id ?? index}
                      className="flex flex-wrap justify-between gap-3 border-b pb-3 last:border-0"
                    >
                      <div>
                        <p className="font-medium">
                          {item.product?.name ||
                            item.productName ||
                            `Item ${index + 1}`}
                        </p>
                        <p className="text-sm text-gray-500">
                          Quantity: {item.quantity ?? "—"}
                        </p>
                      </div>
                      {item.price != null && (
                        <p className="font-medium">
                          {money(
                            Number(item.price) *
                              Number(item.quantity || 1)
                          )}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-1 break-words font-medium">{value}</p>
    </div>
  );
}

function AmountRow({
  label,
  value,
  bold = false,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div
      className={`flex justify-between gap-4 ${
        bold ? "text-lg font-bold" : "text-sm"
      }`}
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
