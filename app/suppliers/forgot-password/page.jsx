"use client";

import { useState } from "react";
import Link from "next/link";

export default function SupplierForgotPassword() {
  const [identifier, setIdentifier] = useState("");
  const [step, setStep] = useState("verify");
  const [supplier, setSupplier] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleVerify = (e) => {
    e.preventDefault();

    setError("");

    if (!identifier.trim()) {
      setError("Please enter your phone number or email.");
      return;
    }

    try {
      const savedSupplier = localStorage.getItem("klicl-supplier");

      if (!savedSupplier) {
        setError(
          "No supplier account was found. Please create a supplier account first."
        );
        return;
      }

      const parsedSupplier = JSON.parse(savedSupplier);

      const input = identifier.trim().toLowerCase();

      const emailMatch =
        (parsedSupplier.email || "").trim().toLowerCase() === input;

      const normalizePhone = (value = "") =>
        value.replace(/\s+/g, "").replace(/-/g, "");

      const phoneMatch =
        normalizePhone(parsedSupplier.phone || "") ===
        normalizePhone(identifier);

      if (!emailMatch && !phoneMatch) {
        setError(
          "The phone number or email does not match the supplier account."
        );
        return;
      }

      setSupplier(parsedSupplier);
      setStep("reset");
    } catch (err) {
      console.error("Forgot password verification error:", err);
      setError("Unable to verify your supplier account.");
    }
  };

  const handleReset = (e) => {
    e.preventDefault();

    setError("");

    if (newPassword.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const savedSupplier = localStorage.getItem("klicl-supplier");

      if (!savedSupplier) {
        setError("Supplier account could not be found.");
        return;
      }

      const parsedSupplier = JSON.parse(savedSupplier);

      if (!supplier || parsedSupplier.id !== supplier.id) {
        setError("Supplier account verification failed.");
        return;
      }

      const updatedSupplier = {
        ...parsedSupplier,
        password: newPassword,
        updatedAt: new Date().toISOString(),
      };

      localStorage.setItem(
        "klicl-supplier",
        JSON.stringify(updatedSupplier)
      );

      /*
       * Remove old login session.
       * Supplier must login again using the new password.
       */
      localStorage.removeItem("klicl-supplier-auth");

      setStep("success");
    } catch (err) {
      console.error("Password reset error:", err);
      setError("Something went wrong while resetting your password.");
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      {/* HEADER */}
      <header className="border-b border-[#241812]/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-10 lg:px-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8a5a35]">
              KLICL
            </p>

            <h1 className="text-xl font-bold">
              Supplier Portal
            </h1>
          </div>

          <Link
            href="/suppliers/login"
            className="rounded-xl border border-[#241812]/15 px-4 py-2 text-sm font-semibold transition hover:border-[#8a5a35] hover:bg-[#8a5a35] hover:text-white"
          >
            Back to Login
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/images/supplier-portal.jpg')",
          }}
        />

        <div className="absolute inset-0 bg-[#241812]/80" />

        <div className="relative mx-auto max-w-7xl px-6 py-16 md:px-10 lg:px-12">
          <div className="max-w-3xl text-white">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#d7b08a]">
              Supplier Account
            </p>

            <h2 className="text-3xl font-bold md:text-5xl">
              Reset Your Password
            </h2>

            <p className="mt-4 max-w-2xl text-white/80">
              Recover access to your KLICL Supplier Portal account.
            </p>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <section className="px-6 py-14 md:px-10 lg:px-12">
        <div className="mx-auto max-w-xl">
          {/* STEP 1 */}
          {step === "verify" && (
            <div className="rounded-3xl border border-[#241812]/10 bg-white p-6 shadow-xl md:p-8">
              <div className="mb-7">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8a5a35]/10 text-xl">
                  🔐
                </div>

                <h3 className="text-2xl font-bold">
                  Find Your Account
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#241812]/60">
                  Enter the phone number or email address associated with
                  your supplier account.
                </p>
              </div>

              {error && (
                <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleVerify} className="space-y-5">
                <div>
                  <label
                    htmlFor="identifier"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Phone Number or Email
                  </label>

                  <input
                    id="identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      setError("");
                    }}
                    placeholder="Enter phone number or email"
                    className="w-full rounded-2xl border border-[#241812]/15 bg-[#f5f1eb]/40 px-4 py-3.5 outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                    autoComplete="username"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-2xl bg-[#241812] px-5 py-4 font-semibold text-white transition hover:bg-[#8a5a35]"
                >
                  Verify Account
                </button>
              </form>

              <div className="mt-7 border-t border-[#241812]/10 pt-6 text-center">
                <p className="text-sm text-[#241812]/60">
                  Remember your password?
                </p>

                <Link
                  href="/suppliers/login"
                  className="mt-2 inline-block font-bold text-[#8a5a35] hover:underline"
                >
                  Back to Login →
                </Link>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === "reset" && supplier && (
            <div className="rounded-3xl border border-[#241812]/10 bg-white p-6 shadow-xl md:p-8">
              <div className="mb-7">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8a5a35]/10 text-xl">
                  🔑
                </div>

                <h3 className="text-2xl font-bold">
                  Create New Password
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#241812]/60">
                  Account verified for{" "}
                  <span className="font-semibold text-[#241812]">
                    {supplier.businessName || supplier.fullName}
                  </span>
                  .
                </p>
              </div>

              {error && (
                <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleReset} className="space-y-5">
                {/* NEW PASSWORD */}
                <div>
                  <label
                    htmlFor="newPassword"
                    className="mb-2 block text-sm font-semibold"
                  >
                    New Password
                  </label>

                  <div className="relative">
                    <input
                      id="newPassword"
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        setError("");
                      }}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-2xl border border-[#241812]/15 bg-[#f5f1eb]/40 px-4 py-3.5 pr-24 outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                      autoComplete="new-password"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword((prev) => !prev)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl px-3 py-2 text-sm font-semibold text-[#8a5a35] hover:bg-[#8a5a35]/10"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {/* CONFIRM PASSWORD */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Confirm New Password
                  </label>

                  <input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Re-enter your new password"
                    className="w-full rounded-2xl border border-[#241812]/15 bg-[#f5f1eb]/40 px-4 py-3.5 outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                    autoComplete="new-password"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-2xl bg-[#241812] px-5 py-4 font-semibold text-white transition hover:bg-[#8a5a35]"
                >
                  Reset Password
                </button>
              </form>
            </div>
          )}

          {/* SUCCESS */}
          {step === "success" && (
            <div className="rounded-3xl border border-green-200 bg-white p-8 text-center shadow-xl md:p-10">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-2xl text-green-700">
                ✓
              </div>

              <h3 className="mt-6 text-2xl font-bold">
                Password Reset Successfully
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#241812]/60">
                Your supplier password has been updated. Please login again
                using your new password.
              </p>

              <Link
                href="/suppliers/login"
                className="mt-7 inline-flex rounded-xl bg-[#241812] px-6 py-3 font-semibold text-white transition hover:bg-[#8a5a35]"
              >
                Go to Supplier Login
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#241812]/10 bg-[#241812] px-6 py-8 text-white">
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