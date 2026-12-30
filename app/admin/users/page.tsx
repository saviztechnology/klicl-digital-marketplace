"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Shop = {
  id: number;
  code: string;
  name: string;
  city: string | null;
  region: string | null;
};

type User = {
  id: number;
  name: string | null;
  email: string;
  username: string | null;
  role: string;
  permissions: string[];
  shops: Shop[];
};

const roles = [
  "ADMIN",
  "HEAD_OF_SALES",
  "PROCUREMENT",
  "SHOP_MANAGER",
  "SHOP_STAFF",
  "ORGANIZATION",
];

export default function UsersPage() {
  const router = useRouter();

  const [users, setUsers] = useState<User[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [removing, setRemoving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [manageUser, setManageUser] = useState<User | null>(null);

  const [selectedShopId, setSelectedShopId] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    role: "SHOP_STAFF",
    shopId: "",
  });

  useEffect(() => {
    const savedUser = localStorage.getItem("klicl-admin-user");

    if (!savedUser) {
      router.replace("/admin/login");
      return;
    }

    try {
      const admin = JSON.parse(savedUser);

      if (admin.role !== "ADMIN") {
        router.replace("/admin/login");
        return;
      }

      loadData();
    } catch {
      localStorage.removeItem("klicl-admin-user");
      router.replace("/admin/login");
    }
  }, [router]);

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [usersResponse, shopsResponse] = await Promise.all([
        fetch("/api/users", {
          cache: "no-store",
        }),
        fetch("/api/shops", {
          cache: "no-store",
        }),
      ]);

      const usersData = await usersResponse.json();
      const shopsData = await shopsResponse.json();

      if (!usersResponse.ok || !usersData.success) {
        throw new Error(
          usersData.message || "Failed to load users."
        );
      }

      if (!shopsResponse.ok || !shopsData.success) {
        throw new Error(
          shopsData.message || "Failed to load shops."
        );
      }

      setUsers(
  (usersData.users || []).filter(
    (user: User) => user.role !== "SUPPLIER"
  )
);
      setShops(shopsData.shops || []);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load data."
      );
    } finally {
      setLoading(false);
    }
  }

  function updateField(
    field: keyof typeof form,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleCreateUser(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setCreating(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          username: form.username || undefined,
          password: form.password,
          role: form.role,
          shopId: form.shopId || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to create user."
        );
      }

      setMessage("User created successfully.");

      setForm({
        name: "",
        email: "",
        username: "",
        password: "",
        role: "SHOP_STAFF",
        shopId: "",
      });

      setShowForm(false);

      await loadData();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to create user."
      );
    } finally {
      setCreating(false);
    }
  }

  function openManageShops(user: User) {
    setManageUser(user);
    setSelectedShopId("");
    setError("");
    setMessage("");
  }

  function closeManageShops() {
    setManageUser(null);
    setSelectedShopId("");
  }

  async function handleAssignShop() {
    if (!manageUser || !selectedShopId) {
      return;
    }

    setAssigning(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: manageUser.id,
          shopId: Number(selectedShopId),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to assign shop."
        );
      }

      setMessage(
        `${manageUser.name || "User"} assigned to shop successfully.`
      );

      setSelectedShopId("");

      await loadData();

      const refreshedUsersResponse = await fetch("/api/users", {
        cache: "no-store",
      });

      const refreshedUsersData =
        await refreshedUsersResponse.json();

      if (refreshedUsersData.success) {
        const refreshedUser = refreshedUsersData.users.find(
          (user: User) => user.id === manageUser.id
        );

        if (refreshedUser) {
          setManageUser(refreshedUser);
        }
      }
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to assign shop."
      );
    } finally {
      setAssigning(false);
    }
  }

  async function handleRemoveShop(shop: Shop) {
    if (!manageUser) {
      return;
    }

    const confirmed = window.confirm(
      `Remove ${manageUser.name || "this user"} from ${shop.name}?`
    );

    if (!confirmed) {
      return;
    }

    setRemoving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/users", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: manageUser.id,
          shopId: shop.id,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to remove shop assignment."
        );
      }

      setMessage(
        `${manageUser.name || "User"} was unassigned from ${shop.name}.`
      );

      await loadData();

      const refreshedUsersResponse = await fetch("/api/users", {
        cache: "no-store",
      });

      const refreshedUsersData =
        await refreshedUsersResponse.json();

      if (refreshedUsersData.success) {
        const refreshedUser = refreshedUsersData.users.find(
          (user: User) => user.id === manageUser.id
        );

        if (refreshedUser) {
          setManageUser(refreshedUser);
        }
      }
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to remove shop assignment."
      );
    } finally {
      setRemoving(false);
    }
  }

  const availableShops = manageUser
    ? shops.filter(
        (shop) =>
          !manageUser.shops.some(
            (assignedShop) => assignedShop.id === shop.id
          )
      )
    : [];

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      {/* HEADER */}
      <header className="bg-[#241812] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <button
              type="button"
              onClick={() => router.push("/admin")}
              className="mb-2 text-sm text-white/60 hover:text-white"
            >
              ← Back to Dashboard
            </button>

            <h1 className="text-2xl font-bold">
              Users Management
            </h1>

            <p className="mt-1 text-sm text-white/60">
              Manage KLICL system users and staff access.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm((current) => !current);
              setError("");
              setMessage("");
            }}
            className="rounded-xl bg-[#8a5a35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-white hover:text-[#241812]"
          >
            {showForm ? "Close Form" : "+ Add User"}
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        {/* MESSAGES */}

        {message && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* CREATE USER FORM */}

        {showForm && (
          <div className="mb-8 rounded-2xl border border-[#8a5a35]/20 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold">
              Create New User
            </h2>

            <p className="mt-1 text-sm text-[#241812]/50">
              Add a staff member or system user.
            </p>

            <form
              onSubmit={handleCreateUser}
              className="mt-6 grid gap-5 md:grid-cols-2"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Full Name
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    updateField("name", e.target.value)
                  }
                  placeholder="Example: John Michael"
                  required
                  className="w-full rounded-xl border border-[#8a5a35]/25 px-4 py-3 outline-none focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/15"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Email
                </label>

                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    updateField("email", e.target.value)
                  }
                  placeholder="user@klicl.co.tz"
                  required
                  className="w-full rounded-xl border border-[#8a5a35]/25 px-4 py-3 outline-none focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/15"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Username
                </label>

                <input
                  type="text"
                  value={form.username}
                  onChange={(e) =>
                    updateField("username", e.target.value)
                  }
                  placeholder="Optional"
                  className="w-full rounded-xl border border-[#8a5a35]/25 px-4 py-3 outline-none focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/15"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Password
                </label>

                <input
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    updateField("password", e.target.value)
                  }
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  required
                  className="w-full rounded-xl border border-[#8a5a35]/25 px-4 py-3 outline-none focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/15"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Role
                </label>

                <select
                  value={form.role}
                  onChange={(e) =>
                    updateField("role", e.target.value)
                  }
                  className="w-full rounded-xl border border-[#8a5a35]/25 bg-white px-4 py-3 outline-none focus:border-[#8a5a35]"
                >
                  {roles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Assign Shop
                </label>

                <select
                  value={form.shopId}
                  onChange={(e) =>
                    updateField("shopId", e.target.value)
                  }
                  className="w-full rounded-xl border border-[#8a5a35]/25 bg-white px-4 py-3 outline-none focus:border-[#8a5a35]"
                >
                  <option value="">
                    No shop assignment
                  </option>

                  {shops.map((shop) => (
                    <option
                      key={shop.id}
                      value={shop.id}
                    >
                      {shop.name} — {shop.code}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={creating}
                  className="w-full rounded-xl bg-[#8a5a35] px-5 py-3 font-semibold text-white transition hover:bg-[#241812] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creating
                    ? "Creating User..."
                    : "Create User"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* USERS TABLE */}

        <div className="rounded-2xl border border-[#8a5a35]/20 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#8a5a35]/10 px-6 py-5">
            <div>
              <h2 className="text-xl font-bold">
                System Users
              </h2>

              <p className="mt-1 text-sm text-[#241812]/50">
                {users.length} user
                {users.length === 1 ? "" : "s"} found
              </p>
            </div>

            <button
              type="button"
              onClick={loadData}
              className="rounded-lg border border-[#8a5a35]/20 px-4 py-2 text-sm font-semibold hover:bg-[#f5f1eb]"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="px-6 py-12 text-center text-sm text-[#241812]/50">
              Loading users...
            </div>
          ) : users.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-[#241812]/50">
              No users found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px]">
                <thead>
                  <tr className="border-b border-[#8a5a35]/10 bg-[#f5f1eb]/50 text-left text-sm">
                    <th className="px-6 py-4 font-semibold">
                      User
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Role
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Shop
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Permissions
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      ID
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-[#8a5a35]/10 last:border-0 hover:bg-[#f5f1eb]/30"
                    >
                      <td className="px-6 py-5">
                        <div className="font-semibold">
                          {user.name || "-"}
                        </div>

                        <div className="mt-1 text-sm text-[#241812]/50">
                          {user.email}
                        </div>

                        {user.username && (
                          <div className="mt-1 text-xs text-[#8a5a35]">
                            @{user.username}
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-5">
                        <span className="rounded-full bg-[#8a5a35]/10 px-3 py-1 text-xs font-semibold text-[#8a5a35]">
                          {user.role === "HEAD_OF_SALES" ? "Head of Sales" : user.role}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm">
                        {user.shops.length === 0 ? (
                          <span className="text-[#241812]/40">
                            No shop
                          </span>
                        ) : (
                          <div className="space-y-2">
                            {user.shops.map((shop) => (
                              <div
                                key={shop.id}
                                className="rounded-lg bg-[#f5f1eb] px-3 py-2"
                              >
                                <div className="font-semibold">
                                  {shop.name}
                                </div>

                                <div className="text-xs text-[#241812]/50">
                                  {shop.code}
                                  {shop.city
                                    ? ` • ${shop.city}`
                                    : ""}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-5">
                        <span className="text-sm">
                          {user.permissions.length}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm text-[#241812]/50">
                        #{user.id}
                      </td>

                      <td className="px-6 py-5">
                        {["HEAD_OF_SALES", "SHOP_MANAGER", "SHOP_STAFF"].includes(user.role) && (
  <button
    type="button"
    onClick={() => openManageShops(user)}
    className="rounded-lg bg-[#241812] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#8a5a35]"
  >
    Manage Shops
  </button>
)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* MANAGE SHOPS MODAL */}

      {manageUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#8a5a35]/10 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold">
                  Manage User Shops
                </h2>

                <p className="mt-1 text-sm text-[#241812]/50">
                  {manageUser.name || "-"} • {manageUser.role === "HEAD_OF_SALES" ? "Head of Sales" : manageUser.role}
                </p>
              </div>

              <button
                type="button"
                onClick={closeManageShops}
                className="rounded-lg border border-[#8a5a35]/20 px-3 py-2 text-sm font-semibold hover:bg-[#f5f1eb]"
              >
                Close
              </button>
            </div>

            <div className="space-y-6 p-6">
              {/* CURRENT SHOPS */}

              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide text-[#241812]/60">
                  Assigned Shops
                </h3>

                <div className="mt-3 space-y-3">
                  {manageUser.shops.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#8a5a35]/20 p-5 text-sm text-[#241812]/50">
                      No shop assigned.
                    </div>
                  ) : (
                    manageUser.shops.map((shop) => (
                      <div
                        key={shop.id}
                        className="flex items-center justify-between rounded-xl border border-[#8a5a35]/15 bg-[#f5f1eb]/40 p-4"
                      >
                        <div>
                          <div className="font-semibold">
                            {shop.name}
                          </div>

                          <div className="mt-1 text-xs text-[#241812]/50">
                            {shop.code}
                            {shop.city
                              ? ` • ${shop.city}`
                              : ""}
                            {shop.region
                              ? ` • ${shop.region}`
                              : ""}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleRemoveShop(shop)
                          }
                          disabled={removing}
                          className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {removing
                            ? "Removing..."
                            : "Unassign"}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* ADD SHOP */}

              <div className="border-t border-[#8a5a35]/10 pt-6">
                <h3 className="text-sm font-bold uppercase tracking-wide text-[#241812]/60">
                  Assign Another Shop
                </h3>

                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <select
                    value={selectedShopId}
                    onChange={(e) =>
                      setSelectedShopId(e.target.value)
                    }
                    className="flex-1 rounded-xl border border-[#8a5a35]/25 bg-white px-4 py-3 outline-none focus:border-[#8a5a35]"
                  >
                    <option value="">
                      Select a shop
                    </option>

                    {availableShops.map((shop) => (
                      <option
                        key={shop.id}
                        value={shop.id}
                      >
                        {shop.name} — {shop.code}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={handleAssignShop}
                    disabled={
                      assigning || !selectedShopId
                    }
                    className="rounded-xl bg-[#8a5a35] px-5 py-3 font-semibold text-white transition hover:bg-[#241812] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {assigning
                      ? "Assigning..."
                      : "Assign Shop"}
                  </button>
                </div>

                {availableShops.length === 0 && (
                  <p className="mt-3 text-sm text-[#241812]/50">
                    This user is already assigned to all active
                    shops.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
