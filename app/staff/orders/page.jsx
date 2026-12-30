"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function StaffOrdersPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);

  const [loadingUser, setLoadingUser] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const [loggingOut, setLoggingOut] = useState(false);

  async function loadCurrentUser() {
    try {
      setLoadingUser(true);
      setActionError("");

      const response = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok || !data.success || !data.user) {
        throw new Error(
          data.message || "Unable to load staff profile."
        );
      }

      setUser(data.user);
    } catch (error) {
      console.error("LOAD CURRENT USER ERROR:", error);

      setActionError(
        error.message || "Unable to load staff profile."
      );
    } finally {
      setLoadingUser(false);
    }
  }

  async function loadOrders() {
    try {
      setLoadingOrders(true);
      setActionError("");

      const response = await fetch("/api/orders", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to load orders."
        );
      }

      setOrders(data.orders || []);
    } catch (error) {
      console.error("LOAD ORDERS ERROR:", error);

      setActionError(
        error.message || "Failed to load orders."
      );
    } finally {
      setLoadingOrders(false);
    }
  }

  useEffect(() => {
    loadCurrentUser();
    loadOrders();
  }, []);

  async function refreshDashboard() {
    setActionError("");
    setActionSuccess("");

    await Promise.all([
      loadCurrentUser(),
      loadOrders(),
    ]);
  }

  
