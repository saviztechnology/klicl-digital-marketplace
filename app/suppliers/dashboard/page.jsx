
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SupplierDashboard() {
  const router = useRouter();

  const [supplier, setSupplier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  // Verify the real server session before showing the dashboard.
  const checkSupplierSession = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/me", {
        method: "GET",
        cache: "no-store",
        credentials: "include",
      });

      const data = await response.json();

      if (
        !response.ok ||
        !data.success ||
        data.user?.role !== "SUPPLIER" ||
        !data.user?.supplierProfile
      ) {
        localStorage.removeItem("klicl-supplier-auth");
        localStorage.removeItem("klicl-supplier");
        router.replace("/suppliers/login");
        return;
      }

      const profile = data.user.supplierProfile;

      const supplierData = {
        ...profile,
        id: `sup-${profile.id}`,
        userId: data.user.id,
        email: data.user.email,
        username: data.user.username,
        role: data.user.role,
      };

      localStorage.setItem(
        "klicl-supplier",
        JSON.stringify(supplierData)
      );

      localStorage.setItem(
        "klicl-supplier-auth",
        JSON.stringify({
          supplierId: supplierData.id,
          loggedIn: true,
        })
      );

      setSupplier(supplierData);
      setLoading(false);
    } catch (error) {
      console.error("Supplier session verification failed:", error);
      router.replace("/suppliers/login");
    }
  }, [router]);

  useEffect(() => {
    let cancelled = false;

    async function verifySession() {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          cache: "no-store",
          credentials: "include",
        });

        const data = await response.json();

        if (cancelled) return;

        if (
          !response.ok ||
          !data.success ||
          data.user?.role !== "SUPPLIER" ||
          !data.user?.supplierProfile
        ) {
          localStorage.removeItem("klicl-supplier-auth");
          localStorage.removeItem("klicl-supplier");
          router.replace("/suppliers/login");
          return;
        }

        const profile = data.user.supplierProfile;

        const supplierData = {
          ...profile,
          id: `sup-${profile.id}`,
          userId: data.user.id,
          email: data.user.email,
          username: data.user.username,
          role: data.user.role,
        };

        localStorage.setItem(
          "klicl-supplier",
          JSON.stringify(supplierData)
        );

        localStorage.setItem(
          "klicl-supplier-auth",
          JSON.stringify({
            supplierId: supplierData.id,
            loggedIn: true,
          })
        );

        setSupplier(supplierData);
        setLoading(false);
      } catch (error) {
        console.error("Supplier session verification failed:", error);

        if (!cancelled) {
          router.replace("/suppliers/login");
        }
      }
    }

    verifySession();

    return () => {
      cancelled = true;
    };
  }, [router]);

  // Log out from the server and clear the local supplier data.
  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Server logout failed.");
      }
    } catch (error) {
      console.error("Supplier logout error:", error);
    } finally {
      localStorage.removeItem("klicl-supplier-auth");
      localStorage.removeItem("klicl-supplier");
      router.replace("/suppliers/login");
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f1eb]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#8a5a35] border-t-transparent" />
          <p className="text-[#241812]">
            Verifying supplier session...
          </p>
        </div>
      </main>
    );
  }

  if (!supplier) {
    return null;
  }

  const materials = Array.isArray(supplier.supplyTypes)
    ? supplier.supplyTypes
    : supplier.supplyType
      ? [supplier.supplyType]
      : [];

  const displayMaterials = materials.map((material) => {
    if (material === "Other" && supplier.otherSupplyType) {
      return supplier.otherSupplyType;
    }

    return material;
  });

  const cards = [
    {
      icon: "👤",
      title: "Supplier Profile",
      description: "View and manage your supplier account information.",
      href: "/suppliers/profile",
      action: "View Profile",
    },
    {
      icon: "📦",
      title: "My Supply",
      description: "Review the materials registered under your account.",
      href: "/suppliers/profile",
      action: "View Supply",
    },
    {
      icon: "📝",
      title: "Supply Request",
      description: "Submit information about materials you can supply to KLICL.",
      href: "/suppliers/supply-request",
      action: "Submit Request",
    },
    {
      icon: "📋",
      title: "My Requests",
      description: "View and track your submitted supply requests.",
      href: "/suppliers/requests",
      action: "View Requests",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      {/* HEADER */}
      <header className="border-b border-[#241812]/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-5 md:px-10 lg:px-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8a5a35]">
              KLICL
            </p>
            <h1 className="text-xl font-bold">
              Supplier Portal
            </h1>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-xl bg-[#241812] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#8a5a35] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <section className="px-6 py-10 md:px-10 md:py-14 lg:px-12">
        <div className="mx-auto max-w-7xl">
          {/* WELCOME */}
          <div className="rounded-3xl bg-[#241812] p-7 text-white md:p-10">
            <p className="text-sm font-semibold text-[#d7b08a]">
              Supplier Dashboard
            </p>

            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
              Welcome, {supplier.fullName || supplier.businessName || "Supplier"}
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70 md:text-base">
              Manage your supplier profile, review your registered
              materials, and submit supply requests to KLICL.
            </p>
          </div>

          {/* ACCOUNT SUMMARY */}
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-[#241812]/10 bg-white p-6">
              <p className="text-sm text-[#241812]/60">
                Business Name
              </p>

              <p className="mt-2 text-xl font-bold">
                {supplier.businessName || "Not provided"}
              </p>
            </div>

            <div className="rounded-2xl border border-[#241812]/10 bg-white p-6">
              <p className="text-sm text-[#241812]/60">
                Supplier Account ID
              </p>

              <p className="mt-2 break-all text-xl font-bold">
                {supplier.id}
              </p>
            </div>
          </div>

          {/* DASHBOARD MENU */}
          <div className="mt-12">
            <div>
              <p className="text-sm font-semibold text-[#8a5a35]">
                Your Workspace
              </p>

              <h3 className="mt-2 text-2xl font-bold">
                Manage Your Account
              </h3>

              <p className="mt-2 text-sm leading-6 text-[#241812]/60">
                Select an option below to continue.
              </p>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {cards.map((card) => (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group flex min-h-64 flex-col rounded-2xl border border-[#241812]/10 bg-white p-6 transition hover:-translate-y-1 hover:border-[#8a5a35]/40 hover:shadow-lg"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8a5a35]/10 text-2xl">
                    {card.icon}
                  </div>

                  <h4 className="mt-5 text-lg font-bold">
                    {card.title}
                  </h4>

                  <p className="mt-2 flex-1 text-sm leading-6 text-[#241812]/60">
                    {card.description}
                  </p>

                  <span className="mt-5 inline-block text-sm font-bold text-[#8a5a35] group-hover:underline">
                    {card.action} →
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* REGISTERED SUPPLY */}
          <div className="mt-10 rounded-3xl border border-[#241812]/10 bg-white p-6 shadow-sm md:p-8">
            <p className="text-sm font-semibold text-[#8a5a35]">
              Registered Supply
            </p>

            <h3 className="mt-2 text-2xl font-bold">
              Materials You Supply
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#241812]/60">
              These are the materials registered under your supplier account.
            </p>

            {displayMaterials.length > 0 ? (
              <div className="mt-6 flex flex-wrap gap-3">
                {displayMaterials.map((material, index) => (
                  <span
                    key={`${material}-${index}`}
                    className="rounded-full bg-[#8a5a35]/10 px-4 py-2 text-sm font-semibold text-[#8a5a35]"
                  >
                    {material}
                  </span>
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl bg-[#f5f1eb] p-5 text-sm text-[#241812]/60">
                No supply materials have been registered yet.
              </div>
            )}
          </div>

          {/* CONTACT KLICL */}
          <div className="mt-10 rounded-3xl bg-[#241812] p-7 text-white md:p-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold text-[#d7b08a]">
                  Need Assistance?
                </p>

                <h3 className="mt-2 text-2xl font-bold">
                  Contact KLICL Supplier Support
                </h3>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
                  If you have questions about supplying hides, skins,
                  or your supply requests, contact KLICL directly.
                </p>
              </div>

              <a
                href="https://wa.me/255736389389"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#8a5a35] px-6 py-3 font-semibold text-white transition hover:bg-white hover:text-[#241812]"
              >
                Contact KLICL
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#241812]/10 bg-[#241812] px-6 py-8 text-white md:px-10 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-sm md:flex-row md:items-center md:justify-between">
          <p className="text-white/70">
            © {new Date().getFullYear()} KILIMANJARO INTERNATIONAL LEATHER
            INDUSTRIES CO. LTD
          </p>

          <p className="text-white/50">
            KLICL Supplier Portal
          </p>
        </div>
      </footer>
    </main>
  );
}
