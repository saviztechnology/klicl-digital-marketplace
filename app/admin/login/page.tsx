
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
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
        setError(data.message || "Login failed");
        return;
      }

      const allowedRoles = ["ADMIN", "HEAD_OF_SALES"];

      if (!allowedRoles.includes(data.user.role)) {
        setError(
          "You are not authorized to access this management panel."
        );
        return;
      }

      localStorage.setItem(
        "klicl-admin-user",
        JSON.stringify(data.user)
      );

      router.push("/admin");
    } catch (error) {
      console.error("Admin login error:", error);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl border border-[#8a5a35]/15 overflow-hidden">
          <div className="bg-[#241812] px-8 py-8 text-center">
            <h1 className="text-2xl font-bold text-white">
              KLICL Management
            </h1>

            <p className="text-white/70 text-sm mt-2">
              Digital Marketplace Management System
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-8 space-y-5"
          >
            <div>
              <label className="block text-sm font-semibold text-[#241812] mb-2">
                Email or Username
              </label>

              <input
                type="text"
                value={identifier}
                onChange={(event) =>
                  setIdentifier(event.target.value)
                }
                placeholder="admin@klicl.co.tz"
                className="w-full rounded-xl border border-[#8a5a35]/30 px-4 py-3 outline-none focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#241812] mb-2">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#8a5a35]/30 px-4 py-3 outline-none focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                required
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#8a5a35] hover:bg-[#241812] text-white font-semibold py-3 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-[#241812]/50 mt-6">
          KILIMANJARO INTERNATIONAL LEATHER INDUSTRIES CO. LTD
        </p>
      </div>
    </main>
  );
}