async function handleLogout() {
  const confirmed = window.confirm(
    "Are you sure you want to logout?"
  );

  if (!confirmed) return;

  try {
    setLoggingOut(true);
    setActionError("");

    const response = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || (data && data.success === false)) {
      throw new Error(
        data?.message || "Logout failed."
      );
    }

    // Logout successful: return to the homepage.
    router.replace("/");
    router.refresh();

  } catch (error) {
    console.error("STAFF LOGOUT ERROR:", error);

    setActionError(
      error instanceof Error
        ? error.message
        : "Unable to logout."
    );

    setLoggingOut(false);
  }
}

  async function updateOrderStatus(order, newStatus) {
    const statusLabels = {
      CONFIRMED: "Confirm Order",
      READY_FOR_PICKUP: "Mark Ready for Pickup",
      OUT_FOR_DELIVERY: "Mark Out for Delivery",
      COMPLETED: "Complete Order",
      CANCELLED: "Cancel Order",
    };

    const actionLabel =
      statusLabels[newStatus] || "Update Order";

    const confirmed = window.confirm(
      `${actionLabel}?\n\nOrder: ${order.orderNumber}\nCustomer: ${order.customerName}`
    );

    if (!confirmed) return;

    try {
      setUpdatingOrderId(order.id);
      setActionError("");
      setActionSuccess("");

      const response = await fetch(
        `/api/orders/${order.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to update order."
        );
      }

      const updatedOrder = data.order;

      setOrders((currentOrders) =>
        currentOrders.map((item) =>
          item.id === updatedOrder.id
            ? updatedOrder
            : item
        )
      );

      setSelectedOrder((current) =>
        current && current.id === updatedOrder.id
          ? updatedOrder
          : current
      );

      setActionSuccess(
        `Order ${updatedOrder.orderNumber} updated to ${newStatus.replaceAll(
          "_",
          " "
        )}.`
      );

      setTimeout(() => {
        setActionSuccess("");
      }, 4000);
    } catch (error) {
      console.error("UPDATE ORDER ERROR:", error);

      setActionError(
        error.message ||
          "Failed to update order status."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  }

  const assignedShops = user?.shopAssignments || [];

  const primaryShop =
    assignedShops.length > 0
      ? assignedShops[0]?.shop
      : null;

  const filteredOrders = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        order.status === statusFilter;

      if (!matchesStatus) return false;

      if (!keyword) return true;

      const searchableText = [
        order.orderNumber,
        order.receiptId,
        order.customerName,
        order.customerPhone,
        order.customerEmail,
        order.fulfillmentType,
        order.deliveryAddress,
        order.shop?.name,
        order.shop?.code,
        ...(order.items || []).map(
          (item) => item.productName
        ),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(keyword);
    });
  }, [orders, search, statusFilter]);

  const statistics = useMemo(() => {
    return {
      all: orders.length,

      pending: orders.filter(
        (o) => o.status === "PENDING"
      ).length,

      confirmed: orders.filter(
        (o) => o.status === "CONFIRMED"
      ).length,

      ready: orders.filter(
        (o) => o.status === "READY_FOR_PICKUP"
      ).length,

      delivery: orders.filter(
        (o) => o.status === "OUT_FOR_DELIVERY"
      ).length,

      completed: orders.filter(
        (o) => o.status === "COMPLETED"
      ).length,

      cancelled: orders.filter(
        (o) => o.status === "CANCELLED"
      ).length,
    };
  }, [orders]);

  function formatMoney(value) {
    return new Intl.NumberFormat("en-TZ").format(
      Number(value || 0)
    );
  }

  function formatDate(value) {
    if (!value) return "-";

    return new Date(value).toLocaleString("en-TZ", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function getStatusLabel(status) {
    return String(status || "")
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      );
  }

  function getStatusClass(status) {
    switch (status) {
      case "PENDING":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";

      case "CONFIRMED":
        return "bg-blue-50 text-blue-700 border-blue-200";

      case "READY_FOR_PICKUP":
        return "bg-purple-50 text-purple-700 border-purple-200";

      case "OUT_FOR_DELIVERY":
        return "bg-orange-50 text-orange-700 border-orange-200";

      case "COMPLETED":
        return "bg-green-50 text-green-700 border-green-200";

      case "CANCELLED":
        return "bg-red-50 text-red-700 border-red-200";

      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  }

  function getPaymentClass(status) {
    switch (status) {
      case "PAID":
        return "bg-green-50 text-green-700 border-green-200";

      case "FAILED":
        return "bg-red-50 text-red-700 border-red-200";

      case "REFUNDED":
        return "bg-purple-50 text-purple-700 border-purple-200";

      default:
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
    }
  }

  function renderActionButtons(order) {
    const isUpdating =
      updatingOrderId === order.id;

    const isDelivery =
      order.fulfillmentType === "DELIVERY";

    if (order.status === "PENDING") {
      return (
        <button
          onClick={() =>
            updateOrderStatus(
              order,
              "CONFIRMED"
            )
          }
          disabled={isUpdating}
          className="rounded-xl bg-[#241812] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#3a281e] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUpdating
            ? "Updating..."
            : "Confirm Order"}
        </button>
      );
    }

    if (order.status === "CONFIRMED") {
      if (isDelivery) {
        return (
          <button
            onClick={() =>
              updateOrderStatus(
                order,
                "OUT_FOR_DELIVERY"
              )
            }
            disabled={isUpdating}
            className="rounded-xl bg-[#8a5a35] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#70472a] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUpdating
              ? "Updating..."
              : "Mark Out for Delivery"}
          </button>
        );
      }

      return (
        <button
          onClick={() =>
            updateOrderStatus(
              order,
              "READY_FOR_PICKUP"
            )
          }
          disabled={isUpdating}
          className="rounded-xl bg-[#8a5a35] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#70472a] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUpdating
            ? "Updating..."
            : "Mark Ready for Pickup"}
        </button>
      );
    }

    if (order.status === "READY_FOR_PICKUP") {
      return (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/verify/${encodeURIComponent(
              order.receiptId
            )}`}
            target="_blank"
            className="rounded-xl border border-[#8a5a35] bg-white px-4 py-2.5 text-xs font-bold text-[#8a5a35] transition hover:bg-[#f8f3ee]"
          >
            Open QR Verification
          </Link>

          <span className="rounded-xl bg-purple-50 px-3 py-2.5 text-[10px] font-bold text-purple-700">
            Awaiting QR Scan
          </span>
        </div>
      );
    }

    if (order.status === "OUT_FOR_DELIVERY") {
      return (
        <button
          onClick={() =>
            updateOrderStatus(
              order,
              "COMPLETED"
            )
          }
          disabled={isUpdating}
          className="rounded-xl bg-green-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUpdating
            ? "Updating..."
            : "Complete Delivery"}
        </button>
      );
    }

    if (order.status === "COMPLETED") {
      return (
        <span className="rounded-xl bg-green-50 px-4 py-2.5 text-xs font-bold text-green-700">
          Order Completed
        </span>
      );
    }

    if (order.status === "CANCELLED") {
      return (
        <span className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700">
          Order Cancelled
        </span>
      );
    }

    return null;
  }

  if (loadingUser && !user) {
    return (
      <main className="min-h-screen bg-[#f5f1eb] px-4 py-8 text-[#241812]">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-3xl border border-[#ddd3ca] bg-white p-10 text-center shadow-sm">
            <div className="text-sm font-semibold text-[#6f6259]">
              Loading staff profile...
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] px-4 py-6 text-[#241812] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-6 rounded-3xl border border-[#ddd3ca] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a5a35]">
                KLICL Staff Portal
              </p>

              <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                Orders Management
              </h1>

              <p className="mt-1 text-sm text-[#6f6259]">
                Manage customer orders, fulfillment and
                delivery progress.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">

              <Link
                href="/staff/qr-scanner"
                className="inline-flex items-center gap-2 rounded-xl bg-[#241812] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#3a281e]"
              >
                <span>📷</span>
                <span>Scan QR Code</span>
              </Link>

              <button
                onClick={refreshDashboard}
                disabled={
                  loadingUser || loadingOrders
                }
                className="rounded-xl border border-[#d8cec4] bg-white px-4 py-2.5 text-xs font-bold text-[#241812] transition hover:bg-[#faf8f5] disabled:opacity-50"
              >
                {loadingUser || loadingOrders
                  ? "Refreshing..."
                  : "↻ Refresh"}
              </button>

              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loggingOut
                  ? "Logging out..."
                  : "Logout"}
              </button>
            </div>
          </div>

          {/* PROFILE */}
          <div className="mt-5 grid gap-3 md:grid-cols-3">

            <div className="rounded-2xl bg-[#faf8f5] p-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#8a5a35]">
                Staff Profile
              </p>

              <p className="mt-1 text-base font-black">
                {user?.name || "Staff User"}
              </p>

              <p className="mt-1 text-xs text-[#6f6259]">
                {user?.role
                  ? user.role.replaceAll("_", " ")
                  : "SHOP STAFF"}
              </p>

              {user?.username && (
                <p className="mt-1 text-xs text-[#8a7b70]">
                  @{user.username}
                </p>
              )}

              {user?.email && (
                <p className="mt-1 break-all text-xs text-[#8a7b70]">
                  {user.email}
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-[#faf8f5] p-4 md:col-span-2">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#8a5a35]">
                Assigned Shop
              </p>

              {primaryShop ? (
                <div className="mt-1">
                  <p className="text-base font-black">
                    {primaryShop.name}
                  </p>

                  <div className="mt-1 flex flex-wrap gap-2">
                    <span className="rounded-full bg-[#241812] px-3 py-1 text-[10px] font-bold text-white">
                      {primaryShop.code}
                    </span>

                    {primaryShop.city && (
                      <span className="rounded-full bg-white px-3 py-1 text-[10px] font-bold text-[#6f6259]">
                        {primaryShop.city}
                      </span>
                    )}

                    {primaryShop.region && (
                      <span className="rounded-full bg-white px-3 py-1 text-[10px] font-bold text-[#6f6259]">
                        {primaryShop.region}
                      </span>
                    )}
                  </div>

                  {primaryShop.address && (
                    <p className="mt-2 text-xs text-[#6f6259]">
                      {primaryShop.address}
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-sm font-semibold text-red-600">
                  No shop assigned to this account.
                </p>
              )}
            </div>
          </div>

          {/* PERMISSIONS */}
          {Array.isArray(user?.permissions) &&
            user.permissions.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.15em] text-[#8a5a35]">
                  Permissions
                </p>

                <div className="flex flex-wrap gap-2">
                  {user.permissions.map(
                    (permission) => (
                      <span
                        key={permission}
                        className="rounded-full border border-[#ddd3ca] bg-white px-3 py-1.5 text-[10px] font-bold text-[#6f6259]"
                      >
                        {String(permission)
                          .replaceAll("_", " ")
                          .toLowerCase()
                          .replace(/\b\w/g, (letter) =>
                            letter.toUpperCase()
                          )}
                      </span>
                    )
                  )}
                </div>
              </div>
            )}
        </div>

        {/* ALERTS */}
        {actionError && (
          <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {actionError}
          </div>
        )}

        {actionSuccess && (
          <div className="mb-5 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
            {actionSuccess}
          </div>
        )}

        {/* STATISTICS */}
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-7">

          <StatCard
            label="All Orders"
            value={statistics.all}
          />

          <StatCard
            label="Pending"
            value={statistics.pending}
          />

          <StatCard
            label="Confirmed"
            value={statistics.confirmed}
          />

          <StatCard
            label="Ready Pickup"
            value={statistics.ready}
          />

          <StatCard
            label="Delivery"
            value={statistics.delivery}
          />

          <StatCard
            label="Completed"
            value={statistics.completed}
          />

          <StatCard
            label="Cancelled"
            value={statistics.cancelled}
          />
        </div>

        {/* FILTERS */}
        <div className="mb-6 rounded-2xl border border-[#ddd3ca] bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row">

            <div className="flex-1">
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.15em] text-[#8a5a35]">
                Search Orders
              </label>

              <input
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Order number, receipt, customer, phone..."
                className="w-full rounded-xl border border-[#ddd3ca] bg-[#faf8f5] px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
              />
            </div>

            <div className="lg:w-64">
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.15em] text-[#8a5a35]">
                Status
              </label>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value)
                }
                className="w-full rounded-xl border border-[#ddd3ca] bg-[#faf8f5] px-4 py-3 text-sm outline-none focus:border-[#8a5a35]"
              >
                <option value="ALL">
                  All Statuses
                </option>

                <option value="PENDING">
                  Pending
                </option>

                <option value="CONFIRMED">
                  Confirmed
                </option>

                <option value="READY_FOR_PICKUP">
                  Ready for Pickup
                </option>

                <option value="OUT_FOR_DELIVERY">
                  Out for Delivery
                </option>

                <option value="COMPLETED">
                  Completed
                </option>

                <option value="CANCELLED">
                  Cancelled
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* ORDERS */}
        {loadingOrders ? (
          <div className="rounded-2xl border border-[#ddd3ca] bg-white p-10 text-center">
            <div className="text-sm font-semibold text-[#6f6259]">
              Loading orders...
            </div>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-[#ddd3ca] bg-white p-10 text-center">

            <div className="text-4xl">
              📦
            </div>

            <h2 className="mt-3 text-lg font-black">
              No orders found
            </h2>

            <p className="mt-1 text-sm text-[#6f6259]">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="space-y-4">

            {filteredOrders.map((order) => {
              const isDelivery =
                order.fulfillmentType ===
                "DELIVERY";

              const destination = isDelivery
                ? order.deliveryAddress ||
                  "Address not provided"
                : order.shop?.name ||
                  "Pickup Point";

              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-[#ddd3ca] bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5"
                >
                  <div className="flex flex-col gap-5">

                    {/* TOP */}
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">

                      <div>
                        <div className="flex flex-wrap items-center gap-2">

                          <h2 className="text-base font-black">
                            {order.orderNumber}
                          </h2>

                          <span
                            className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${getStatusClass(
                              order.status
                            )}`}
                          >
                            {getStatusLabel(
                              order.status
                            )}
                          </span>

                          <span
                            className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${getPaymentClass(
                              order.paymentStatus
                            )}`}
                          >
                            {order.paymentStatus ||
                              "PENDING"}
                          </span>
                        </div>

                        <p className="mt-1 text-xs text-[#8a7b70]">
                          Receipt:{" "}
                          {order.receiptId}
                        </p>
                      </div>

                      <div className="text-left lg:text-right">

                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8a5a35]">
                          Total
                        </p>

                        <p className="text-xl font-black">
                          TZS{" "}
                          {formatMoney(
                            order.total
                          )}
                        </p>
                      </div>
                    </div>

                    {/* INFO */}
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

                      <InfoBox
                        label="Customer"
                        value={
                          order.customerName ||
                          "-"
                        }
                      />

                      <InfoBox
                        label="Phone"
                        value={
                          order.customerPhone ||
                          "-"
                        }
                      />

                      <InfoBox
                        label={
                          isDelivery
                            ? "Delivery Address"
                            : "Pickup Point"
                        }
                        value={destination}
                      />

                      <InfoBox
                        label="Order Date"
                        value={formatDate(
                          order.createdAt
                        )}
                      />
                    </div>

                    {/* ITEMS */}
                    <div className="rounded-xl bg-[#faf8f5] p-3">

                      <div className="mb-2 flex items-center justify-between">

                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#8a5a35]">
                          Products
                        </p>

                        <p className="text-xs font-bold text-[#6f6259]">
                          {(order.items || [])
                            .length}{" "}
                          item
                          {(order.items || [])
                            .length === 1
                            ? ""
                            : "s"}
                        </p>
                      </div>

                      <div className="space-y-2">

                        {(order.items || []).map(
                          (item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-3 border-b border-[#e7ded6] pb-2 last:border-0 last:pb-0"
                            >
                              <div className="min-w-0">

                                <p className="truncate text-xs font-bold">
                                  {item.productName}
                                </p>

                                <p className="text-[10px] text-[#8a7b70]">
                                  Qty:{" "}
                                  {item.quantity}

                                  {item.size
                                    ? ` • Size ${item.size}`
                                    : ""}

                                  {item.color
                                    ? ` • ${item.color}`
                                    : ""}
                                </p>
                              </div>

                              <p className="shrink-0 text-xs font-black">
                                TZS{" "}
                                {formatMoney(
                                  item.lineTotal
                                )}
                              </p>
                            </div>
                          )
                        )}
                      </div>
                    </div>

                    {/* ACTIONS */}
                    <div className="flex flex-col gap-3 border-t border-[#eee6df] pt-4 sm:flex-row sm:items-center sm:justify-between">

                      <div className="text-xs text-[#8a7b70]">
                        Fulfillment:{" "}
                        <span className="font-bold text-[#241812]">
                          {isDelivery
                            ? "DELIVERY"
                            : "PICKUP"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">

                        <button
                          onClick={() =>
                            setSelectedOrder(
                              order
                            )
                          }
                          className="rounded-xl border border-[#d8cec4] bg-white px-4 py-2.5 text-xs font-bold text-[#241812] transition hover:bg-[#faf8f5]"
                        >
                          View Details
                        </button>

                        {renderActionButtons(
                          order
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* DETAILS MODAL */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() =>
            setSelectedOrder(null)
          }
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="flex items-start justify-between gap-4">

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a5a35]">
                  Order Details
                </p>

                <h2 className="mt-1 text-xl font-black">
                  {selectedOrder.orderNumber}
                </h2>

                <p className="mt-1 text-xs text-[#8a7b70]">
                  {selectedOrder.receiptId}
                </p>
              </div>

              <button
                onClick={() =>
                  setSelectedOrder(null)
                }
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f5f1eb] text-lg font-bold"
              >
                ×
              </button>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">

              <InfoBox
                label="Customer"
                value={
                  selectedOrder.customerName
                }
              />

              <InfoBox
                label="Phone"
                value={
                  selectedOrder.customerPhone ||
                  "-"
                }
              />

              <InfoBox
                label="Email"
                value={
                  selectedOrder.customerEmail ||
                  "-"
                }
              />

              <InfoBox
                label="Fulfillment"
                value={
                  selectedOrder.fulfillmentType ===
                  "DELIVERY"
                    ? "DELIVERY"
                    : "PICKUP"
                }
              />

              <InfoBox
                label={
                  selectedOrder.fulfillmentType ===
                  "DELIVERY"
                    ? "Delivery Address"
                    : "Pickup Point"
                }
                value={
                  selectedOrder.fulfillmentType ===
                  "DELIVERY"
                    ? selectedOrder.deliveryAddress ||
                      "Address not provided"
                    : selectedOrder.shop?.name ||
                      "Pickup Point"
                }
              />

              <InfoBox
                label="Payment Method"
                value={
                  selectedOrder.paymentMethod ||
                  "-"
                }
              />

              <InfoBox
                label="Payment Status"
                value={
                  selectedOrder.paymentStatus ||
                  "-"
                }
              />

              <InfoBox
                label="Current Status"
                value={getStatusLabel(
                  selectedOrder.status
                )}
              />

              <InfoBox
                label="Verified At"
                value={formatDate(
                  selectedOrder.verifiedAt
                )}
              />

              <InfoBox
                label="Picked Up At"
                value={formatDate(
                  selectedOrder.pickedUpAt
                )}
              />

              <InfoBox
                label="Completed At"
                value={formatDate(
                  selectedOrder.completedAt
                )}
              />
            </div>

            {/* PRODUCTS */}
            <div className="mt-6">

              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.15em] text-[#8a5a35]">
                Products
              </p>

              <div className="space-y-2">

                {(selectedOrder.items || []).map(
                  (item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-[#faf8f5] p-3"
                    >

                      <div>
                        <p className="text-sm font-bold">
                          {item.productName}
                        </p>

                        <p className="mt-0.5 text-xs text-[#8a7b70]">
                          SKU:{" "}
                          {item.sku || "-"} • Qty:{" "}
                          {item.quantity}

                          {item.size
                            ? ` • Size ${item.size}`
                            : ""}
                        </p>
                      </div>

                      <p className="text-sm font-black">
                        TZS{" "}
                        {formatMoney(
                          item.lineTotal
                        )}
                      </p>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* TOTALS */}
            <div className="mt-6 rounded-2xl bg-[#241812] p-4 text-white">

              <div className="flex justify-between text-xs text-white/70">
                <span>Subtotal</span>

                <span>
                  TZS{" "}
                  {formatMoney(
                    selectedOrder.subtotal
                  )}
                </span>
              </div>

              <div className="mt-2 flex justify-between text-xs text-white/70">
                <span>Delivery Fee</span>

                <span>
                  TZS{" "}
                  {formatMoney(
                    selectedOrder.deliveryFee
                  )}
                </span>
              </div>

              <div className="mt-3 flex justify-between border-t border-white/10 pt-3">

                <span className="text-sm font-bold">
                  Total
                </span>

                <span className="text-lg font-black">
                  TZS{" "}
                  {formatMoney(
                    selectedOrder.total
                  )}
                </span>
              </div>
            </div>

            {/* ACTION */}
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              {renderActionButtons(
                selectedOrder
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-[#ddd3ca] bg-white p-4 shadow-sm">
      <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#8a5a35]">
        {label}
      </p>

      <p className="mt-1 text-2xl font-black text-[#241812]">
        {value}
      </p>
    </div>
  );
}

function InfoBox({ label, value }) {
  return (
    <div className="rounded-xl border border-[#eee6df] bg-[#faf8f5] p-3">
      <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#8a5a35]">
        {label}
      </p>

      <p className="mt-1 break-words text-xs font-semibold text-[#241812]">
        {value || "-"}
      </p>
    </div>
  );
}