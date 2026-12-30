
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function OrganizationLoginPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    login: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");

    if (loading) return;

    if (!form.login.trim() || !form.password) {
      setError("Please enter your email/phone and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/organizations/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          login: form.login.trim(),
          password: form.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Incorrect email/phone or password."
        );
      }

      router.replace("/organizations/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err.message || "Something went wrong while logging in."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f1eb]">
      <section className="relative overflow-hidden bg-[#241812] px-6 py-14 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('/images/organization-portal.jpg')",
          }}
        />

        <div className="absolute inset-0 bg-[#241812]/75" />

        <div className="relative mx-auto max-w-5xl">
          <img
            src="/klicl-logo.png"
            alt="KLICL Logo"
            className="h-16 w-auto object-contain"
          />

          <div className="mt-10">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#c9a27e]">
              Organization Portal
            </p>

            <h1 className="mt-2 text-4xl font-bold md:text-5xl">
              Welcome Back
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">
              Login to manage your organization, submit requests and
              track your communication with KLICL.
            </p>
          </div>
        </div>
      </section>

      <section className="px-6 py-14">
        <div className="mx-auto max-w-md">
          <div className="rounded-3xl bg-white p-7 shadow-sm md:p-9">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                Account Login
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#241812]">
                Organization Sign In
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#6b5548]">
                Use the email or phone number you registered with.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-7 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#241812]">
                  Email or Phone
                </label>

                <input
                  required
                  type="text"
                  name="login"
                  value={form.login}
                  onChange={handleChange}
                  placeholder="Email or phone number"
                  autoComplete="username"
                  className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none transition focus:border-[#8a5a35]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#241812]">
                  Password
                </label>

                <input
                  required
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Your password"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none transition focus:border-[#8a5a35]"
                />
              </div>

              <div className="text-right">
                <Link
                  href="/organizations/forgot-password"
                  className="text-sm font-semibold text-[#8a5a35] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#241812] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#8a5a35] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? "Signing In..."
                  : "Login to Organization Portal →"}
              </button>
            </form>

            <div className="mt-7 border-t border-[#241812]/10 pt-6 text-center">
              <p className="text-sm text-[#6b5548]">
                Don't have an account?
              </p>

              <Link
                href="/organizations"
                className="mt-2 inline-block text-sm font-bold text-[#8a5a35] hover:underline"
              >
                Register Your Organization
              </Link>
            </div>

            <div className="mt-7 rounded-2xl bg-[#f5f1eb] p-4">
              <p className="text-xs leading-5 text-[#6b5548]">
                Your login credentials are securely verified by the
                KLICL server. Your session is protected using a
                secure HTTP-only cookie.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
