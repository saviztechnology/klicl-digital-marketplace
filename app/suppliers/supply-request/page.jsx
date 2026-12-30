
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const initialForm = {
  material: "",
  quantity: "",
  unit: "Kilograms (KG)",
  supplyDate: "",
  supplyLocation: "",
  deliveryArrangement: "SUPPLIER_DELIVERS",
  collectionRegion: "",
  collectionDistrict: "",
  collectionWard: "",
  collectionStreet: "",
  collectionDirections: "",
  offeredPrice: "",
  additionalNotes: "",
};

const units = [
  "Kilograms (KG)",
  "Pieces",
  "Bags",
  "Bundles",
  "Other",
];

const inputClass =
  "mt-2 w-full rounded-xl border border-[#241812]/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/15";

const labelClass = "text-sm font-semibold text-[#241812]";

export default function SupplyRequestPage() {
  const router = useRouter();

  const [supplier, setSupplier] = useState(null);
  const [form, setForm] = useState({ ...initialForm });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function checkSupplier() {
      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          if (active) router.replace("/suppliers/login");
          return;
        }

        const user = result.user ?? result;

        if (user.role !== "SUPPLIER" || !user.supplierProfile) {
          if (active) {
            setError("Please log in with an authorized supplier account.");
            setLoading(false);
          }
          return;
        }

        const profile = user.supplierProfile;

        const supplierData = {
          ...profile,
          id: profile.id,
          userId: user.id,
          email: user.email || "",
          fullName: profile.fullName || user.name || "",
          businessName: profile.businessName || "",
          phone: profile.phone || "",
          whatsapp: profile.whatsapp || "",
          region: profile.region || "",
          district: profile.district || "",
          supplyTypes: Array.isArray(profile.supplyTypes)
            ? profile.supplyTypes
            : [],
          otherSupplyType: profile.otherSupplyType || "",
        };

        if (active) {
          setSupplier(supplierData);
          setLoading(false);

          localStorage.setItem(
            "klicl-supplier",
            JSON.stringify(supplierData)
          );

          localStorage.setItem(
            "klicl-supplier-auth",
            JSON.stringify({
              loggedIn: true,
              supplierId: supplierData.id,
            })
          );
        }
      } catch (err) {
        console.error("Supplier authentication error:", err);

        if (active) {
          setError(
            "Unable to verify your supplier account. Please try again."
          );
          setLoading(false);
        }
      }
    }

    checkSupplier();

    return () => {
      active = false;
    };
  }, [router]);

  const materials = Array.isArray(supplier?.supplyTypes)
    ? supplier.supplyTypes
    : [];

  const getMaterialName = (material) => {
    if (material === "Other" && supplier?.otherSupplyType) {
      return supplier.otherSupplyType;
    }
    return material;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess(null);

    if (!form.material) {
      setError("Please select the material you want to supply.");
      return;
    }

    if (
      !form.quantity.trim() ||
      !Number.isFinite(Number(form.quantity)) ||
      Number(form.quantity) <= 0
    ) {
      setError("Please enter a valid quantity greater than zero.");
      return;
    }

    if (!form.unit) {
      setError("Please select the unit of measure.");
      return;
    }

    if (!form.supplyDate) {
      setError("Please select the expected supply date.");
      return;
    }

    if (!form.supplyLocation.trim()) {
      setError("Please enter the supply or collection location.");
      return;
    }

    if (
      form.deliveryArrangement === "KLICL_COLLECTS" &&
      (!form.collectionRegion.trim() ||
        !form.collectionDistrict.trim() ||
        !form.collectionWard.trim() ||
        !form.collectionStreet.trim())
    ) {
      setError(
        "Please provide the region, district, ward and full street/address for KLICL collection."
      );
      return;
    }

    if (
      form.offeredPrice.trim() !== "" &&
      (!Number.isFinite(Number(form.offeredPrice)) ||
        Number(form.offeredPrice) < 0)
    ) {
      setError("Please enter a valid offered price.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/suppliers/supply-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          material: form.material,
          quantity: form.quantity.trim(),
          unit: form.unit,
          supplyDate: form.supplyDate,
          supplyLocation: form.supplyLocation.trim(),
          deliveryArrangement: form.deliveryArrangement,

          collectionRegion:
            form.deliveryArrangement === "KLICL_COLLECTS"
              ? form.collectionRegion.trim()
              : "",
          collectionDistrict:
            form.deliveryArrangement === "KLICL_COLLECTS"
              ? form.collectionDistrict.trim()
              : "",
          collectionWard:
            form.deliveryArrangement === "KLICL_COLLECTS"
              ? form.collectionWard.trim()
              : "",
          collectionStreet:
            form.deliveryArrangement === "KLICL_COLLECTS"
              ? form.collectionStreet.trim()
              : "",
          collectionDirections:
            form.deliveryArrangement === "KLICL_COLLECTS"
              ? form.collectionDirections.trim()
              : "",

          offeredPrice: form.offeredPrice.trim(),
          additionalNotes: form.additionalNotes.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        if (response.status === 401) {
          localStorage.removeItem("klicl-supplier-auth");
          router.replace("/suppliers/login");
          return;
        }

        setError(
          result.message ||
            "Failed to submit supply request. Please try again."
        );
        return;
      }

      setSuccess(result.request);
      setForm({ ...initialForm });
    } catch (err) {
      console.error("Supply request submission error:", err);
      setError(
        "Unable to connect to the server. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } catch (err) {
      console.error("Supplier logout error:", err);
    } finally {
      localStorage.removeItem("klicl-supplier-auth");
      router.replace("/suppliers/login");
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f1eb]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#8a5a35] border-t-transparent" />
          <p className="text-[#241812]">
            Checking supplier authentication...
          </p>
        </div>
      </main>
    );
  }

  if (!supplier) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f1eb] px-6">
        <div className="max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-[#241812]">
            Supplier access required
          </h2>
          <p className="mt-3 text-sm text-red-700">
            {error || "Please log in with your supplier account."}
          </p>
          <Link
            href="/suppliers/login"
            className="mt-6 inline-flex rounded-xl bg-[#8a5a35] px-5 py-3 text-sm font-semibold text-white hover:bg-[#704629]"
          >
            Go to Supplier Login
          </Link>
        </div>
      </main>
    );
  }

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
            type="button"
            onClick={handleLogout}
            className="rounded-xl border border-[#241812]/15 px-4 py-2 text-sm font-semibold transition hover:border-[#8a5a35] hover:bg-[#8a5a35] hover:text-white"
          >
            Logout
          </button>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/images/supplier-portal.jpg')",
          }}
        />
        <div className="absolute inset-0 bg-[#241812]/80" />

        <div className="relative mx-auto max-w-7xl px-6 py-14 md:px-10 lg:px-12">
          <div className="max-w-3xl text-white">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#d7b08a]">
              Supplier Portal
            </p>
            <h2 className="text-3xl font-bold md:text-5xl">
              Submit Supply Request
            </h2>
            <p className="mt-4 max-w-2xl text-white/80">
              Tell KLICL what material you have available, its quantity,
              expected supply date, location, and transportation arrangement.
            </p>
          </div>
        </div>
      </section>

      <section className="px-6 py-12 md:px-10 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <div className="mb-7 flex flex-wrap gap-3">
            <Link
              href="/suppliers/dashboard"
              className="rounded-xl border border-[#241812]/15 bg-white px-4 py-2.5 text-sm font-semibold transition hover:border-[#8a5a35] hover:text-[#8a5a35]"
            >
              ← Dashboard
            </Link>
            <Link
              href="/suppliers/profile"
              className="rounded-xl border border-[#241812]/15 bg-white px-4 py-2.5 text-sm font-semibold transition hover:border-[#8a5a35] hover:text-[#8a5a35]"
            >
              My Profile
            </Link>
            <Link
              href="/suppliers/requests"
              className="rounded-xl border border-[#241812]/15 bg-white px-4 py-2.5 text-sm font-semibold transition hover:border-[#8a5a35] hover:text-[#8a5a35]"
            >
              My Supply Requests
            </Link>
          </div>

          <div className="mb-8 rounded-2xl border border-[#241812]/10 bg-white p-6 shadow-sm md:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#8a5a35]">
              Supplier Information
            </p>
            <h3 className="mt-2 text-xl font-bold">
              {supplier.businessName || supplier.fullName}
            </h3>
            <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <p>
                <span className="font-semibold">Contact person: </span>
                {supplier.fullName}
              </p>
              <p>
                <span className="font-semibold">Phone: </span>
                {supplier.phone}
              </p>
              <p>
                <span className="font-semibold">Region: </span>
                {supplier.region}
              </p>
              <p>
                <span className="font-semibold">District: </span>
                {supplier.district}
              </p>
            </div>
          </div>

          {success && (
            <div
              role="status"
              className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-6"
            >
              <h3 className="text-lg font-bold text-green-800">
                Supply request submitted successfully!
              </h3>
              <p className="mt-2 text-sm text-green-800">
                Your request has been saved. KLICL Purchasing can review it.
              </p>
              <div className="mt-3 space-y-1 text-sm text-green-900">
                <p>
                  <strong>Request ID:</strong> SR-{success.id}
                </p>
                <p>
                  <strong>Material:</strong> {success.material}
                </p>
                <p>
                  <strong>Quantity:</strong> {String(success.quantity)}{" "}
                  {success.unit}
                </p>
                <p>
                  <strong>Transportation:</strong>{" "}
                  {success.deliveryArrangement === "KLICL_COLLECTS"
                    ? "KLICL collects from supplier"
                    : "Supplier delivers to KLICL"}
                </p>
                <p>
                  <strong>Status:</strong>{" "}
                  {String(success.status || "PENDING").replaceAll("_", " ")}
                </p>
              </div>
              <Link
                href="/suppliers/requests"
                className="mt-4 inline-flex rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
              >
                View My Requests
              </Link>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
            >
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#241812]/10 bg-white p-6 shadow-sm md:p-8"
          >
            <div className="mb-7 border-b border-[#241812]/10 pb-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#8a5a35]">
                Supply Details
              </p>
              <h3 className="mt-2 text-2xl font-bold">
                Supply Request Form
              </h3>
              <p className="mt-2 text-sm text-[#241812]/65">
                Fields marked with * are required.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label htmlFor="material" className={labelClass}>
                  Material to Supply *
                </label>
                <select
                  id="material"
                  name="material"
                  value={form.material}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select material</option>
                  {materials.map((material) => (
                    <option key={material} value={material}>
                      {getMaterialName(material)}
                    </option>
                  ))}
                </select>
                {materials.length === 0 && (
                  <p className="mt-2 text-xs text-amber-700">
                    No supply materials are listed in your profile.
                    Update your profile before submitting a request.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="quantity" className={labelClass}>
                  Quantity Available *
                </label>
                <input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="0.001"
                  step="0.001"
                  value={form.quantity}
                  onChange={handleChange}
                  placeholder="e.g. 500"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="unit" className={labelClass}>
                  Unit of Measurement *
                </label>
                <select
                  id="unit"
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  {units.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="supplyDate" className={labelClass}>
                  Expected Supply Date *
                </label>
                <input
                  id="supplyDate"
                  name="supplyDate"
                  type="date"
                  value={form.supplyDate}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="supplyLocation" className={labelClass}>
                  General Supply Location *
                </label>
                <input
                  id="supplyLocation"
                  name="supplyLocation"
                  type="text"
                  value={form.supplyLocation}
                  onChange={handleChange}
                  placeholder="e.g. Moshi, Kilimanjaro"
                  required
                  maxLength={250}
                  className={inputClass}
                />
                <p className="mt-2 text-xs text-[#241812]/55">
                  Enter the general location where the material is available.
                  If KLICL collects, provide the full collection address below.
                </p>
              </div>

              {/* TRANSPORT ARRANGEMENT */}
              <div className="md:col-span-2 rounded-2xl border border-[#8a5a35]/25 bg-[#f5f1eb] p-5 md:p-6">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#8a5a35]">
                  Transportation Arrangement
                </p>
                <h4 className="mt-2 text-lg font-bold">
                  Who will transport the material to KLICL?
                </h4>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <label
                    className={`flex cursor-pointer gap-3 rounded-xl border bg-white p-4 transition ${
                      form.deliveryArrangement === "SUPPLIER_DELIVERS"
                        ? "border-[#8a5a35] ring-2 ring-[#8a5a35]/15"
                        : "border-[#241812]/15"
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryArrangement"
                      value="SUPPLIER_DELIVERS"
                      checked={
                        form.deliveryArrangement === "SUPPLIER_DELIVERS"
                      }
                      onChange={handleChange}
                      className="mt-1 accent-[#8a5a35]"
                    />
                    <span>
                      <span className="block text-sm font-bold">
                        Supplier delivers to KLICL
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-[#241812]/65">
                        You are responsible for delivering the material to KLICL.
                      </span>
                    </span>
                  </label>

                  <label
                    className={`flex cursor-pointer gap-3 rounded-xl border bg-white p-4 transition ${
                      form.deliveryArrangement === "KLICL_COLLECTS"
                        ? "border-[#8a5a35] ring-2 ring-[#8a5a35]/15"
                        : "border-[#241812]/15"
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryArrangement"
                      value="KLICL_COLLECTS"
                      checked={
                        form.deliveryArrangement === "KLICL_COLLECTS"
                      }
                      onChange={handleChange}
                      className="mt-1 accent-[#8a5a35]"
                    />
                    <span>
                      <span className="block text-sm font-bold">
                        KLICL collects from supplier
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-[#241812]/65">
                        KLICL will arrange to collect the material from your location.
                      </span>
                    </span>
                  </label>
                </div>

                {form.deliveryArrangement === "KLICL_COLLECTS" && (
                  <div className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 md:p-5">
                    <h5 className="font-bold text-[#241812]">
                      Full Material Collection Address
                    </h5>
                    <p className="mt-1 text-sm leading-5 text-[#241812]/70">
                      Provide the exact address so KLICL can locate and collect
                      the material. All fields marked * are required.
                    </p>

                    <div className="mt-4 grid gap-5 md:grid-cols-2">
                      <div>
                        <label
                          htmlFor="collectionRegion"
                          className={labelClass}
                        >
                          Region (Mkoa) *
                        </label>
                        <input
                          id="collectionRegion"
                          name="collectionRegion"
                          value={form.collectionRegion}
                          onChange={handleChange}
                          required
                          maxLength={100}
                          placeholder="e.g. Kilimanjaro"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="collectionDistrict"
                          className={labelClass}
                        >
                          District (Wilaya) *
                        </label>
                        <input
                          id="collectionDistrict"
                          name="collectionDistrict"
                          value={form.collectionDistrict}
                          onChange={handleChange}
                          required
                          maxLength={100}
                          placeholder="e.g. Moshi District"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="collectionWard"
                          className={labelClass}
                        >
                          Ward (Kata) *
                        </label>
                        <input
                          id="collectionWard"
                          name="collectionWard"
                          value={form.collectionWard}
                          onChange={handleChange}
                          required
                          maxLength={100}
                          placeholder="Enter ward"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="collectionStreet"
                          className={labelClass}
                        >
                          Street / Full Address *
                        </label>
                        <input
                          id="collectionStreet"
                          name="collectionStreet"
                          value={form.collectionStreet}
                          onChange={handleChange}
                          required
                          maxLength={250}
                          placeholder="Street, village, plot or business address"
                          className={inputClass}
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label
                          htmlFor="collectionDirections"
                          className={labelClass}
                        >
                          Directions / Nearby Landmark (Optional)
                        </label>
                        <textarea
                          id="collectionDirections"
                          name="collectionDirections"
                          rows={3}
                          maxLength={1000}
                          value={form.collectionDirections}
                          onChange={handleChange}
                          placeholder="Nearby landmark, road, building, or directions to the collection point"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="offeredPrice" className={labelClass}>
                  Offered Price (TZS)
                </label>
                <input
                  id="offeredPrice"
                  name="offeredPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.offeredPrice}
                  onChange={handleChange}
                  placeholder="e.g. 150000"
                  className={inputClass}
                />
                <p className="mt-2 text-xs text-[#241812]/55">
                  Optional. Enter your total offered price in TZS.
                </p>
              </div>

              <div>
                <label htmlFor="additionalNotes" className={labelClass}>
                  Additional Notes
                </label>
                <textarea
                  id="additionalNotes"
                  name="additionalNotes"
                  rows={4}
                  maxLength={2000}
                  value={form.additionalNotes}
                  onChange={handleChange}
                  placeholder="Quality, grade, packaging, or other details..."
                  className={inputClass}
                />
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 border-t border-[#241812]/10 pt-6 sm:flex-row">
              <button
                type="submit"
                disabled={submitting || materials.length === 0}
                className="inline-flex items-center justify-center rounded-xl bg-[#8a5a35] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#704629] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Submitting Request..." : "Submit Supply Request"}
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setForm({ ...initialForm });
                  setError("");
                  setSuccess(null);
                }}
                className="rounded-xl border border-[#241812]/15 px-6 py-3.5 text-sm font-semibold transition hover:bg-[#f5f1eb] disabled:opacity-50"
              >
                Clear Form
              </button>
            </div>

            <p className="mt-5 text-xs leading-5 text-[#241812]/55">
              Your request will be linked to your authenticated supplier
              account and saved on the KLICL server. Submitting a request
              does not mean that the supply offer has been accepted.
            </p>
          </form>
        </div>
      </section>

      <footer className="border-t border-[#241812]/10 bg-white px-6 py-6 text-center text-xs text-[#241812]/60">
        KILIMANJARO INTERNATIONAL LEATHER INDUSTRIES CO. LTD
        <span className="mx-2">•</span>
        Ngozi zetu, bidhaa zetu
      </footer>
    </main>
  );
}
