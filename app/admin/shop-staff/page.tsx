
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Shop = {
  id: number;
  code: string;
  name: string;
  city?: string | null;
  region?: string | null;
  isActive?: boolean;
};

type ShopAssignment = {
  shopId: number;
  shop?: Shop;
};

type StaffUser = {
  id: number;
  name: string;
  email: string;
  role: string;
  shopAssignments: ShopAssignment[];
};

export default function ShopStaffPage() {
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [selectedShops, setSelectedShops] = useState<Record<number, string>>(
    {}
  );
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [usersResponse, shopsResponse] = await Promise.all([
        fetch("/api/users", { cache: "no-store" }),
        fetch("/api/shops", { cache: "no-store" }),
      ]);

      const usersData = await usersResponse.json();
      const shopsData = await shopsResponse.json();

      if (!usersResponse.ok || !usersData.success) {
        throw new Error(usersData.message || "Failed to load staff.");
      }

      if (!shopsResponse.ok || !shopsData.success) {
        throw new Error(shopsData.message || "Failed to load shops.");
      }

      setUsers(usersData.users || []);
      setShops(
        (shopsData.shops || []).filter(
          (shop: Shop) => shop.isActive !== false
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function assignShop(userId: number) {
    const shopId = Number(selectedShops[userId]);

    if (!shopId) {
      setError("Please select a shop first.");
      return;
    }

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, shopId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to assign shop.");
      }

      setSuccess("Shop assigned successfully.");
      setSelectedShops((previous) => ({ ...previous, [userId]: "" }));
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assignment failed.");
    } finally {
      setBusy(false);
    }
  }

  async function removeShop(userId: number, shopId: number) {
    const confirmed = window.confirm(
      "Are you sure you want to remove this staff member from this shop?"
    );

    if (!confirmed) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, shopId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to remove shop assignment.");
      }

      setSuccess("Shop assignment removed successfully.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Removal failed.");
    } finally {
      setBusy(false);
    }
  }

  const eligibleUsers = users.filter((user) =>
    ["HEAD_OF_SALES", "SHOP_MANAGER", "SHOP_STAFF"].includes(user.role)
  );

  return (
    <main className="min-h-screen bg-[#f5f1eb] px-4 py-8 text-[#241812] md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#8a5a35]">
              KLICL MANAGEMENT
            </p>
            <h1 className="text-3xl font-bold">Shop Staff Management</h1>
            <p className="mt-2 text-sm text-[#6d625a]">
              Assign staff members to shops and manage their shop access.
            </p>
          </div>

          <Link
            href="/sales/dashboard"
            className="border border-[#8a5a35] px-5 py-3 text-sm font-semibold text-[#8a5a35] transition hover:bg-[#8a5a35] hover:text-white"
          >
            Back to Dashboard
          </Link>
        </div>

        {error && (
          <div className="mb-5 border border-red-300 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 border border-green-300 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <section className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="border border-[#e2d8cc] bg-white p-5">
            <p className="text-sm text-[#766b62]">Eligible Staff</p>
            <p className="mt-2 text-3xl font-bold">{eligibleUsers.length}</p>
          </div>

          <div className="border border-[#e2d8cc] bg-white p-5">
            <p className="text-sm text-[#766b62]">Active Shops</p>
            <p className="mt-2 text-3xl font-bold">{shops.length}</p>
          </div>

          <div className="border border-[#e2d8cc] bg-white p-5">
            <p className="text-sm text-[#766b62]">Shop Assignments</p>
            <p className="mt-2 text-3xl font-bold">
              {eligibleUsers.reduce(
                (total, user) => total + (user.shopAssignments?.length || 0),
                0
              )}
            </p>
          </div>
        </section>

        <section className="border border-[#e2d8cc] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e2d8cc] p-5">
            <div>
              <h2 className="text-xl font-bold">Staff and Shop Assignments</h2>
              <p className="mt-1 text-sm text-[#766b62]">
                Manage which shops each staff member can access.
              </p>
            </div>

            <button
              onClick={loadData}
              disabled={loading || busy}
              className="border border-[#8a5a35] px-4 py-2 text-sm font-semibold text-[#8a5a35] hover:bg-[#8a5a35] hover:text-white disabled:opacity-50"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="p-10 text-center text-[#766b62]">
              Loading staff and shops...
            </div>
          ) : eligibleUsers.length === 0 ? (
            <div className="p-10 text-center text-[#766b62]">
              No eligible staff members found.
            </div>
          ) : (
            <div className="divide-y divide-[#e2d8cc]">
              {eligibleUsers.map((user) => {
                const assignedShopIds = (user.shopAssignments || []).map(
                  (assignment) => assignment.shopId
                );

                const availableShops = shops.filter(
                  (shop) => !assignedShopIds.includes(shop.id)
                );

                return (
                  <div key={user.id} className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold">{user.name}</h3>
                        <p className="mt-1 text-sm text-[#766b62]">
                          {user.email}
                        </p>
                      </div>

                      <span className="border border-[#d8c5b2] bg-[#f5f1eb] px-3 py-1 text-xs font-semibold">
                        {user.role.replaceAll("_", " ")}
                      </span>
                    </div>

                    <div className="mt-5">
                      <p className="mb-3 text-sm font-semibold">
                        Assigned Shops
                      </p>

                      {user.shopAssignments?.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {user.shopAssignments.map((assignment) => {
                            const shop = shops.find(
                              (item) => item.id === assignment.shopId
                            );

                            return (
                              <div
                                key={assignment.shopId}
                                className="flex items-center gap-2 border border-[#d8c5b2] bg-[#faf8f5] px-3 py-2"
                              >
                                <span className="text-sm font-medium">
                                  {shop?.name ||
                                    assignment.shop?.name ||
                                    `Shop #${assignment.shopId}`}
                                </span>

                                <button
                                  onClick={() =>
                                    removeShop(user.id, assignment.shopId)
                                  }
                                  disabled={busy}
                                  className="text-xs font-bold text-red-600 hover:text-red-800 disabled:opacity-50"
                                  title="Remove shop assignment"
                                >
                                  Remove
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-sm italic text-[#8b8178]">
                          No shop assigned.
                        </p>
                      )}
                    </div>

                    <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
                      <select
                        value={selectedShops[user.id] || ""}
                        onChange={(event) =>
                          setSelectedShops((previous) => ({
                            ...previous,
                            [user.id]: event.target.value,
                          }))
                        }
                        disabled={busy || availableShops.length === 0}
                        className="w-full border border-[#d8c5b2] bg-white px-4 py-3 text-sm outline-none focus:border-[#8a5a35] sm:max-w-md"
                      >
                        <option value="">Select a shop to assign</option>
                        {availableShops.map((shop) => (
                          <option key={shop.id} value={shop.id}>
                            {shop.name} ({shop.code})
                          </option>
                        ))}
                      </select>

                      <button
                        onClick={() => assignShop(user.id)}
                        disabled={
                          busy ||
                          !selectedShops[user.id] ||
                          availableShops.length === 0
                        }
                        className="bg-[#8a5a35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#684126] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Assign Shop
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
