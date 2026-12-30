
"use client";

import { useState } from "react";
import Link from "next/link";

const organizationTypes = [
  "School",
  "College / Institute",
  "NGO",
  "Company",
  "Government Institution",
  "Other",
];

const requirements = [
  "School Shoes",
  "Safety Shoes",
  "Military / Defence Shoes",
  "Civilian Shoes",
  "Leather",
  "Leather Articles",
  "Custom Manufacturing",
  "Bulk Supply",
  "Other",
];

export default function OrganizationsPage() {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    organizationName: "",
    organizationType: "",
    region: "",
    district: "",
    address: "",
    contactPerson: "",
    phone: "",
    whatsapp: "",
    email: "",
    password: "",
    confirmPassword: "",
    requirement: "",
    quantity: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [organizationId, setOrganizationId] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  };

  const handleRegister = async (event) => {
    event.preventDefault();

    setError("");

    if (loading) return;

    if (
      !form.organizationName.trim() ||
      !form.organizationType ||
      !form.region.trim() ||
      !form.district.trim() ||
      !form.address.trim() ||
      !form.contactPerson.trim() ||
      !form.phone.trim() ||
      !form.email.trim() ||
      !form.password
    ) {
      setError(
        "Please fill in all required fields, including email and password."
      );
      return;
    }

    if (form.password.length < 12) {
      setError("Password must contain at least 12 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (
      form.quantity.trim() &&
      (!Number.isInteger(Number(form.quantity)) ||
        Number(form.quantity) < 1)
    ) {
      setError("Quantity must be a whole number greater than zero.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/organizations/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          organizationName: form.organizationName.trim(),
          organizationType: form.organizationType,
          region: form.region.trim(),
          district: form.district.trim(),
          address: form.address.trim(),
          contactPerson: form.contactPerson.trim(),
          phone: form.phone.trim(),
          whatsapp: form.whatsapp.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          confirmPassword: form.confirmPassword,
          requirement: form.requirement,
          quantity: form.quantity.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Registration failed. Please try again."
        );
      }

      if (!data.organization?.id) {
        throw new Error(
          "Registration response was incomplete. Please contact support before trying again."
        );
      }

      setOrganizationId(data.organization.id);
      setSuccess(true);

      setForm((current) => ({
        ...current,
        password: "",
        confirmPassword: "",
      }));
    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <main className="min-h-screen bg-[#f5f1eb]">
        <section className="bg-[#241812] px-6 py-12 text-white">
          <div className="mx-auto max-w-4xl">
            <img
              src="/klicl-logo.png"
              alt="KLICL Logo"
              className="h-16 w-auto object-contain"
            />

            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.3em] text-[#c9a27e]">
              Organization Portal
            </p>

            <h1 className="mt-2 text-3xl font-bold md:text-4xl">
              Registration Successful
            </h1>
          </div>
        </section>

        <section className="px-6 py-14">
          <div className="mx-auto max-w-2xl">
            <div className="rounded-3xl bg-white p-8 text-center shadow-sm md:p-10">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-600">
                ✓
              </div>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                Account Created
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#241812]">
                Welcome to KLICL
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#6b5548]">
                Your organization account has been created successfully.
                You can now use your email and password to access the
                Organization Portal.
              </p>

              <div className="mt-7 rounded-2xl bg-[#f5f1eb] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8a5a35]">
                  Organization ID
                </p>

                <p className="mt-2 break-all text-xl font-bold tracking-wide text-[#241812]">
                  {organizationId}
                </p>
              </div>

              <div className="mt-7">
                <Link
                  href="/organizations/login"
                  className="inline-block w-full rounded-xl bg-[#241812] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#8a5a35]"
                >
                  Login to Your Account
                </Link>
              </div>

              <p className="mt-6 text-xs leading-5 text-[#8a7568]">
                Keep your email and password safe. You will use them to
                access your organization account.
              </p>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb]">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#241812] px-6 py-16 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('/images/organization-portal.jpg')",
          }}
        />

        <div className="absolute inset-0 bg-[#241812]/70" />

        <div className="relative mx-auto max-w-7xl">
          <img
            src="/klicl-logo.png"
            alt="KLICL Logo"
            className="h-16 w-auto object-contain"
          />

          <div className="mt-12 max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#c9a27e]">
              Organization Portal
            </p>

            <h1 className="mt-3 text-4xl font-bold md:text-5xl">
              Work with KLICL
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/70 md:text-base">
              Register your organization to request products, bulk
              supply, leather, footwear and custom manufacturing
              services from KLICL.
            </p>
          </div>
        </div>
      </section>

      {/* FORM */}
      <section className="px-6 py-14">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-3xl bg-white p-6 shadow-sm md:p-10">
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                Create Account
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#241812]">
                Organization Registration
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#6b5548]">
                Create an account so your organization can return to
                the portal and track requests.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-8">
              {/* ORGANIZATION */}
              <div>
                <h3 className="text-lg font-bold text-[#241812]">
                  Organization Information
                </h3>

                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-[#241812]">
                      Organization Name *
                    </label>

                    <input
                      required
                      name="organizationName"
                      value={form.organizationName}
                      onChange={handleChange}
                      placeholder="e.g. Kilimanjaro Secondary School"
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none transition focus:border-[#8a5a35]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#241812]">
                      Organization Type *
                    </label>

                    <select
                      required
                      name="organizationType"
                      value={form.organizationType}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-[#241812]/15 bg-white px-4 py-3 outline-none focus:border-[#8a5a35]"
                    >
                      <option value="">
                        Select organization type
                      </option>

                      {organizationTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#241812]">
                      Region *
                    </label>

                    <input
                      required
                      name="region"
                      value={form.region}
                      onChange={handleChange}
                      placeholder="e.g. Kilimanjaro"
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none focus:border-[#8a5a35]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#241812]">
                      District *
                    </label>

                    <input
                      required
                      name="district"
                      value={form.district}
                      onChange={handleChange}
                      placeholder="e.g. Moshi Municipal"
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none focus:border-[#8a5a35]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#241812]">
                      Physical Address *
                    </label>

                    <input
                      required
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      placeholder="Physical location"
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none focus:border-[#8a5a35]"
                    />
                  </div>
                </div>
              </div>

              {/* CONTACT */}
              <div className="border-t border-[#241812]/10 pt-8">
                <h3 className="text-lg font-bold text-[#241812]">
                  Contact Information
                </h3>

                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#241812]">
                      Contact Person *
                    </label>

                    <input
                      required
                      name="contactPerson"
                      value={form.contactPerson}
                      onChange={handleChange}
                      placeholder="Full name"
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none focus:border-[#8a5a35]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#241812]">
                      Phone *
                    </label>

                    <input
                      required
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+255..."
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none focus:border-[#8a5a35]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#241812]">
                      WhatsApp
                    </label>

                    <input
                      type="tel"
                      name="whatsapp"
                      value={form.whatsapp}
                      onChange={handleChange}
                      placeholder="+255..."
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none focus:border-[#8a5a35]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#241812]">
                      Email *
                    </label>

                    <input
                      required
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="organization@example.com"
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none focus:border-[#8a5a35]"
                    />
                  </div>
                </div>
              </div>

              {/* PASSWORD */}
              <div className="border-t border-[#241812]/10 pt-8">
                <h3 className="text-lg font-bold text-[#241812]">
                  Login Security
                </h3>

                <p className="mt-2 text-sm text-[#6b5548]">
                  You will use these credentials whenever you want to
                  access your Organization Portal.
                </p>

                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#241812]">
                      Password *
                    </label>

                    <input
                      required
                      type="password"
                      minLength={12}
                      autoComplete="new-password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Minimum 12 characters"
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none focus:border-[#8a5a35]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#241812]">
                      Confirm Password *
                    </label>

                    <input
                      required
                      type="password"
                      minLength={12}
                      autoComplete="new-password"
                      name="confirmPassword"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      placeholder="Repeat password"
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none focus:border-[#8a5a35]"
                    />
                  </div>
                </div>
              </div>

              {/* REQUIREMENT */}
              <div className="border-t border-[#241812]/10 pt-8">
                <h3 className="text-lg font-bold text-[#241812]">
                  Business Requirement
                </h3>

                <div className="mt-5 grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#241812]">
                      What are you looking for?
                    </label>

                    <select
                      name="requirement"
                      value={form.requirement}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-[#241812]/15 bg-white px-4 py-3 outline-none focus:border-[#8a5a35]"
                    >
                      <option value="">
                        Select requirement
                      </option>

                      {requirements.map((requirement) => (
                        <option key={requirement} value={requirement}>
                          {requirement}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#241812]">
                      Estimated Quantity (pairs / items)
                    </label>

                    <input
                      type="number"
                      min="1"
                      step="1"
                      name="quantity"
                      value={form.quantity}
                      onChange={handleChange}
                      placeholder="e.g. 500"
                      className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none focus:border-[#8a5a35]"
                    />
                  </div>
                </div>
              </div>

              {/* SUBMIT */}
              <div className="border-t border-[#241812]/10 pt-8">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#241812] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#8a5a35] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading
                    ? "Creating Account..."
                    : "Create Organization Account →"}
                </button>

                <p className="mt-4 text-center text-xs text-[#8a7568]">
                  Already have an organization account?{" "}
                  <Link
                    href="/organizations/login"
                    className="font-bold text-[#8a5a35] hover:underline"
                  >
                    Login here
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
