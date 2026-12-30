
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";

type InquiryResponse = {
  success: boolean;
  message?: string;
  error?: string;
  inquiry?: {
    inquiryNumber: string;
    status: string;
  };
};

export default function InquiryPage() {
  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    productName: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<InquiryResponse | null>(null);

  function updateField(
    field: keyof typeof form,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess(null);

    if (!form.customerEmail.trim() && !form.customerPhone.trim()) {
      setError("Tafadhali weka email au namba ya simu ili timu yetu iweze kuwasiliana nawe.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result: InquiryResponse = await response.json();

      if (!response.ok || !result.success) {
        setError(result.error || "Imeshindwa kutuma inquiry yako.");
        return;
      }

      setSuccess(result);

      setForm({
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        productName: "",
        subject: "",
        message: "",
      });
    } catch (submitError) {
      console.error("INQUIRY SUBMISSION ERROR:", submitError);
      setError("Imeshindwa kuwasiliana na server. Tafadhali jaribu tena.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      <Navbar />

      <section className="mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-20">
        <Link
          href="/"
          className="text-sm font-semibold text-[#8a5a35] hover:underline"
        >
          ← Back to Home
        </Link>

        <div className="mt-8 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#8a5a35]">
            KLICL CUSTOMER SUPPORT
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">
            Product Inquiry
          </h1>

          <p className="mt-5 text-base leading-7 text-[#6b5548]">
            Have a question about our leather and footwear products?
            Send us your inquiry about product availability, prices,
            quality or any other information. Our team will get back to you.
          </p>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-[1fr_300px]">
          <div className="bg-white p-6 shadow-sm md:p-9">
            {success ? (
              <div className="py-8">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl text-green-700">
                  ✓
                </div>

                <h2 className="mt-6 text-2xl font-bold">
                  Inquiry received!
                </h2>

                <p className="mt-3 leading-7 text-[#6b5548]">
                  {success.message ||
                    "Your inquiry has been received successfully."}
                </p>

                {success.inquiry?.inquiryNumber && (
                  <p className="mt-4 text-sm">
                    Reference number:{" "}
                    <strong>{success.inquiry.inquiryNumber}</strong>
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setSuccess(null)}
                  className="mt-8 bg-[#241812] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#8a5a35]"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Full Name *
                  </label>
                  <input
                    required
                    maxLength={150}
                    value={form.customerName}
                    onChange={(event) =>
                      updateField("customerName", event.target.value)
                    }
                    placeholder="Enter your full name"
                    className="w-full border border-[#241812]/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
                  />
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={form.customerEmail}
                      onChange={(event) =>
                        updateField("customerEmail", event.target.value)
                      }
                      placeholder="you@example.com"
                      className="w-full border border-[#241812]/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={form.customerPhone}
                      onChange={(event) =>
                        updateField("customerPhone", event.target.value)
                      }
                      placeholder="+255..."
                      className="w-full border border-[#241812]/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
                    />
                  </div>
                </div>

                <p className="-mt-4 text-xs text-[#6b5548]">
                  Please provide at least one contact method: email or phone.
                </p>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Product Name
                  </label>
                  <input
                    value={form.productName}
                    onChange={(event) =>
                      updateField("productName", event.target.value)
                    }
                    placeholder="Which KLICL product are you asking about?"
                    className="w-full border border-[#241812]/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Inquiry Subject *
                  </label>
                  <input
                    required
                    maxLength={200}
                    value={form.subject}
                    onChange={(event) =>
                      updateField("subject", event.target.value)
                    }
                    placeholder="e.g. Product availability and price"
                    className="w-full border border-[#241812]/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Your Message *
                  </label>
                  <textarea
                    required
                    maxLength={5000}
                    rows={6}
                    value={form.message}
                    onChange={(event) =>
                      updateField("message", event.target.value)
                    }
                    placeholder="Please explain what you would like to know..."
                    className="w-full resize-y border border-[#241812]/15 bg-white px-4 py-3 text-sm leading-6 outline-none transition focus:border-[#8a5a35]"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#241812] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#8a5a35] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Sending Inquiry..." : "Submit Inquiry"}
                </button>

                <p className="text-xs leading-5 text-[#6b5548]">
                  By submitting this form, you agree that KLICL may use
                  your contact details to respond to your inquiry.
                </p>
              </form>
            )}
          </div>

          <aside className="h-fit bg-[#241812] p-7 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d8b08a]">
              Need assistance?
            </p>

            <h2 className="mt-4 text-2xl font-bold">
              We are here to help.
            </h2>

            <p className="mt-4 text-sm leading-7 text-white/70">
              Our team can help you with product information, availability,
              pricing, quality and other questions about KLICL products.
            </p>

            <div className="mt-8 border-t border-white/15 pt-6">
              <p className="text-sm font-semibold text-[#d8b08a]">
                Business quotations?
              </p>

              <p className="mt-2 text-sm leading-6 text-white/70">
                If you represent a school, company, NGO or institution,
                use our organization portal to submit a formal quotation request.
              </p>

              <Link
                href="/organizations"
                className="mt-5 inline-block text-sm font-bold text-white underline underline-offset-4 hover:text-[#d8b08a]"
              >
                Visit Organization Portal →
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
