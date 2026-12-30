
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function OrganizationProfilePage() {
  const router = useRouter();

  const [organization, setOrganization] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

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

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const response = await fetch("/api/organizations/profile", {
          method: "GET",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 401 || response.status === 404) {
            router.replace("/organizations/login");
            return;
          }

          throw new Error(
            data.message || "Unable to load organization profile."
          );
        }

        if (!data.organization) {
          throw new Error("Organization profile not found.");
        }

        if (!active) return;

        const profile = data.organization;

        setOrganization(profile);

        setForm({
          organizationName: profile.organizationName || "",
          organizationType: profile.organizationType || "",
          region: profile.region || "",
          district: profile.district || "",
          address: profile.address || "",
          contactPerson: profile.contactPerson || "",
          phone: profile.phone || "",
          whatsapp: profile.whatsapp || "",
          email: profile.email || "",
          requirement: profile.requirement || "",
          quantity: profile.quantity ?? "",
        });
      } catch (err) {
        if (!active) return;

        console.error("Profile loading error:", err);
        setError(err.message || "Unable to load profile.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [router]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccess("");
    setError("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setSuccess("");
    setError("");

    if (!form.organizationName?.trim()) {
      setError("Organization name is required.");
      return;
    }

    if (!form.organizationType) {
      setError("Please select organization type.");
      return;
    }

    if (!form.region?.trim()) {
      setError("Region is required.");
      return;
    }

    if (!form.district?.trim()) {
      setError("District is required.");
      return;
    }

    if (!form.contactPerson?.trim()) {
      setError("Contact person is required.");
      return;
    }

    if (!form.phone?.trim()) {
      setError("Phone number is required.");
      return;
    }

    if (!form.email?.trim()) {
      setError("Email is required.");
      return;
    }

    const quantity =
      form.quantity === "" ? null : Number(form.quantity);

    if (
      quantity !== null &&
      (!Number.isSafeInteger(quantity) || quantity < 1)
    ) {
      setError("Quantity must be a positive whole number.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/organizations/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          quantity,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          router.replace("/organizations/login");
          return;
        }

        throw new Error(
          data.message || "Unable to update organization profile."
        );
      }

      setOrganization(data.organization);

      setForm((previous) => ({
        ...previous,
        ...data.organization,
        quantity: data.organization.quantity ?? "",
      }));

      setSuccess(
        data.message || "Organization profile updated successfully."
      );
    } catch (err) {
      console.error("Profile update error:", err);
      setError(err.message || "Something went wrong while saving.");
    } finally {
      setSaving(false);
    }
  };

  
const handleLogout = async () => {
  try {
    await fetch("/api/organizations/logout", {
      method: "POST",
    });
  } catch (error) {
    console.error("Logout error:", error);
  } finally {
    router.replace("/organizations/login");
    router.refresh();
  }
};


  if (!organization) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f1eb] px-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="font-semibold text-red-700">
            {error || "Unable to load organization profile."}
          </p>
          <Link
            href="/organizations/login"
            className="mt-5 inline-block rounded-xl bg-[#241812] px-5 py-3 text-sm font-semibold text-white"
          >
            Back to Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      {/* HEADER */}
      <header className="border-b border-[#d9cec5] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <Link
            href="/organizations/dashboard"
            className="flex items-center gap-3"
          >
            <img
              src="/klicl-logo.png"
              alt="KLICL Logo"
              className="h-14 w-auto object-contain"
            />

            <div className="hidden sm:block">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a5a35]">
                Organization Portal
              </p>
              <p className="text-sm font-bold text-[#241812]">
                My Organization
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/organizations/dashboard"
              className="rounded-xl border border-[#d9cec5] px-4 py-2.5 text-sm font-semibold transition hover:bg-[#f5f1eb]"
            >
              Dashboard
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl bg-[#241812] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8a5a35]"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* PAGE INTRO */}
      <section className="relative overflow-hidden bg-[#241812] px-6 py-14">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage: "url('/images/organization-portal.jpg')",
          }}
        />
        <div className="absolute inset-0 bg-[#241812]/60" />

        <div className="relative mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#d7b08a]">
            Organization Account
          </p>

          <h1 className="mt-3 text-3xl font-bold text-white md:text-4xl">
            My Organization Profile
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-6 text-white/70">
            Keep your organization and contact information up to date so KLICL
            can respond to your requests accurately.
          </p>
        </div>
      </section>

      {/* PROFILE */}
      <section className="px-6 py-12">
        <div className="mx-auto max-w-5xl">
          {/* ORGANIZATION ID */}
          <div className="mb-6 rounded-2xl border border-[#d9cec5] bg-white p-5 shadow-sm">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a5a35]">
                  Organization ID
                </p>
                <p className="mt-1 font-mono text-sm font-bold">
                  {organization.id}
                </p>
              </div>

              <div className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                Account Active
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            {/* ORGANIZATION INFORMATION */}
            <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
              <div className="border-b border-[#eee5de] pb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                  Section 01
                </p>
                <h2 className="mt-2 text-xl font-bold">
                  Organization Information
                </h2>
                <p className="mt-1 text-sm text-[#6b5548]">
                  Basic information about your organization.
                </p>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold">
                    Organization Name
                  </label>
                  <input
                    type="text"
                    name="organizationName"
                    value={form.organizationName || ""}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Organization Type
                  </label>
                  <select
                    name="organizationType"
                    value={form.organizationType || ""}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  >
                    <option value="">Select organization type</option>
                    {organizationTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Region
                  </label>
                  <input
                    type="text"
                    name="region"
                    value={form.region || ""}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Kilimanjaro"
                    className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    District
                  </label>
                  <input
                    type="text"
                    name="district"
                    value={form.district || ""}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Moshi Municipal"
                    className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Physical Address
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={form.address || ""}
                    onChange={handleChange}
                    placeholder="Organization physical address"
                    className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  />
                </div>
              </div>
            </div>

            {/* CONTACT INFORMATION */}
            <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
              <div className="border-b border-[#eee5de] pb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                  Section 02
                </p>
                <h2 className="mt-2 text-xl font-bold">
                  Contact Information
                </h2>
                <p className="mt-1 text-sm text-[#6b5548]">
                  Information KLICL can use to contact your organization.
                </p>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    name="contactPerson"
                    value={form.contactPerson || ""}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone || ""}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    name="whatsapp"
                    value={form.whatsapp || ""}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email || ""}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  />
                </div>
              </div>
            </div>

            {/* BUSINESS REQUIREMENT */}
            <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
              <div className="border-b border-[#eee5de] pb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                  Section 03
                </p>
                <h2 className="mt-2 text-xl font-bold">
                  Business Requirement
                </h2>
                <p className="mt-1 text-sm text-[#6b5548]">
                  Tell KLICL what your organization is currently looking for.
                </p>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Main Requirement
                  </label>
                  <select
                    name="requirement"
                    value={form.requirement || ""}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  >
                    <option value="">Select requirement</option>
                    {requirements.map((requirement) => (
                      <option key={requirement} value={requirement}>
                        {requirement}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Estimated Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    name="quantity"
                    value={form.quantity ?? ""}
                    onChange={handleChange}
                    placeholder="Optional"
                    className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  />
                </div>
              </div>
            </div>

            {/* MESSAGES */}
            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-700">
                {success}
              </div>
            )}

            {/* ACTIONS */}
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
              <Link
                href="/organizations/dashboard"
                className="rounded-xl border border-[#d9cec5] bg-white px-6 py-3.5 text-center text-sm font-semibold transition hover:bg-[#eee7e1]"
              >
                ← Back to Dashboard
              </Link>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#241812] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#8a5a35] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#d9cec5] bg-white px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-sm font-semibold text-[#241812]">
              KLICL Organization Portal
            </p>
            <p className="mt-1 text-xs text-[#6b5548]">
              Manage your organization information and business requests.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="text-sm font-semibold text-[#8a5a35] hover:underline"
          >
            Logout
          </button>
        </div>
      </footer>
    </main>
  );
}
