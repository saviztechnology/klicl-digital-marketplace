
"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Shop = {
  id: number;
  code: string;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  region: string | null;
  isActive: boolean;
};

export default function ShopsPage() {
  const router = useRouter();

  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    code: "",
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    region: "",
  });

  // AUTHENTICATION: ADMIN AND HEAD OF SALES
  useEffect(() => {
    let mounted = true;

    async function checkAccess() {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          router.replace("/login");
          return;
        }

        const data = await response.json();

        if (!data.success || !data.user) {
          router.replace("/login");
          return;
        }

        const user = data.user;

        const canManageShops =
          user.role === "ADMIN" ||
          user.permissions?.includes("MANAGE_SHOPS");

        if (!canManageShops) {
          router.replace("/");
          return;
        }

        if (mounted) {
          await loadShops();
        }
      } catch (err) {
        console.error("Shop authentication error:", err);

        if (mounted) {
          router.replace("/login");
        }
      }
    }

    checkAccess();

    return () => {
      mounted = false;
    };
  }, [router]);

  async function loadShops() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/shops", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to load shops."
        );
      }

      setShops(data.shops || []);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load shops."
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

  async function handleCreateShop(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setCreating(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/shops", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: form.code.trim(),
          name: form.name.trim(),
          phone: form.phone.trim() || undefined,
          email: form.email.trim() || undefined,
          address: form.address.trim() || undefined,
          city: form.city.trim() || undefined,
          region: form.region.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to create shop."
        );
      }

      setMessage("Shop created successfully.");

      setForm({
        code: "",
        name: "",
        phone: "",
        email: "",
        address: "",
        city: "",
        region: "",
      });

      setShowForm(false);

      await loadShops();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to create shop."
      );
    } finally {
      setCreating(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      {/* HEADER */}
      <header className="bg-[#241812] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <button
              type="button"
              onClick={() => router.push("/admin")}
              className="mb-2 text-sm text-white/60 transition hover:text-white"
            >
              ← Back to Dashboard
            </button>

            <h1 className="text-2xl font-bold">
              Shops Management
            </h1>

            <p className="mt-1 text-sm text-white/60">
              Manage KLICL shops and customer pickup locations.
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
            {showForm ? "Close Form" : "+ Add Shop"}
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

        {/* CREATE SHOP FORM */}
        {showForm && (
          <div className="mb-8 rounded-2xl border border-[#8a5a35]/20 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold">
              Create New Shop
            </h2>

            <p className="mt-1 text-sm text-[#241812]/50">
              Add a KLICL shop or customer pickup location.
            </p>

            <form
              onSubmit={handleCreateShop}
              className="mt-6 grid gap-5 md:grid-cols-2"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Shop Code
                </label>

                <input
                  type="text"
                  value={form.code}
                  onChange={(e) =>
                    updateField("code", e.target.value)
                  }
                  placeholder="Example: KLICL-MOS"
                  required
                  className="w-full rounded-xl border border-[#8a5a35]/25 px-4 py-3 uppercase outline-none focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/15"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Shop Name
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    updateField("name", e.target.value)
                  }
                  placeholder="Example: KLICL Kilimanjaro Shop"
                  required
                  className="w-full rounded-xl border border-[#8a5a35]/25 px-4 py-3 outline-none focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/15"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Phone
                </label>

                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) =>
                    updateField("phone", e.target.value)
                  }
                  placeholder="+255..."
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
                  placeholder="shop@klicl.co.tz"
                  className="w-full rounded-xl border border-[#8a5a35]/25 px-4 py-3 outline-none focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/15"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Address
                </label>

                <input
                  type="text"
                  value={form.address}
                  onChange={(e) =>
                    updateField("address", e.target.value)
                  }
                  placeholder="Physical shop address"
                  className="w-full rounded-xl border border-[#8a5a35]/25 px-4 py-3 outline-none focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/15"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  City
                </label>

                <input
                  type="text"
                  value={form.city}
                  onChange={(e) =>
                    updateField("city", e.target.value)
                  }
                  placeholder="Example: Moshi"
                  className="w-full rounded-xl border border-[#8a5a35]/25 px-4 py-3 outline-none focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/15"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Region
                </label>

                <input
                  type="text"
                  value={form.region}
                  onChange={(e) =>
                    updateField("region", e.target.value)
                  }
                  placeholder="Example: Kilimanjaro"
                  className="w-full rounded-xl border border-[#8a5a35]/25 px-4 py-3 outline-none focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/15"
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={creating}
                  className="w-full rounded-xl bg-[#8a5a35] px-5 py-3 font-semibold text-white transition hover:bg-[#241812] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creating ? "Creating Shop..." : "Create Shop"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* SHOPS */}
        <div className="rounded-2xl border border-[#8a5a35]/20 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#8a5a35]/10 px-6 py-5">
            <div>
              <h2 className="text-xl font-bold">
                KLICL Shops
              </h2>

              <p className="mt-1 text-sm text-[#241812]/50">
                {shops.length} shop
                {shops.length === 1 ? "" : "s"} found
              </p>
            </div>

            <button
              type="button"
              onClick={loadShops}
              className="rounded-lg border border-[#8a5a35]/20 px-4 py-2 text-sm font-semibold transition hover:bg-[#f5f1eb]"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="px-6 py-12 text-center text-sm text-[#241812]/50">
              Loading shops...
            </div>
          ) : shops.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="text-4xl">🏪</div>

              <h3 className="mt-4 text-lg font-bold">
                No shops yet
              </h3>

              <p className="mt-2 text-sm text-[#241812]/50">
                Create your first KLICL shop or pickup location.
              </p>

              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="mt-5 rounded-xl bg-[#8a5a35] px-5 py-3 text-sm font-semibold text-white hover:bg-[#241812]"
              >
                + Add First Shop
              </button>
            </div>
          ) : (
            <div className="grid gap-5 p-6 md:grid-cols-2 lg:grid-cols-3">
              {shops.map((shop) => (
                <div
                  key={shop.id}
                  className="rounded-2xl border border-[#8a5a35]/15 p-5 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold">
                        {shop.name}
                      </h3>

                      <p className="mt-1 text-xs font-semibold tracking-wide text-[#8a5a35]">
                        {shop.code}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        shop.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {shop.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="mt-5 space-y-2 text-sm text-[#241812]/65">
                    {shop.address && <p>📍 {shop.address}</p>}

                    {(shop.city || shop.region) && (
                      <p>
                        🌍{" "}
                        {[shop.city, shop.region]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    )}

                    {shop.phone && <p>📞 {shop.phone}</p>}

                    {shop.email && <p>✉️ {shop.email}</p>}
                  </div>

                  <div className="mt-5 border-t border-[#8a5a35]/10 pt-4">
                    <p className="text-xs text-[#241812]/40">
                      Shop ID: #{shop.id}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
