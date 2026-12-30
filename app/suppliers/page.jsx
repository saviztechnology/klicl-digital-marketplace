
"use client";

import { useState } from "react";
import Link from "next/link";

const supplyTypes = [
  "Cow Hides",
  "Goat Skins",
  "Sheep Skins",
  "Other",
];

const initialForm = {
  fullName: "",
  businessName: "",
  phone: "",
  whatsapp: "",
  email: "",
  region: "",
  district: "",
  password: "",
  confirmPassword: "",
  supplyTypes: [],
  otherSupplyType: "",
  additionalInfo: "",
};

export default function SupplierPortal() {
  const [submitted, setSubmitted] = useState(false);
  const [supplierId, setSupplierId] = useState("");
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errorMessage) setErrorMessage("");
  };

  const handleSupplyTypeChange = (type) => {
    setForm((prev) => {
      const alreadySelected = prev.supplyTypes.includes(type);

      return {
        ...prev,
        supplyTypes: alreadySelected
          ? prev.supplyTypes.filter((item) => item !== type)
          : [...prev.supplyTypes, type],
      };
    });

    if (errorMessage) setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!form.fullName.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    if (!form.phone.trim()) {
      setErrorMessage("Please enter your phone number.");
      return;
    }

    if (!form.region.trim()) {
      setErrorMessage("Please enter your region.");
      return;
    }

    if (!form.district.trim()) {
      setErrorMessage("Please enter your district.");
      return;
    }

    if (form.email.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (form.password.length < 6) {
      setErrorMessage("Password must be at least 6 characters long.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if (form.supplyTypes.length === 0) {
      setErrorMessage("Please select at least one material you supply.");
      return;
    }

    if (
      form.supplyTypes.includes("Other") &&
      !form.otherSupplyType.trim()
    ) {
      setErrorMessage("Please specify the other material.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/suppliers/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          businessName: form.businessName.trim(),
          phone: form.phone.trim(),
          whatsapp: form.whatsapp.trim(),
          email: form.email.trim(),
          region: form.region.trim(),
          district: form.district.trim(),
          password: form.password,
          confirmPassword: form.confirmPassword,
          supplyTypes: form.supplyTypes,
          otherSupplyType: form.otherSupplyType.trim(),
          additionalInfo: form.additionalInfo.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(
          data.message || "Registration failed. Please try again."
        );
        return;
      }

      if (!data.supplier?.id) {
        setErrorMessage(
          "Registration response did not contain a supplier ID. Please contact the administrator."
        );
        return;
      }

      // ID halisi iliyotengenezwa na PostgreSQL.
      setSupplierId(`SUP-${data.supplier.id}`);
      setSubmitted(true);
    } catch (error) {
      console.error("Supplier registration failed:", error);
      setErrorMessage(
        "Unable to connect to the server. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
        <section className="relative overflow-hidden">
          <img
            src="/images/supplier-portal.jpg"
            alt="KLICL Supplier Portal"
            className="h-[300px] w-full object-cover md:h-[420px]"
          />
          <div className="absolute inset-0 bg-[#241812]/70" />
          <div className="absolute inset-0 flex items-center">
            <div className="mx-auto w-full max-w-7xl px-6">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#d9b38c]">
                KLICL Supplier Portal
              </p>
              <h1 className="mt-3 max-w-3xl text-4xl font-bold text-white md:text-6xl">
                Registration Complete
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-white/75 md:text-base">
                Your supplier account has been created successfully.
              </p>
            </div>
          </div>
        </section>

        <section className="px-6 py-12 md:py-16">
          <div className="mx-auto max-w-2xl">
            <div className="rounded-[2rem] bg-white p-8 text-center shadow-xl md:p-12">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl">
                ✓
              </div>

              <h2 className="mt-6 text-3xl font-bold">
                Welcome to KLICL Supplier Portal
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#6b5548]">
                Your account has been created successfully. Please sign in
                using the phone number or email address you registered with.
              </p>

              <div className="mx-auto mt-6 max-w-sm rounded-2xl bg-[#f5f1eb] p-5">
                <p className="text-xs uppercase tracking-wider text-[#8a5a35]">
                  Supplier ID
                </p>
                <p className="mt-2 text-xl font-bold">{supplierId}</p>
              </div>

              <div className="mt-8">
                <Link
                  href="/suppliers/login"
                  className="block w-full rounded-xl bg-[#241812] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#8a5a35]"
                >
                  Sign In to Supplier Portal →
                </Link>
              </div>

              <div className="mt-5">
                <Link
                  href="/"
                  className="text-sm font-semibold text-[#8a5a35] hover:underline"
                >
                  Back to Website
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      <section className="relative overflow-hidden">
        <img
          src="/images/supplier-portal.jpg"
          alt="KLICL Supplier Portal"
          className="h-[300px] w-full object-cover md:h-[420px]"
        />

        <div className="absolute inset-0 bg-[#241812]/70" />

        <div className="absolute inset-0 flex items-center">
          <div className="mx-auto w-full max-w-7xl px-6">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#d9b38c]">
              KLICL Supplier Portal
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-bold text-white md:text-6xl">
              Become a KLICL Supplier
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/75 md:text-base">
              Register your supplier account and tell us the materials you can
              supply to KLICL.
            </p>
          </div>
        </div>
      </section>

      <section className="px-6 py-12 md:py-16">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="rounded-[2rem] bg-[#241812] p-7 text-white md:p-9">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#d9b38c]">
                Supplier Registration
              </p>
              <h2 className="mt-4 text-3xl font-bold">Work with KLICL</h2>
              <p className="mt-4 text-sm leading-7 text-white/70">
                Create your supplier account once. You can then sign in
                anytime using your registered phone number or email address.
              </p>

              <div className="mt-8 space-y-4">
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="font-semibold">✓ Secure account</p>
                  <p className="mt-1 text-sm text-white/60">
                    Your password is securely hashed on the server.
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="font-semibold">✓ Multiple materials</p>
                  <p className="mt-1 text-sm text-white/60">
                    Select all materials you can supply.
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="font-semibold">✓ Flexible requests</p>
                  <p className="mt-1 text-sm text-white/60">
                    Quantity and unit of measure are provided for each supply
                    request.
                  </p>
                </div>
              </div>

              <div className="mt-8 border-t border-white/10 pt-6">
                <p className="text-sm text-white/60">
                  Already have a supplier account?
                </p>
                <Link
                  href="/suppliers/login"
                  className="mt-2 inline-flex font-bold text-[#d9b38c] hover:underline"
                >
                  Sign In to Supplier Portal →
                </Link>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="rounded-[2rem] bg-white p-6 shadow-xl md:p-9"
            >
              <h2 className="text-2xl font-bold">Supplier Information</h2>
              <p className="mt-2 text-sm text-[#6b5548]">
                Fill in your details below.
              </p>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
                >
                  {errorMessage}
                </div>
              )}

              <div className="mt-7">
                <label className="mb-2 block text-sm font-semibold">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none transition focus:border-[#8a5a35]"
                  required
                />
              </div>

              <div className="mt-4">
                <label className="mb-2 block text-sm font-semibold">
                  Business Name
                  <span className="ml-1 text-xs font-normal text-[#6b5548]">
                    (Optional)
                  </span>
                </label>
                <input
                  type="text"
                  name="businessName"
                  value={form.businessName}
                  onChange={handleChange}
                  placeholder="Business or company name"
                  autoComplete="organization"
                  className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none transition focus:border-[#8a5a35]"
                />
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+255..."
                    autoComplete="tel"
                    className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none transition focus:border-[#8a5a35]"
                    required
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    WhatsApp
                  </label>
                  <input
                    type="tel"
                    name="whatsapp"
                    value={form.whatsapp}
                    onChange={handleChange}
                    placeholder="+255..."
                    className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none transition focus:border-[#8a5a35]"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="mb-2 block text-sm font-semibold">
                  Email
                  <span className="ml-1 text-xs font-normal text-[#6b5548]">
                    (Optional)
                  </span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="example@email.com"
                  autoComplete="email"
                  className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none transition focus:border-[#8a5a35]"
                />
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Region *
                  </label>
                  <input
                    type="text"
                    name="region"
                    value={form.region}
                    onChange={handleChange}
                    placeholder="e.g. Kilimanjaro"
                    autoComplete="address-level1"
                    className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none transition focus:border-[#8a5a35]"
                    required
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    District *
                  </label>
                  <input
                    type="text"
                    name="district"
                    value={form.district}
                    onChange={handleChange}
                    placeholder="e.g. Moshi"
                    autoComplete="address-level2"
                    className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none transition focus:border-[#8a5a35]"
                    required
                  />
                </div>
              </div>

              <div className="mt-7">
                <label className="mb-2 block text-sm font-semibold">
                  Password *
                </label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  minLength={6}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none transition focus:border-[#8a5a35]"
                  required
                />
                <p className="mt-2 text-xs text-[#6b5548]">
                  Password must contain at least 6 characters.
                </p>
              </div>

              <div className="mt-4">
                <label className="mb-2 block text-sm font-semibold">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  minLength={6}
                  autoComplete="new-password"
                  className={`w-full rounded-xl border px-4 py-3 outline-none transition ${
                    form.confirmPassword &&
                    form.password !== form.confirmPassword
                      ? "border-red-300 focus:border-red-500"
                      : "border-[#241812]/15 focus:border-[#8a5a35]"
                  }`}
                  required
                />
                {form.confirmPassword &&
                  form.password !== form.confirmPassword && (
                    <p className="mt-2 text-xs text-red-600">
                      Passwords do not match.
                    </p>
                  )}
              </div>

              <div className="mt-7">
                <label className="block text-sm font-semibold">
                  Materials You Supply *
                </label>
                <p className="mt-1 text-xs text-[#6b5548]">
                  Select all materials you can supply.
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {supplyTypes.map((type) => {
                    const selected = form.supplyTypes.includes(type);

                    return (
                      <label
                        key={type}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${
                          selected
                            ? "border-[#8a5a35] bg-[#8a5a35]/10"
                            : "border-[#241812]/15 hover:bg-[#f5f1eb]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => handleSupplyTypeChange(type)}
                          className="h-4 w-4 accent-[#8a5a35]"
                        />
                        <span className="text-sm font-medium">{type}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {form.supplyTypes.includes("Other") && (
                <div className="mt-4">
                  <label className="mb-2 block text-sm font-semibold">
                    Specify Other Material *
                  </label>
                  <input
                    type="text"
                    name="otherSupplyType"
                    value={form.otherSupplyType}
                    onChange={handleChange}
                    placeholder="Enter material name"
                    className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none transition focus:border-[#8a5a35]"
                    required
                  />
                </div>
              )}

              <div className="mt-4">
                <label className="mb-2 block text-sm font-semibold">
                  Additional Information
                  <span className="ml-1 text-xs font-normal text-[#6b5548]">
                    (Optional)
                  </span>
                </label>
                <textarea
                  name="additionalInfo"
                  value={form.additionalInfo}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Tell us anything else about your supply..."
                  className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 outline-none transition focus:border-[#8a5a35]"
                />
              </div>

              <div className="mt-6 rounded-xl bg-[#f5f1eb] p-4">
                <p className="text-xs leading-5 text-[#6b5548]">
                  <strong className="text-[#241812]">Note:</strong>{" "}
                  Supply quantity and unit of measure are not required during
                  registration. You will provide them when creating an
                  individual supply request.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full rounded-xl bg-[#241812] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#8a5a35] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Creating Account..." : "Create Supplier Account"}
              </button>

              <div className="mt-6 border-t border-[#241812]/10 pt-6 text-center">
                <p className="text-sm text-[#6b5548]">
                  Already have a supplier account?
                </p>
                <Link
                  href="/suppliers/login"
                  className="mt-2 inline-block font-bold text-[#8a5a35] hover:underline"
                >
                  Sign In →
                </Link>
              </div>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
