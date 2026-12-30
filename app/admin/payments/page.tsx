
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Order = {
  id: number;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  total: number;
  paymentMethod: string | null;
  paymentNumber: string | null;
  paymentStatus: string;
  status: string;
  createdAt: string;
};

const money = (amount: number) =>
  new Intl.NumberFormat("en-TZ", {
    style: "currency",
    currency: "TZS",
    maximumFractionDigits: 0,
  }).format(amount);

export default function PaymentsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    async function loadPayments() {
      try {
        const response = await fetch("/api/orders", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Imeshindikana kupakia malipo."
          );
        }

        setOrders(data.orders || []);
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

    loadPayments();
  }, []);

  const payments = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch = [
        order.orderNumber,
        order.customerName,
        order.customerPhone,
        order.paymentMethod || "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        filter === "ALL" ||
        order.paymentStatus === filter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, filter]);

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "PAID"
  );

  const pendingOrders = orders.filter(
    (order) => order.paymentStatus === "PENDING"
  );

  const totalPaid = paidOrders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0
  );

  return (
    <main className="min-h-screen bg-[#f5f1eb] p-4 text-[#241812] sm:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin"
              className="text-sm text-[#8a5a35] hover:underline"
            >
              ← Rudi Admin Dashboard
            </Link>

            <h1 className="mt-3 text-3xl font-bold">
              Payments Management
            </h1>

            <p className="mt-1 text-sm text-gray-600">
              Angalia na fuatilia hali ya malipo ya oda.
            </p>
          </div>

          <button
            onClick={() => window.location.reload()}
            className="rounded-lg bg-[#241812] px-4 py-2 text-white hover:opacity-90"
          >
            Refresh
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            title="Total Orders"
            value={String(orders.length)}
          />

          <SummaryCard
            title="Paid Orders"
            value={String(paidOrders.length)}
          />

          <SummaryCard
            title="Pending Payments"
            value={String(pendingOrders.length)}
          />

          <SummaryCard
            title="Total Paid"
            value={money(totalPaid)}
          />
        </section>

        <section className="rounded-xl border border-[#e5ddd3] bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold">
            Payment Transactions
          </h2>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Tafuta oda, mteja au simu..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#8a5a35]"
            />

            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value)
              }
              className="rounded-lg border border-gray-300 px-3 py-2"
            >
              <option value="ALL">Hali zote</option>
              <option value="PAID">Paid</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>

          {loading ? (
            <p className="py-8 text-center text-gray-500">
              Inapakia taarifa za malipo...
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-[#f5f1eb]">
                  <tr>
                    <th className="p-3">Order</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Method</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Payment Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {payments.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-gray-100"
                    >
                      <td className="p-3 font-medium">
                        {order.orderNumber}
                      </td>

                      <td className="p-3">
                        <div>{order.customerName}</div>
                        <div className="text-xs text-gray-500">
                          {order.customerPhone}
                        </div>
                      </td>

                      <td className="p-3">
                        {money(Number(order.total || 0))}
                      </td>

                      <td className="p-3">
                        {order.paymentMethod || "Not specified"}
                      </td>

                      <td className="p-3">
                        {new Date(
                          order.createdAt
                        ).toLocaleDateString("en-GB")}
                      </td>

                      <td className="p-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            order.paymentStatus === "PAID"
                              ? "bg-green-100 text-green-800"
                              : order.paymentStatus === "FAILED"
                                ? "bg-red-100 text-red-800"
                                : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="p-3">
  <Link
    href={`/admin/payments/${order.id}`}
    className="inline-block whitespace-nowrap rounded-lg bg-[#8a5a35] px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
  >
    View Details
  </Link>
</td>
                    </tr>
                  ))}

                  {payments.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-8 text-center text-gray-500"
                      >
                        Hakuna taarifa za malipo zinazolingana.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function SummaryCard({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-[#e5ddd3] bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="mt-2 break-words text-2xl font-bold">
        {value}
      </p>
    </div>
  );
}
