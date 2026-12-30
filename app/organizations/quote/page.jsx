
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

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

export default function OrganizationQuotePage() {
  const router = useRouter();

  const [organization, setOrganization] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [requestId, setRequestId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [form, setForm] = useState({
    requirement: "",
    quantity: "",
    productDetails: "",
    deliveryLocation: "",
    neededBy: "",
    notes: "",
  });

  useEffect(() => {
    try {
      const isLoggedIn =
        localStorage.getItem("klicl-organization-logged-in") === "true";

      const savedOrganization = localStorage.getItem(
        "klicl-organization"
      );

      if (!isLoggedIn || !savedOrganization) {
        router.replace("/organizations/login");
        return;
      }

      const parsedOrganization = JSON.parse(savedOrganization);

      if (!parsedOrganization?.id) {
        localStorage.removeItem("klicl-organization-logged-in");
        router.replace("/organizations/login");
        return;
      }

      setOrganization(parsedOrganization);
    } catch (error) {
      console.error("Organization authentication error:", error);
      localStorage.removeItem("klicl-organization-logged-in");
      router.replace("/organizations/login");
    } finally {
      setCheckingAuth(false);
    }
  }, [router]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    if (submitError) {
      setSubmitError("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmitting) return;

    if (!organization?.id) {
      router.replace("/organizations/login");
      return;
    }

    if (!form.requirement.trim()) {
      setSubmitError("Tafadhali chagua bidhaa au huduma unayohitaji.");
      return;
    }

    // Database field quantity ni Int, hivyo tunahitaji namba kamili.
    const quantityText = form.quantity.trim().replace(/,/g, "");
    const quantityMatch = quantityText.match(/^(\d+)/);
    const quantity = quantityMatch ? Number(quantityMatch[1]) : NaN;

    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      setSubmitError(
        "Weka quantity halali, kwa mfano 500 au 2000 pairs."
      );
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const message = [
        `Organization ID: ${organization.id}`,
        `Requested quantity: ${form.quantity.trim()}`,
        form.productDetails.trim()
          ? `Product details: ${form.productDetails.trim()}`
          : "",
        form.deliveryLocation.trim()
          ? `Delivery location: ${form.deliveryLocation.trim()}`
          : "",
        form.neededBy
          ? `Needed by: ${form.neededBy}`
          : "",
        form.notes.trim()
          ? `Additional information: ${form.notes.trim()}`
          : "",
      ]
        .filter(Boolean)
        .join("\n");

      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          organizationId: String(organization.id),
          customerName:
            organization.contactPerson ||
            organization.organizationName ||
            "Organization Customer",
          customerEmail: organization.email || null,
          customerPhone:
            organization.phone || organization.whatsapp || null,
          organization: organization.organizationName || null,
          productName: form.requirement.trim(),
          quantity,
          message,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Imeshindwa kutuma quotation request."
        );
      }

      if (!result.quote) {
        throw new Error(
          "Ombi limepokelewa lakini taarifa za quotation hazikurudishwa."
        );
      }

      setRequestId(
        result.quote.quoteNumber || result.quote.id || "Submitted"
      );
      setSubmitted(true);
    } catch (error) {
      console.error("Quote request submission error:", error);
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Imeshindwa kutuma ombi. Tafadhali jaribu tena."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f1eb] px-6">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#241812] text-xl text-white">
            🏢
          </div>
          <p className="mt-4 text-sm font-semibold text-[#241812]">
            Checking organization access...
          </p>
          <p className="mt-1 text-xs text-[#6b5548]">
            Please wait a moment.
          </p>
        </div>
      </main>
    );
  }

  if (!organization) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f1eb] px-6">
        <p className="text-sm text-[#6b5548]">
          Redirecting to organization login...
        </p>
      </main>
    );
  }

  if (submitted) {
    return (
      <main className="min-h-screen bg-[#f5f1eb]">
        <section className="bg-[#241812] px-6 py-12 text-white">
          <div className="mx-auto max-w-7xl">
            <img
              src="/klicl-logo.png"
              alt="KLICL Logo"
              className="h-16 w-auto object-contain"
            />
            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.3em] text-[#c9a27e]">
              KLICL Organization Portal
            </p>
            <h1 className="mt-3 text-3xl font-bold md:text-5xl">
              Request Submitted
            </h1>
          </div>
        </section>

        <section className="px-6 py-16">
          <div className="mx-auto max-w-2xl">
            <div className="rounded-3xl bg-white p-8 text-center shadow-xl">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-700">
                ✓
              </div>

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                Successfully Submitted
              </p>

              <h2 className="mt-3 text-3xl font-bold text-[#241812]">
                Quote Request Received
              </h2>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[#6b5548]">
                Your quotation request has been recorded. KLICL can review
                your requirements and contact your organization.
              </p>

              <div className="mt-7 rounded-2xl bg-[#f5f1eb] p-5">
                <p className="text-xs text-[#8a5a35]">
                  Quote Reference
                </p>
                <p className="mt-2 break-all text-xl font-bold tracking-wide text-[#241812]">
                  {requestId}
                </p>
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Link
                  href="/organizations/requests"
                  className="rounded-xl bg-[#241812] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#8a5a35]"
                >
                  View My Requests
                </Link>

                <Link
                  href="/organizations/dashboard"
                  className="rounded-xl border border-[#241812]/20 px-6 py-3 text-sm font-bold text-[#241812] transition hover:bg-[#f5f1eb]"
                >
                  Dashboard
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      requirement: "",
                      quantity: "",
                      productDetails: "",
                      deliveryLocation: "",
                      neededBy: "",
                      notes: "",
                    });
                    setRequestId("");
                    setSubmitted(false);
                  }}
                  className="rounded-xl border border-[#241812]/20 px-6 py-3 text-sm font-bold text-[#241812] transition hover:bg-[#f5f1eb]"
                >
                  New Request
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb]">
      <section className="bg-[#241812] px-6 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <img
                src="/klicl-logo.png"
                alt="KLICL Logo"
                className="h-16 w-auto object-contain"
              />

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-[#c9a27e]">
                Organization Portal
              </p>

              <h1 className="mt-2 text-3xl font-bold md:text-4xl">
                Request a Quote
              </h1>

              <p className="mt-2 text-sm text-white/60">
                Tell KLICL what your organization needs.
              </p>
            </div>

            <Link
              href="/organizations/dashboard"
              className="inline-flex h-fit rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold transition hover:bg-white/10"
            >
              ← Dashboard
            </Link>
          </div>
        </div>
      </section>

      <section className="px-6 py-12">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 rounded-3xl bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
              Requesting Organization
            </p>

            <h2 className="mt-2 text-xl font-bold text-[#241812]">
              {organization.organizationName || "Organization"}
            </h2>

            <p className="mt-1 text-sm text-[#6b5548]">
              {organization.contactPerson || "Contact person not provided"}
              {" • "}
              {organization.phone || organization.whatsapp || "Phone not provided"}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-3xl bg-white p-6 shadow-xl md:p-8"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                Requirement
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#241812]">
                What do you need?
              </h2>
            </div>

            <div className="mt-8">
              <label
                htmlFor="requirement"
                className="mb-2 block text-sm font-semibold text-[#241812]"
              >
                Product / Service *
              </label>

              <select
                id="requirement"
                name="requirement"
                value={form.requirement}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-[#241812]/15 bg-white px-4 py-3 text-sm text-[#241812] outline-none transition focus:border-[#8a5a35]"
              >
                <option value="">Select requirement</option>
                {requirements.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-5">
              <label
                htmlFor="quantity"
                className="mb-2 block text-sm font-semibold text-[#241812]"
              >
                Estimated Quantity *
              </label>

              <input
                id="quantity"
                type="text"
                name="quantity"
                value={form.quantity}
                onChange={handleChange}
                required
                placeholder="e.g. 500 pairs, 2,000 kg, 100 pieces"
                className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
              />
              <p className="mt-2 text-xs text-[#6b5548]">
                Include the unit if needed, e.g. pairs, kg or pieces.
              </p>
            </div>

            <div className="mt-5">
              <label
                htmlFor="productDetails"
                className="mb-2 block text-sm font-semibold text-[#241812]"
              >
                Product Details
              </label>

              <textarea
                id="productDetails"
                name="productDetails"
                value={form.productDetails}
                onChange={handleChange}
                rows={4}
                placeholder="Describe the product, preferred size, colour, specifications, model, etc."
                className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
              />
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="deliveryLocation"
                  className="mb-2 block text-sm font-semibold text-[#241812]"
                >
                  Delivery / Supply Location
                </label>

                <input
                  id="deliveryLocation"
                  type="text"
                  name="deliveryLocation"
                  value={form.deliveryLocation}
                  onChange={handleChange}
                  placeholder="e.g. Moshi, Kilimanjaro"
                  className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
                />
              </div>

              <div>
                <label
                  htmlFor="neededBy"
                  className="mb-2 block text-sm font-semibold text-[#241812]"
                >
                  Needed By
                </label>

                <input
                  id="neededBy"
                  type="date"
                  name="neededBy"
                  value={form.neededBy}
                  onChange={handleChange}
                  min={new Date().toLocaleDateString("en-CA")}
                  className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
                />
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="notes"
                className="mb-2 block text-sm font-semibold text-[#241812]"
              >
                Additional Information
              </label>

              <textarea
                id="notes"
                name="notes"
                value={form.notes}
                onChange={handleChange}
                rows={4}
                placeholder="Any other information KLICL should know?"
                className="w-full rounded-xl border border-[#241812]/15 px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
              />
            </div>

            {submitError && (
              <div
                role="alert"
                className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700"
              >
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-8 w-full rounded-xl bg-[#241812] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#8a5a35] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "Submitting Request..."
                : "Submit Quote Request →"}
            </button>

            <p className="mt-4 text-center text-xs leading-5 text-[#6b5548]">
              Your request will be saved in your organization portal for
              tracking.
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}
