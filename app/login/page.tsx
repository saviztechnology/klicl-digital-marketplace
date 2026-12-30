
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setError("");

    if (!identifier.trim() || !password) {
      setError("Please enter your email/username and password.");
      return;
    }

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
        throw new Error(data.message || "Invalid login credentials.");
      }

      // Refresh homepage with the new authenticated session.
      router.replace("/");
      router.refresh();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] flex flex-col">

      {/* HEADER */}
      <header className="bg-[#241812] px-6 py-5">
        <div className="mx-auto max-w-7xl flex items-center justify-between">

          <Link href="/" className="flex items-center">
            <img
              src="/klicl-logo.png"
              alt="KLICL Logo"
              className="h-14 w-auto object-contain"
            />
          </Link>

          <Link
            href="/"
            className="text-sm font-semibold text-white/80 hover:text-white"
          >
            Back to Home
          </Link>

        </div>
      </header>

      {/* LOGIN CONTENT */}
      <section className="flex flex-1 items-center justify-center px-5 py-14">

        <div className="w-full max-w-md">

          <div className="rounded-2xl bg-white p-7 shadow-xl sm:p-10">

            {/* TITLE */}
            <div className="mb-8 text-center">

              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#8a5a35]">
                KILIMANJARO INTERNATIONAL
              </p>

              <h1 className="mt-3 text-3xl font-bold text-[#241812]">
                Welcome Back
              </h1>

              <p className="mt-3 text-sm leading-6 text-[#6b5548]">
                Sign in to access your KLICL Marketplace account.
              </p>

            </div>

            {/* FORM */}
            <form onSubmit={handleLogin} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#241812]">
                  Email or Username
                </label>

                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter your email or username"
                  autoComplete="username"
                  className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3.5 text-sm text-[#241812] outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#241812]">
                  Password
                </label>

                <div className="relative">

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3.5 pr-20 text-sm text-[#241812] outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                    disabled={loading}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#8a5a35]"
                  >
                    {showPassword ? "HIDE" : "SHOW"}
                  </button>

                </div>
              </div>

              {/* ERROR */}
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#241812] px-5 py-4 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-[#8a5a35] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing In..." : "Sign In"}
              </button>

            </form>

          </div>

          <p className="mt-6 text-center text-xs text-[#8a7567]">
            KLICL Digital Marketplace · Ngozi Zetu, Bidhaa Zetu
          </p>

        </div>

      </section>

    </main>
  );
}
