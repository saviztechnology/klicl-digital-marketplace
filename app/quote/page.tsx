
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export default function QuotePage() {
  const [submitted, setSubmitted] = useState(false);
  const [quoteReference, setQuoteReference] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function generateQuoteReference() {
    const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";

    for (let i = 0; i < 6; i++) {
      code += characters.charAt(
        Math.floor(Math.random() * characters.length)
      );
    }

    return `QTE-${code}`;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const form = event.currentTarget;
      const formData = new FormData(form);

      const payload = {
        customerName: String(formData.get("name") || "").trim(),
        customerPhone: String(formData.get("phone") || "").trim(),
        customerEmail: String(formData.get("email") || "").trim(),
        productName: String(formData.get("product") || "").trim(),
        quantity: Number(formData.get("quantity")),
        message: String(formData.get("message") || "").trim(),
        organization: null,
        organizationId: null,
      };

      if (
        !payload.customerName ||
        !payload.customerPhone ||
        !payload.productName ||
        !Number.isSafeInteger(payload.quantity) ||
        payload.quantity < 1
      ) {
        setErrorMessage("Tafadhali jaza taarifa zote zinazohitajika kwa usahihi.");
        return;
      }

      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || result.message || "Imeshindwa kutuma quotation."
        );
      }

      // Show success only after database confirms successful saving.
      setQuoteReference(
        result.quote?.quoteNumber ||
        generateQuoteReference()
      );

      setSubmitted(true);
      form.reset();
    } catch (error) {
      console.error("INDIVIDUAL QUOTE SUBMISSION ERROR:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Kuna tatizo limetokea. Tafadhali jaribu tena."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  /* SUCCESS SCREEN */
  if (submitted) {
    return (
      <main className="min-h-screen bg-[#f5f1eb] px-6 py-16 text-[#241812]">
        <div className="mx-auto flex min-h-[80vh] max-w-3xl items-center justify-center">
          <div className="w-full rounded-[2rem] bg-white p-8 text-center shadow-xl md:p-12">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#f5f1eb] text-4xl">
              ✓
            </div>

            <p className="mt-8 text-sm font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
              Quote Request Received
            </p>

            <h1 className="mt-3 text-3xl font-bold md:text-4xl">
              Thank you for your request.
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#6b5548] md:text-base">
              Your quote request has been submitted successfully. Our team
              will review your requirements and get back to you with
              availability, pricing and supply options.
            </p>

            <div className="mx-auto mt-8 max-w-sm rounded-2xl bg-[#f5f1eb] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6b5548]">
                Your Quote Reference
              </p>

              <p className="mt-2 text-2xl font-bold tracking-wider text-[#8a5a35]">
                {quoteReference}
              </p>

              <p className="mt-2 text-xs text-[#6b5548]">
                Keep this reference for future communication.
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/"
                className="rounded-xl bg-[#241812] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#3a2920]"
              >
                Back to KLICL
              </Link>

              <button
                onClick={() => {
                  setSubmitted(false);
                  setQuoteReference("");
                  setErrorMessage("");
                }}
                className="rounded-xl border border-[#241812]/15 px-6 py-3 text-sm font-semibold text-[#241812] transition hover:bg-[#f5f1eb]"
              >
                Submit Another Request
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  /* QUOTE PAGE */
  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      {/* HEADER */}
      <section className="border-b border-[#241812]/10 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#8a5a35] transition hover:text-[#6f452a]"
          >
            ← Back to KLICL
          </Link>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="px-6 py-12 md:py-20">
        <div className="mx-auto max-w-6xl">
          {/* INTRO */}
          <div className="mb-10 max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
              Individual Quote
            </p>

            <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">
              Request a Quote
            </h1>

            <p className="mt-4 text-base leading-7 text-[#6b5548] md:text-lg">
              Tell us what you need and our team will help you with product
              availability, pricing and supply options.
            </p>
          </div>

          {/* QUOTE CARD */}
          <div className="grid overflow-hidden rounded-[2rem] bg-white shadow-2xl lg:grid-cols-[0.8fr_1.2fr]">
            {/* IMAGE SIDE */}
            <div
              className="relative min-h-[420px] overflow-hidden lg:min-h-full"
              style={{
                backgroundImage: "url('/images/quote-bg.jpg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div className="absolute inset-0 bg-[#241812]/45" />

              <div className="relative flex h-full min-h-[420px] flex-col justify-end p-7 text-white md:p-10">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#d8b08a]">
                  KLICL
                </p>

                <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">
                  Quality products.
                  <br />
                  Reliable supply.
                </h2>

                <p className="mt-4 max-w-md text-sm leading-6 text-white/75">
                  Tell us what you are looking for and our team will help
                  you find the right KLICL product for your needs.
                </p>
              </div>
            </div>

            {/* FORM SIDE */}
            <div className="p-6 md:p-10">
              <div className="mb-8">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                  Get Started
                </p>

                <h2 className="mt-2 text-2xl font-bold md:text-3xl">
                  Your Quote Details
                </h2>

                <p className="mt-3 text-sm leading-6 text-[#6b5548]">
                  Complete the form below and our team will contact you.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="grid gap-5">
                {/* NAME + PHONE */}
                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Full Name
                    </label>

                    <input
                      type="text"
                      name="name"
                      placeholder="Your full name"
                      required
                      className="w-full rounded-xl border border-[#e4d8cd] bg-[#faf7f3] px-4 py-3.5 outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Phone / WhatsApp
                    </label>

                    <input
                      type="tel"
                      name="phone"
                      placeholder="+255..."
                      required
                      className="w-full rounded-xl border border-[#e4d8cd] bg-[#faf7f3] px-4 py-3.5 outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                    />
                  </div>
                </div>

                {/* EMAIL */}
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Email
                    <span className="ml-2 font-normal text-[#6b5548]">
                      (Optional)
                    </span>
                  </label>

                  <input
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#e4d8cd] bg-[#faf7f3] px-4 py-3.5 outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  />
                </div>

                {/* PRODUCT */}
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    What are you interested in?
                  </label>

                  <select
                    name="product"
                    required
                    defaultValue=""
                    className="w-full rounded-xl border border-[#e4d8cd] bg-[#faf7f3] px-4 py-3.5 outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  >
                    <option value="" disabled>
                      Select a product or service
                    </option>

                    <option>Military Boots</option>
                    <option>School Shoes</option>
                    <option>Safety Footwear</option>
                    <option>Civilian Shoes</option>
                    <option>Leather</option>
                    <option>Leather Articles</option>
                    <option>Slippers</option>
                    <option>Soles</option>
                    <option>Custom Manufacturing</option>
                    <option>Bulk Supply</option>
                  </select>
                </div>

                {/* QUANTITY */}
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Estimated Quantity
                  </label>

                  <input
                    type="number"
                    name="quantity"
                    min="1"
                    step="1"
                    placeholder="e.g. 2"
                    required
                    className="w-full rounded-xl border border-[#e4d8cd] bg-[#faf7f3] px-4 py-3.5 outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  />
                </div>

                {/* MESSAGE */}
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Requirements / Message
                  </label>

                  <textarea
                    name="message"
                    rows={4}
                    required
                    placeholder="Tell us about the product, size, colour, delivery location or any other requirements..."
                    className="w-full resize-none rounded-xl border border-[#e4d8cd] bg-[#faf7f3] px-4 py-3.5 outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                  />
                </div>

                {/* INFO */}
                <div className="rounded-2xl bg-[#f5f1eb] p-4 text-sm leading-6 text-[#6b5548]">
                  <strong className="text-[#241812]">
                    What happens next?
                  </strong>

                  <p className="mt-1">
                    Our team will review your request and contact you with
                    pricing, availability and the next steps.
                  </p>
                </div>

                {/* ERROR MESSAGE */}
                {errorMessage && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    {errorMessage}
                  </div>
                )}

                {/* SUBMIT */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center rounded-xl bg-[#8a5a35] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#6f452a] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Submitting..." : "Send Quote Request"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#241812]/10 bg-[#241812] px-6 py-8 text-center text-sm text-white/60">
        © {new Date().getFullYear()} KILIMANJARO INTERNATIONAL LEATHER
        INDUSTRIES CO. LTD. All rights reserved.
      </footer>
    </main>
  );
}
