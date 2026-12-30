
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const emptyForm = {
  fullName: "",
  businessName: "",
  phone: "",
  whatsapp: "",
  email: "",
  region: "",
  district: "",
  supplyTypes: [],
  otherSupplyType: "",
  additionalInfo: "",
};

function normalizeSupplier(supplier) {
  return {
    ...supplier,
    fullName: supplier.fullName || "",
    businessName: supplier.businessName || "",
    phone: supplier.phone || "",
    whatsapp: supplier.whatsapp || "",
    email: supplier.email || "",
    region: supplier.region || "",
    district: supplier.district || "",
    supplyTypes: Array.isArray(supplier.supplyTypes)
      ? supplier.supplyTypes
      : supplier.supplyType
        ? [supplier.supplyType]
        : [],
    otherSupplyType: supplier.otherSupplyType || "",
    additionalInfo: supplier.additionalInfo || "",
  };
}

export default function SupplierProfile() {
  const router = useRouter();

  const [supplier, setSupplier] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/suppliers/profile", {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("klicl-supplier-auth");
        router.replace("/suppliers/login");
        return;
      }

      if (!response.ok || !data.success || !data.supplier) {
        throw new Error(data.message || "Unable to load supplier profile.");
      }

      const profile = normalizeSupplier(data.supplier);

      setSupplier(profile);
      setForm({ ...emptyForm, ...profile });

      // Cache for display in other existing frontend pages only.
      // The database and server session remain authoritative.
      localStorage.setItem("klicl-supplier", JSON.stringify(profile));
    } catch (err) {
      console.error("Load supplier profile error:", err);
      setError(err.message || "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  const handleSupplyTypeChange = (type) => {
    setForm((prev) => {
      const current = prev.supplyTypes || [];

      return {
        ...prev,
        supplyTypes: current.includes(type)
          ? current.filter((item) => item !== type)
          : [...current, type],
      };
    });

    setMessage("");
    setError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!form.fullName.trim()) {
      setError("Full name is required.");
      return;
    }

    if (!form.phone.trim()) {
      setError("Phone number is required.");
      return;
    }

    if (!form.email.trim()) {
      setError("Email address is required.");
      return;
    }

    if (!form.region.trim()) {
      setError("Region is required.");
      return;
    }

    if (!form.district.trim()) {
      setError("District is required.");
      return;
    }

    if (!form.supplyTypes.length) {
      setError("Please select at least one supply material.");
      return;
    }

    if (
      form.supplyTypes.includes("Other") &&
      !form.otherSupplyType.trim()
    ) {
      setError("Please specify your other supply material.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/suppliers/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          businessName: form.businessName.trim(),
          phone: form.phone.trim(),
          whatsapp: form.whatsapp.trim(),
          email: form.email.trim(),
          region: form.region.trim(),
          district: form.district.trim(),
          supplyTypes: form.supplyTypes,
          otherSupplyType: form.supplyTypes.includes("Other")
            ? form.otherSupplyType.trim()
            : "",
          additionalInfo: form.additionalInfo.trim(),
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("klicl-supplier-auth");
        router.replace("/suppliers/login");
        return;
      }

      if (!response.ok || !data.success || !data.supplier) {
        throw new Error(data.message || "Unable to save your profile.");
      }

      const updatedSupplier = normalizeSupplier(data.supplier);

      setSupplier(updatedSupplier);
      setForm({ ...emptyForm, ...updatedSupplier });
      localStorage.setItem(
        "klicl-supplier",
        JSON.stringify(updatedSupplier)
      );

      setEditing(false);
      setMessage("Your supplier profile has been saved successfully.");
    } catch (err) {
      console.error("Save supplier profile error:", err);
      setError(err.message || "Something went wrong while saving your profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm({ ...emptyForm, ...supplier });
    setEditing(false);
    setMessage("");
    setError("");
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.removeItem("klicl-supplier-auth");
      router.replace("/suppliers/login");
      router.refresh();
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f1eb]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#8a5a35] border-t-transparent" />
          <p className="text-[#241812]">Loading supplier profile...</p>
        </div>
      </main>
    );
  }

  if (!supplier) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f1eb] px-6">
        <div className="max-w-md text-center">
          <p className="text-lg font-semibold text-[#241812]">
            Unable to load your supplier profile.
          </p>
          {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
          <button
            onClick={loadProfile}
            className="mt-5 rounded-xl bg-[#8a5a35] px-5 py-3 text-sm font-semibold text-white"
          >
            Try Again
          </button>
          <button
            onClick={handleLogout}
            className="ml-3 mt-5 rounded-xl border px-5 py-3 text-sm font-semibold"
          >
            Log Out
          </button>
        </div>
      </main>
    );
  }

  const materials = Array.isArray(supplier.supplyTypes)
    ? supplier.supplyTypes
    : [];

  const displayMaterials = materials.map((material) =>
    material === "Other" && supplier.otherSupplyType
      ? supplier.otherSupplyType
      : material
  );

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      <header className="border-b border-[#241812]/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-10 lg:px-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8a5a35]">
              KLICL
            </p>
            <h1 className="text-xl font-bold">Supplier Portal</h1>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-xl border border-[#241812]/15 px-4 py-2 text-sm font-semibold transition hover:border-[#8a5a35] hover:bg-[#8a5a35] hover:text-white"
          >
            Logout
          </button>
        </div>
      </header>

      <section className="bg-[#241812] px-6 py-12 text-white md:px-10 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#d7b08a]">
            Supplier Portal
          </p>

          <div className="mt-3 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-3xl font-bold md:text-4xl">
                Supplier Profile
              </h2>
              <p className="mt-3 max-w-2xl text-white/70">
                Manage the information associated with your KLICL supplier
                account.
              </p>
            </div>

            <Link
              href="/suppliers/dashboard"
              className="inline-flex w-fit rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold transition hover:bg-white hover:text-[#241812]"
            >
              ← Dashboard
            </Link>
          </div>
        </div>
      </section>

      <section className="px-6 py-12 md:px-10 lg:px-12">
        <div className="mx-auto max-w-5xl">
          {message && (
            <div className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
              {message}
            </div>
          )}

          {error && (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {!editing ? (
            <div className="space-y-6">
              <div className="rounded-3xl border border-[#241812]/10 bg-white p-6 shadow-sm md:p-8">
                <div className="flex flex-col gap-5 border-b border-[#241812]/10 pb-6 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#8a5a35]">
                      Account Information
                    </p>
                    <h3 className="mt-1 text-2xl font-bold">
                      {supplier.fullName}
                    </h3>
                    <p className="mt-2 text-sm text-[#241812]/60">
                      Supplier ID: {supplier.id}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setForm({ ...emptyForm, ...supplier });
                      setEditing(true);
                      setMessage("");
                      setError("");
                    }}
                    className="rounded-xl bg-[#8a5a35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#241812]"
                  >
                    Edit Profile
                  </button>
                </div>

                <div className="mt-7 grid gap-6 md:grid-cols-2">
                  <InfoItem label="Full Name" value={supplier.fullName} />
                  <InfoItem label="Business Name" value={supplier.businessName} />
                  <InfoItem label="Phone" value={supplier.phone} />
                  <InfoItem label="WhatsApp" value={supplier.whatsapp} />
                  <InfoItem label="Email" value={supplier.email} />
                  <InfoItem label="Region" value={supplier.region} />
                  <InfoItem label="District" value={supplier.district} />
                  <InfoItem
                    label="Account Created"
                    value={
                      supplier.createdAt
                        ? new Date(supplier.createdAt).toLocaleDateString()
                        : "—"
                    }
                  />
                </div>
              </div>

              <div className="rounded-3xl border border-[#241812]/10 bg-white p-6 shadow-sm md:p-8">
                <p className="text-sm font-semibold text-[#8a5a35]">
                  Supply Information
                </p>
                <h3 className="mt-1 text-2xl font-bold">
                  Materials You Supply
                </h3>

                <div className="mt-6 flex flex-wrap gap-3">
                  {displayMaterials.length > 0 ? (
                    displayMaterials.map((material, index) => (
                      <span
                        key={`${material}-${index}`}
                        className="rounded-full bg-[#8a5a35]/10 px-4 py-2 text-sm font-semibold text-[#8a5a35]"
                      >
                        {material}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-[#241812]/60">
                      No supply materials registered.
                    </p>
                  )}
                </div>

                {supplier.additionalInfo && (
                  <div className="mt-7 border-t border-[#241812]/10 pt-6">
                    <p className="text-sm font-semibold">
                      Additional Information
                    </p>
                    <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#241812]/65">
                      {supplier.additionalInfo}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSave}
              className="rounded-3xl border border-[#241812]/10 bg-white p-6 shadow-sm md:p-8"
            >
              <div className="mb-8">
                <p className="text-sm font-semibold text-[#8a5a35]">
                  Edit Information
                </p>
                <h3 className="mt-1 text-2xl font-bold">
                  Update Supplier Profile
                </h3>
                <p className="mt-2 text-sm text-[#241812]/60">
                  Update your supplier details below.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <InputField label="Full Name" name="fullName" value={form.fullName} onChange={handleChange} required />
                <InputField label="Business Name" name="businessName" value={form.businessName} onChange={handleChange} />
                <InputField label="Phone Number" name="phone" value={form.phone} onChange={handleChange} required />
                <InputField label="WhatsApp Number" name="whatsapp" value={form.whatsapp} onChange={handleChange} />
                <InputField label="Email Address" name="email" type="email" value={form.email} onChange={handleChange} required />
                <InputField label="Region" name="region" value={form.region} onChange={handleChange} required />
                <InputField label="District" name="district" value={form.district} onChange={handleChange} required />
              </div>

              <div className="mt-7">
                <label className="mb-3 block text-sm font-semibold">
                  Supply Materials
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  {["Cow Hides", "Goat Skins", "Sheep Skins", "Other"].map((type) => (
                    <label
                      key={type}
                      className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#241812]/10 p-4 transition hover:border-[#8a5a35]"
                    >
                      <input
                        type="checkbox"
                        checked={form.supplyTypes.includes(type)}
                        onChange={() => handleSupplyTypeChange(type)}
                        className="h-4 w-4 accent-[#8a5a35]"
                      />
                      <span className="text-sm font-medium">{type}</span>
                    </label>
                  ))}
                </div>

                {form.supplyTypes.includes("Other") && (
                  <div className="mt-4">
                    <label htmlFor="otherSupplyType" className="mb-2 block text-sm font-semibold">
                      Specify Other Material
                    </label>
                    <input
                      id="otherSupplyType"
                      name="otherSupplyType"
                      value={form.otherSupplyType}
                      onChange={handleChange}
                      required
                      placeholder="Enter material"
                      className="w-full rounded-2xl border border-[#241812]/15 bg-[#f5f1eb]/40 px-4 py-3.5 outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                    />
                  </div>
                )}
              </div>

              <div className="mt-7">
                <label htmlFor="additionalInfo" className="mb-2 block text-sm font-semibold">
                  Additional Information
                </label>
                <textarea
                  id="additionalInfo"
                  name="additionalInfo"
                  rows={5}
                  value={form.additionalInfo}
                  onChange={handleChange}
                  placeholder="Any additional information you would like KLICL to know..."
                  className="w-full resize-none rounded-2xl border border-[#241812]/15 bg-[#f5f1eb]/40 px-4 py-3.5 outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                />
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="rounded-xl border border-[#241812]/15 px-6 py-3 text-sm font-semibold transition hover:bg-[#f5f1eb] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#241812] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#8a5a35] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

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

function InfoItem({ label, value }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-[#241812]/45">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-medium text-[#241812]">
        {value || "Not provided"}
      </p>
    </div>
  );
}

function InputField({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-semibold">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full rounded-2xl border border-[#241812]/15 bg-[#f5f1eb]/40 px-4 py-3.5 outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
      />
    </div>
  );
}
