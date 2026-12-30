"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const initialForm = {
  identifier: "",
  password: "",
};

export default function SupplierLogin() {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [supplier, setSupplier] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loggingIn, setLoggingIn] = useState(false);
  const [error, setError] = useState("");

  // Check existing supplier session in the browser.
  useEffect(() => {
    try {
      const savedSupplier = localStorage.getItem("klicl-supplier");
      const savedAuth = localStorage.getItem("klicl-supplier-auth");

      if (savedSupplier) {
        const parsedSupplier = JSON.parse(savedSupplier);
        setSupplier(parsedSupplier);

        if (savedAuth) {
          const parsedAuth = JSON.parse(savedAuth);

          if (
            parsedAuth?.loggedIn &&
            parsedAuth?.supplierId === parsedSupplier?.id
          ) {
            router.replace("/suppliers/dashboard");
            return;
          }
        }
      }
    } catch (err) {
      console.error("Supplier login initialization error:", err);
    } finally {
      setLoading(false);
    }
  }, [router]);

  // Handle form input changes.
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  // Authenticate supplier against the database.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const identifier = form.identifier.trim();
    const password = form.password;

    if (!identifier || !password) {
      setError("Please enter your phone/email and password.");
      return;
    }

    setLoggingIn(true);

    try {
      const response = await fetch("/api/suppliers/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          identifier,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(
          data.message || "Login failed. Please check your credentials."
        );
        return;
      }

      if (!data.user?.supplier?.id) {
        setError("Supplier profile was not returned by the server.");
        return;
      }

      const supplierData = {
        ...data.user.supplier,
        id: `sup-${data.user.supplier.id}`,
        userId: data.user.id,
        email: data.user.email,
        username: data.user.username,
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
          loggedInAt: new Date().toISOString(),
        })
      );

      setSupplier(supplierData);
      router.push("/suppliers/dashboard");
    } catch (err) {
      console.error("Supplier login error:", err);
      setError("Unable to connect. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  // Initial loading screen.
  if (loading) {
    return (
      <main className="min-h-screen bg-[#f5f1eb] flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#8a5a35] border-t-transparent" />
          <p className="text-[#241812]">
            Loading supplier portal...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/images/supplier-portal.jpg')",
          }}
        />

        <div className="absolute inset-0 bg-[#241812]/80" />

        <div className="relative mx-auto max-w-7xl px-6 py-20 md:px-10 lg:px-12">
          <div className="max-w-3xl text-white">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-[#d7b08a]">
              KLICL Supplier Portal
            </p>

            <h1 className="text-4xl font-bold leading-tight md:text-5xl">
              Supplier Login
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-white/80 md:text-lg">
              Sign in to manage your supplier profile, submit supply requests,
              and track your requests with KLICL.
            </p>
          </div>
        </div>
      </section>

      {/* LOGIN SECTION */}
      <section className="px-6 py-14 md:px-10 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            {/* LEFT INFORMATION */}
            <div>
              <span className="inline-flex rounded-full bg-[#8a5a35]/10 px-4 py-2 text-sm font-semibold text-[#8a5a35]">
                Supplier Access
              </span>

              <h2 className="mt-5 text-3xl font-bold md:text-4xl">
                Welcome back, Supplier
              </h2>

              <p className="mt-5 max-w-xl leading-7 text-[#241812]/70">
                Use your registered phone number or email address together
                with your password to access your KLICL Supplier Portal.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  "Manage your supplier profile",
                  "Submit new supply requests",
                  "Track submitted requests",
                  "View your supply information",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#8a5a35] text-sm font-bold text-white">
                      ✓
                    </div>

                    <p className="text-sm font-medium text-[#241812]/80">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* LOGIN CARD */}
            <div className="rounded-3xl border border-[#241812]/10 bg-white p-6 shadow-xl md:p-8">
              <div className="mb-7">
                <h2 className="text-2xl font-bold">Sign in</h2>

                <p className="mt-2 text-sm text-[#241812]/60">
                  Enter your supplier account credentials below.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
                >
                  {error}
                </div>
              )}

              {!supplier && (
                <div className="mb-6 rounded-2xl border border-[#8a5a35]/20 bg-[#8a5a35]/5 p-4">
                  <p className="text-sm leading-6 text-[#241812]/75">
                    If you do not have a supplier account yet, create one
                    before signing in.
                  </p>

                  <Link
                    href="/suppliers"
                    className="mt-3 inline-flex font-semibold text-[#8a5a35] hover:underline"
                  >
                    Create Supplier Account →
                  </Link>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* PHONE OR EMAIL */}
                <div>
                  <label
                    htmlFor="identifier"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Phone Number or Email
                  </label>

                  <input
                    id="identifier"
                    name="identifier"
                    type="text"
                    value={form.identifier}
                    onChange={handleChange}
                    placeholder="e.g. 0712 345 678 or supplier@email.com"
                    className="w-full rounded-2xl border border-[#241812]/15 bg-[#f5f1eb]/40 px-4 py-3.5 outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                    autoComplete="username"
                    required
                  />
                </div>

                {/* PASSWORD */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="block text-sm font-semibold"
                    >
                      Password
                    </label>

                    <Link
                      href="/suppliers/forgot-password"
                      className="text-sm font-semibold text-[#8a5a35] hover:underline"
                    >
                      Forgot Password?
                    </Link>
                  </div>

                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      className="w-full rounded-2xl border border-[#241812]/15 bg-[#f5f1eb]/40 px-4 py-3.5 pr-24 outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                      autoComplete="current-password"
                      required
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((previous) => !previous)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl px-3 py-2 text-sm font-semibold text-[#8a5a35] hover:bg-[#8a5a35]/10"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {/* LOGIN BUTTON */}
                <button
                  type="submit"
                  disabled={loggingIn}
                  className="w-full rounded-2xl bg-[#241812] px-5 py-4 font-semibold text-white transition hover:bg-[#8a5a35] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loggingIn ? "Signing in..." : "Sign In"}
                </button>
              </form>

              {/* REGISTER */}
              <div className="mt-7 border-t border-[#241812]/10 pt-6 text-center">
                <p className="text-sm text-[#241812]/60">
                  Don&apos;t have a supplier account?
                </p>

                <Link
                  href="/suppliers"
                  className="mt-2 inline-block font-bold text-[#8a5a35] hover:underline"
                >
                  Create Supplier Account →
                </Link>
              </div>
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

          <p className="text-white/50">KLICL Supplier Portal</p>
        </div>
      </footer>
    </main>
  );
}