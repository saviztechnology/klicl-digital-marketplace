"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function StaffLoginPage() {
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Login failed.");
      }

      const user = data.user;

      if (
        user.role !== "SHOP_STAFF" &&
        user.role !== "SHOP_MANAGER" &&
        user.role !== "HEAD_OF_SALES"
      ) {
        throw new Error(
          "This account is not authorized to access the staff portal."
        );
      }

      router.replace("/staff/orders");
      router.refresh();
    } catch (err) {
      console.error("STAFF LOGIN ERROR:", err);

      setError(
        err.message ||
          "Unable to sign in. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] px-4 py-8 text-[#241812]">
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center">
        <div className="w-full max-w-md">
          <div className="mb-6 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#8a5a35]">
              KLICL Staff
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-tight">
              Staff Portal
            </h1>

            <p className="mt-2 text-sm text-[#6f6259]">
              Sign in to manage shop orders and customer fulfillment.
            </p>
          </div>

          <div className="rounded-3xl border border-[#ddd3ca] bg-white p-6 shadow-sm sm:p-8">
            {error && (
              <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-[0.12em] text-[#8a5a35]">
                  Email or Username
                </label>

                <input
                  type="text"
                  value={identifier}
                  onChange={(event) =>
                    setIdentifier(event.target.value)
                  }
                  placeholder="Enter email or username"
                  autoComplete="username"
                  required
                  className="w-full rounded-2xl border border-[#d8cec4] bg-[#faf8f5] px-4 py-3.5 text-sm outline-none transition focus:border-[#8a5a35] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-[0.12em] text-[#8a5a35]">
                  Password
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  placeholder="Enter password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-2xl border border-[#d8cec4] bg-[#faf8f5] px-4 py-3.5 text-sm outline-none transition focus:border-[#8a5a35] focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-2xl bg-[#241812] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#3a2920] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="mt-6 border-t border-[#eee7e1] pt-5 text-center">
              <p className="text-xs text-[#8a7b70]">
                KLICL Digital Marketplace
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}