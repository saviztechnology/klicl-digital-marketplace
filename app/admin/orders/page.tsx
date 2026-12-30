
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type OrderItem = {
  id: number;
  productName: string;
  sku: string | null;
  quantity: number;
  unitPrice: string | number;
  lineTotal: string | number;
  size: string | null;
  color: string | null;
  handedOverQuantity: number;
  pendingQuantity: number;
  damagedQuantity: number;
  handoverStatus: string;
};

type Order = {
  id: number;
  orderNumber: string;
  receiptId: string;
  customerName: string;
  customerPhone: string | null;
  customerEmail: string | null;
  fulfillmentType: "PICKUP" | "DELIVERY";
  deliveryAddress: string | null;
  subtotal: string | number;
  deliveryFee: string | number;
  total: string | number;
  paymentMethod: string | null;
  paymentStatus: string;
  status: string;
  totalOrderedQuantity: number;
  totalHandedOverQuantity: number;
  totalPendingQuantity: number;
  totalDamagedQuantity: number;
  createdAt: string;
  shop: {
    id: number;
    name: string;
    code: string;
    city: string | null;
  } | null;
  items: OrderItem[];
};

const money = (value: string | number) =>
  Number(value).toLocaleString("en-TZ", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function StatusBadge({ value }: { value: string }) {
  const colors: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-800",
    CONFIRMED: "bg-blue-100 text-blue-800",
    READY_FOR_PICKUP: "bg-indigo-100 text-indigo-800",
    OUT_FOR_DELIVERY: "bg-purple-100 text-purple-800",
    PARTIALLY_FULFILLED: "bg-orange-100 text-orange-800",
    COMPLETED: "bg-green-100 text-green-800",
    PAID: "bg-green-100 text-green-800",
    FAILED: "bg-red-100 text-red-800",
    REFUNDED: "bg-gray-200 text-gray-800",
    CANCELLED: "bg-red-100 text-red-800",
  };

  const label = value.replaceAll("_", " ");

  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
        colors[value] ?? "bg-gray-100 text-gray-700"
      }`}
    >
      {label}
    </span>
  );
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/orders", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Imeshindikana kupata oda.");
      }

      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Hitilafu imetokea wakati wa kupata oda."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        !query ||
        [
          order.orderNumber,
          order.receiptId,
          order.customerName,
          order.customerPhone ?? "",
          order.customerEmail ?? "",
          order.shop?.name ?? "",
        ].some((value) => value.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "ALL" || order.status === statusFilter;

      const matchesPayment =
        paymentFilter === "ALL" || order.paymentStatus === paymentFilter;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const totalValue = filteredOrders.reduce(
    (sum, order) => sum + Number(order.total),
    0
  );

  const paidCount = filteredOrders.filter(
    (order) => order.paymentStatus === "PAID"
  ).length;

  return (
    <main className="min-h-screen bg-[#f5f1eb] p-4 text-[#241812] sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[#8a5a35]">
              KLICL Digital Marketplace
            </p>
            <h1 className="mt-2 text-3xl font-bold">Orders Management</h1>
            <p className="mt-2 text-sm text-gray-600">
              Angalia oda, taarifa za wateja, malipo na bidhaa zilizoagizwa.
            </p>
          </div>

          <div className="flex gap-3">
            <a
              href="/admin"
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-gray-50"
            >
              ← Dashboard
            </a>
            <button
              onClick={() => void loadOrders()}
              disabled={loading}
              className="rounded-lg bg-[#241812] px-4 py-2 text-sm font-semibold text-white hover:bg-[#493326] disabled:opacity-50"
            >
              {loading ? "Inapakia..." : "Refresh"}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p className="font-semibold">Imeshindikana kupakia oda</p>
            <p className="mt-1">{error}</p>
            <button
              onClick={() => void loadOrders()}
              className="mt-3 font-semibold underline"
            >
              Jaribu tena
            </button>
          </div>
        )}

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#e5d9cb] bg-white p-5">
            <p className="text-sm text-gray-500">Oda zinazoonekana</p>
            <p className="mt-2 text-2xl font-bold">
              {filteredOrders.length}
            </p>
          </div>

          <div className="rounded-xl border border-[#e5d9cb] bg-white p-5">
            <p className="text-sm text-gray-500">Oda zote zilizopatikana</p>
            <p className="mt-2 text-2xl font-bold">{orders.length}</p>
          </div>

          <div className="rounded-xl border border-[#e5d9cb] bg-white p-5">
            <p className="text-sm text-gray-500">Oda zilizolipiwa</p>
            <p className="mt-2 text-2xl font-bold">{paidCount}</p>
          </div>

          <div className="rounded-xl border border-[#e5d9cb] bg-white p-5">
            <p className="text-sm text-gray-500">Jumla ya thamani inayoonekana</p>
            <p className="mt-2 text-xl font-bold">
              TZS {money(totalValue)}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Inajumuisha oda zote zinazoonekana, si mapato yaliyothibitishwa.
            </p>
          </div>
        </div>

        <section className="rounded-xl border border-[#e5d9cb] bg-white p-4 sm:p-6">
          <div className="mb-5 grid gap-3 md:grid-cols-3">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Tafuta order number, mteja, simu au duka..."
              className="rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#8a5a35] md:col-span-1"
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-3 text-sm"
            >
              <option value="ALL">Status zote za oda</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="READY_FOR_PICKUP">Ready for pickup</option>
              <option value="OUT_FOR_DELIVERY">Out for delivery</option>
              <option value="PARTIALLY_FULFILLED">Partially fulfilled</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>

            <select
              value={paymentFilter}
              onChange={(event) => setPaymentFilter(event.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-3 text-sm"
            >
              <option value="ALL">Status zote za malipo</option>
              <option value="PENDING">Payment pending</option>
              <option value="PAID">Paid</option>
              <option value="FAILED">Failed</option>
              <option value="REFUNDED">Refunded</option>
            </select>
          </div>

          {loading ? (
            <div className="py-16 text-center text-gray-500">
              Inapakia oda...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-lg font-semibold">Hakuna oda zilizopatikana</p>
              <p className="mt-2 text-sm text-gray-500">
                Jaribu kubadilisha utafutaji au filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead>
                  <tr className="border-b bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Mteja</th>
                    <th className="px-4 py-3">Pickup / Delivery</th>
                    <th className="px-4 py-3">Bidhaa</th>
                    <th className="px-4 py-3">Jumla</th>
                    <th className="px-4 py-3">Malipo</th>
                    <th className="px-4 py-3">Order status</th>
                    <th className="px-4 py-3">Taarifa</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b last:border-0 hover:bg-[#faf8f5]"
                    >
                      <td className="px-4 py-4 align-top">
                        <p className="font-bold">{order.orderNumber}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {new Date(order.createdAt).toLocaleString()}
                        </p>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <p className="font-semibold">{order.customerName}</p>
                        <p className="mt-1 text-gray-600">
                          {order.customerPhone || "Simu haijawekwa"}
                        </p>
                        {order.customerEmail && (
                          <p className="mt-1 text-xs text-gray-500">
                            {order.customerEmail}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4 align-top">
                        <p className="font-semibold">
                          {order.fulfillmentType}
                        </p>
                        {order.fulfillmentType === "PICKUP" ? (
                          <p className="mt-1 text-gray-600">
                            {order.shop?.name || "Duka halijaainishwa"}
                          </p>
                        ) : (
                          <p className="mt-1 max-w-48 text-gray-600">
                            {order.deliveryAddress || "Anwani haijawekwa"}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4 align-top">
                        <p>{order.items.length} aina ya bidhaa</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {order.totalOrderedQuantity} jumla ya vipande
                        </p>
                      </td>

                      <td className="px-4 py-4 align-top font-semibold">
                        TZS {money(order.total)}
                      </td>

                      <td className="px-4 py-4 align-top">
                        <StatusBadge value={order.paymentStatus} />
                      </td>

                      <td className="px-4 py-4 align-top">
                        <StatusBadge value={order.status} />
                      </td>

                      <td className="px-4 py-4 align-top">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="rounded-lg border border-[#8a5a35] px-3 py-2 text-xs font-semibold text-[#8a5a35] hover:bg-[#f5f1eb]"
                        >
                          View details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selectedOrder && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
            onClick={() => setSelectedOrder(null)}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="order-details-title"
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-5 shadow-xl sm:p-7"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-[#8a5a35]">Order details</p>
                  <h2
                    id="order-details-title"
                    className="mt-1 text-xl font-bold"
                  >
                    {selectedOrder.orderNumber}
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Receipt: {selectedOrder.receiptId}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-lg border px-3 py-2 text-sm"
                >
                  Funga ✕
                </button>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-gray-50 p-4">
                  <p className="text-xs text-gray-500">Mteja</p>
                  <p className="mt-1 font-semibold">
                    {selectedOrder.customerName}
                  </p>
                  <p className="mt-1 text-sm">
                    {selectedOrder.customerPhone || "Simu haijawekwa"}
                  </p>
                  <p className="mt-1 text-sm">
                    {selectedOrder.customerEmail || "Email haijawekwa"}
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-4">
                  <p className="text-xs text-gray-500">Malipo na usafirishaji</p>
                  <p className="mt-1">
                    Njia: {selectedOrder.fulfillmentType}
                  </p>
                  <p className="mt-1">
                    Malipo: {selectedOrder.paymentMethod || "Haijaainishwa"}
                  </p>
                  <p className="mt-1">
                    Shop: {selectedOrder.shop?.name || "Haijaainishwa"}
                  </p>
                  {selectedOrder.deliveryAddress && (
                    <p className="mt-1 text-sm">
                      Anwani: {selectedOrder.deliveryAddress}
                    </p>
                  )}
                </div>
              </div>

              <h3 className="mb-3 mt-6 font-bold">Bidhaa zilizoagizwa</h3>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[500px] text-left text-sm">
                  <thead>
                    <tr className="border-b text-gray-500">
                      <th className="py-2">Bidhaa</th>
                      <th className="py-2">Idadi</th>
                      <th className="py-2">Imekabidhiwa</th>
                      <th className="py-2">Inasubiri</th>
                      <th className="py-2">Jumla</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items.map((item) => (
                      <tr key={item.id} className="border-b">
                        <td className="py-3 pr-3">
                          <p className="font-semibold">{item.productName}</p>
                          {item.sku && (
                            <p className="text-xs text-gray-500">{item.sku}</p>
                          )}
                          {(item.size || item.color) && (
                            <p className="text-xs text-gray-500">
                              {[item.size, item.color].filter(Boolean).join(" / ")}
                            </p>
                          )}
                        </td>
                        <td className="py-3">{item.quantity}</td>
                        <td className="py-3">{item.handedOverQuantity}</td>
                        <td className="py-3">{item.pendingQuantity}</td>
                        <td className="py-3 font-semibold">
                          TZS {money(item.lineTotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 ml-auto max-w-sm space-y-2 border-t pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Subtotal</span>
                  <span>TZS {money(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Delivery fee</span>
                  <span>TZS {money(selectedOrder.deliveryFee)}</span>
                </div>
                <div className="flex justify-between border-t pt-3 text-base font-bold">
                  <span>Total</span>
                  <span>TZS {money(selectedOrder.total)}</span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <div>
                  <p className="mb-1 text-xs text-gray-500">Order status</p>
                  <StatusBadge value={selectedOrder.status} />
                </div>
                <div>
                  <p className="mb-1 text-xs text-gray-500">Payment status</p>
                  <StatusBadge value={selectedOrder.paymentStatus} />
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
