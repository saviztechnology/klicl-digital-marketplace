
"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type QuoteStatus =
  | "PENDING"
  | "REVIEWING"
  | "SENT"
  | "ACCEPTED"
  | "REJECTED"
  | "EXPIRED";

type Quote = {
  id: string;
  quoteNumber?: string;
  organizationId?: string;
  organization?: string;
  organizationName?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  productName?: string;
  quantity?: number;
  unitPrice?: number | string | null;
  totalPrice?: number | string | null;
  currency?: string;
  message?: string;
  adminNotes?: string;
  status: QuoteStatus;
  createdAt?: string;
  updatedAt?: string;
  expiresAt?: string | null;
};

type Organization = {
  id?: string;
};

const statusLabels: Record<string, string> = {
  PENDING: "Pending",
  REVIEWING: "Under Review",
  SENT: "Quotation Sent",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  EXPIRED: "Expired",
};

const progressSteps = [
  { key: "PENDING", label: "Request Submitted" },
  { key: "REVIEWING", label: "Under Review" },
  { key: "SENT", label: "Quotation Sent" },
  { key: "ACCEPTED", label: "Accepted" },
];

function money(
  value: number | string | null | undefined,
  currency = "TZS"
) {
  if (value === null || value === undefined || value === "") {
    return "Not provided";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) return String(value);

  return `${currency} ${amount.toLocaleString("en-TZ", {
    maximumFractionDigits: 2,
  })}`;
}

function dateText(value?: string | null) {
  if (!value) return "Not provided";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not provided";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Dar_es_Salaam",
  });
}

function Detail({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="border-b border-[#241812]/10 py-4 last:border-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#806b5c]">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-medium text-[#241812]">
        {value === null || value === undefined || value === ""
          ? "Not provided"
          : String(value)}
      </p>
    </div>
  );
}

export default function RequestDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [request, setRequest] = useState<Quote | null>(null);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [decisionLoading, setDecisionLoading] = useState(false);
  const [decisionMessage, setDecisionMessage] = useState("");
  const [decisionError, setDecisionError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadRequest() {
      try {
        setLoading(true);
        setLoadError("");

        const loggedIn =
          localStorage.getItem("klicl-organization-logged-in") === "true";
        const savedOrganization =
          localStorage.getItem("klicl-organization");

        if (!loggedIn || !savedOrganization) {
          router.replace("/organizations/login");
          return;
        }

        let parsedOrganization: Organization;

        try {
          parsedOrganization = JSON.parse(savedOrganization);
        } catch {
          throw new Error("Organization account information is invalid.");
        }

        if (!parsedOrganization.id) {
          throw new Error("Organization account information was not found.");
        }

        if (!cancelled) {
          setOrganization(parsedOrganization);
        }

        const response = await fetch(
          `/api/quotes/${encodeURIComponent(id)}?organizationId=${encodeURIComponent(
            String(parsedOrganization.id)
          )}`,
          {
            method: "GET",
            headers: { Accept: "application/json" },
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error ||
              result.message ||
              "Unable to load quotation details."
          );
        }

        const quote: Quote = result.quote || result.request || result;

        if (!cancelled) {
          setRequest(quote);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "An unexpected error occurred."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadRequest();

    return () => {
      cancelled = true;
    };
  }, [id, router]);

  async function handleQuotationDecision(
    status: "ACCEPTED" | "REJECTED"
  ) {
    if (!request || decisionLoading) return;

    setDecisionLoading(true);
    setDecisionMessage("");
    setDecisionError("");

    try {
      const response = await fetch(
        `/api/quotes/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          credentials: "same-origin",
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error ||
            result.message ||
            "The quotation decision could not be saved."
        );
      }

      const updatedQuote = result.quote || result.request;

      setRequest((current) =>
        current
          ? {
              ...current,
              ...(updatedQuote || {}),
              status,
            }
          : current
      );

      setDecisionMessage(
        status === "ACCEPTED"
          ? "Your quotation acceptance has been recorded."
          : "Your quotation rejection has been recorded."
      );
    } catch (error) {
      setDecisionError(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred."
      );
    } finally {
      setDecisionLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f5f1eb] px-5 py-16">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#241812]/15 border-t-[#8a5a35]" />
          <p className="mt-4 text-sm text-[#6b5548]">
            Loading quotation details...
          </p>
        </div>
      </main>
    );
  }

  if (loadError || !request) {
    return (
      <main className="min-h-screen bg-[#f5f1eb] px-5 py-16">
        <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-8">
          <h1 className="text-2xl font-bold text-[#241812]">
            Unable to Open Quotation
          </h1>
          <p className="mt-3 text-sm leading-6 text-red-700">
            {loadError || "The requested quotation could not be found."}
          </p>
          <Link
            href="/organizations/dashboard"
            className="mt-6 inline-flex rounded-xl bg-[#241812] px-5 py-3 text-sm font-semibold text-white"
          >
            Back to Dashboard
          </Link>
        </div>
      </main>
    );
  }

  const currency = request.currency || "TZS";
  const quantity = Number(request.quantity || 0);

  const unitPrice =
    request.unitPrice === null || request.unitPrice === undefined
      ? null
      : Number(request.unitPrice);

  const totalPrice =
    request.totalPrice === null || request.totalPrice === undefined
      ? null
      : Number(request.totalPrice);

  const quotationReady =
    ["SENT", "ACCEPTED", "REJECTED"].includes(request.status) &&
    unitPrice !== null &&
    totalPrice !== null;

  const statusIndex = progressSteps.findIndex(
    (step) => step.key === request.status
  );

  const canDecide = request.status === "SENT";

  // PDF route in app/api/quotes/[id]/pdf/route.ts
  const quotationPdfUrl = organization?.id
    ? `/api/quotes/${encodeURIComponent(id)}/pdf?organizationId=${encodeURIComponent(
        String(organization.id)
      )}`
    : "";

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      <header className="border-b border-[#241812]/10 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5">
          <Link
            href="/organizations/dashboard"
            className="text-lg font-extrabold tracking-tight"
          >
            KLICL <span className="text-[#8a5a35]">Digital</span>
          </Link>

          <Link
            href="/organizations/dashboard"
            className="text-sm font-semibold text-[#6b5548] hover:text-[#241812]"
          >
            ← My Requests
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8a5a35]">
            Organization Portal
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Quotation Details
          </h1>
          <p className="mt-3 text-sm text-[#6b5548]">
            Review your request, quotation, pricing, and current status.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <section className="space-y-8">
            <div className="rounded-2xl border border-[#241812]/10 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#8a5a35]">
                    Request Reference
                  </p>
                  <h2 className="mt-2 break-all text-xl font-extrabold">
                    {request.quoteNumber || request.id}
                  </h2>
                  <p className="mt-2 text-sm text-[#6b5548]">
                    Submitted {dateText(request.createdAt)}
                  </p>
                </div>
                <span className="rounded-full bg-[#f5f1eb] px-4 py-2 text-xs font-bold text-[#6b5548]">
                  {statusLabels[request.status] || request.status}
                </span>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[#f5f1eb] p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#806b5c]">
                    Product
                  </p>
                  <p className="mt-2 text-lg font-bold">
                    {request.productName || "Product request"}
                  </p>
                </div>
                <div className="rounded-xl bg-[#f5f1eb] p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#806b5c]">
                    Quantity
                  </p>
                  <p className="mt-2 text-lg font-bold">
                    {quantity.toLocaleString("en-TZ")}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <Detail
                  label="Request Message"
                  value={request.message || "No additional message"}
                />
                <Detail
                  label="Quotation Status"
                  value={statusLabels[request.status] || request.status}
                />
                <Detail
                  label="Last Updated"
                  value={dateText(request.updatedAt)}
                />
                <Detail
                  label="Quotation Expiry"
                  value={dateText(request.expiresAt)}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#241812]/10 bg-white p-6 sm:p-8">
              <h2 className="text-xl font-extrabold">Request Progress</h2>
              <p className="mt-2 text-sm leading-6 text-[#6b5548]">
                Follow the progress of your quotation from submission to
                decision.
              </p>

              <div className="mt-6 space-y-5">
                {progressSteps.map((step, index) => {
                  const completed =
                    statusIndex >= 0 && index <= statusIndex;

                  return (
                    <div key={step.key} className="flex items-start gap-4">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          completed
                            ? "bg-[#8a5a35] text-white"
                            : "bg-[#f5f1eb] text-[#806b5c]"
                        }`}
                      >
                        {completed ? "✓" : index + 1}
                      </div>
                      <div className="pt-1">
                        <p
                          className={`text-sm font-bold ${
                            completed
                              ? "text-[#241812]"
                              : "text-[#806b5c]"
                          }`}
                        >
                          {step.label}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {["REJECTED", "EXPIRED"].includes(request.status) && (
                <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-sm font-bold text-amber-900">
                    {statusLabels[request.status]}
                  </p>
                  <p className="mt-1 text-sm text-amber-800">
                    This quotation is no longer awaiting your decision.
                  </p>
                </div>
              )}
            </div>

            {quotationReady && (
              <div className="rounded-2xl border border-[#241812]/10 bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#8a5a35]">
                      Official Quotation
                    </p>
                    <h2 className="mt-2 text-xl font-extrabold">
                      Quotation Pricing
                    </h2>
                  </div>
                  <span className="rounded-full bg-green-50 px-3 py-2 text-xs font-bold text-green-800">
                    {statusLabels[request.status]}
                  </span>
                </div>

                <div className="mt-6 overflow-hidden rounded-xl border border-[#241812]/10">
                  <div className="grid grid-cols-2 gap-4 border-b border-[#241812]/10 p-4">
                    <p className="text-sm text-[#6b5548]">Product</p>
                    <p className="text-right text-sm font-bold">
                      {request.productName || "Product"}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 border-b border-[#241812]/10 p-4">
                    <p className="text-sm text-[#6b5548]">Quantity</p>
                    <p className="text-right text-sm font-bold">
                      {quantity.toLocaleString("en-TZ")}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 border-b border-[#241812]/10 p-4">
                    <p className="text-sm text-[#6b5548]">Unit Price</p>
                    <p className="text-right text-sm font-bold">
                      {money(unitPrice, currency)}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 bg-[#f5f1eb] p-4">
                    <p className="text-sm font-bold">Total Quotation</p>
                    <p className="text-right text-lg font-extrabold text-[#8a5a35]">
                      {money(totalPrice, currency)}
                    </p>
                  </div>
                </div>

                {request.adminNotes && (
                  <div className="mt-5 rounded-xl bg-[#f5f1eb] p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-[#806b5c]">
                      Message from KLICL
                    </p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6">
                      {request.adminNotes}
                    </p>
                  </div>
                )}

                <div className="mt-6 border-t border-[#241812]/10 pt-6">
                  <p className="text-sm leading-6 text-[#6b5548]">
                    Open the official quotation PDF to review or print
                    the document for your records.
                  </p>

                  {quotationPdfUrl ? (
                    <a
                      href={quotationPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#241812] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#8a5a35] sm:w-auto"
                    >
                      <span aria-hidden="true">📄</span>
                      View Quotation PDF
                      <span aria-hidden="true">↗</span>
                    </a>
                  ) : (
                    <p className="mt-4 text-sm text-red-700">
                      Organization information is missing. Please log in again.
                    </p>
                  )}
                </div>
              </div>
            )}

            {canDecide && (
              <div className="rounded-2xl border border-[#241812]/10 bg-white p-6 sm:p-8">
                <h2 className="text-xl font-extrabold">Your Decision</h2>
                <p className="mt-2 text-sm leading-6 text-[#6b5548]">
                  Review the official quotation before accepting or
                  rejecting KLICL&apos;s offer.
                </p>

                {decisionMessage && (
                  <div
                    role="status"
                    className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
                  >
                    {decisionMessage}
                  </div>
                )}

                {decisionError && (
                  <div
                    role="alert"
                    className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                  >
                    {decisionError}
                  </div>
                )}

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={decisionLoading}
                    onClick={() => handleQuotationDecision("ACCEPTED")}
                    className="rounded-xl bg-green-700 px-5 py-4 text-sm font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {decisionLoading ? "Processing..." : "✓ Accept Quotation"}
                  </button>

                  <button
                    type="button"
                    disabled={decisionLoading}
                    onClick={() => {
                      if (
                        window.confirm(
                          "Are you sure you want to reject this quotation?"
                        )
                      ) {
                        handleQuotationDecision("REJECTED");
                      }
                    }}
                    className="rounded-xl border border-red-200 bg-white px-5 py-4 text-sm font-bold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {decisionLoading ? "Processing..." : "✕ Reject Quotation"}
                  </button>
                </div>
              </div>
            )}
          </section>

          <aside className="space-y-8">
            <div className="rounded-2xl border border-[#241812]/10 bg-white p-6">
              <h2 className="text-lg font-extrabold">Organization Details</h2>
              <div className="mt-4">
                <Detail
                  label="Organization"
                  value={
                    request.organization ||
                    request.organizationName ||
                    request.customerName
                  }
                />
                <Detail label="Contact Person" value={request.customerName} />
                <Detail label="Email" value={request.customerEmail} />
                <Detail label="Phone" value={request.customerPhone} />
              </div>
            </div>

            <div className="rounded-2xl bg-[#241812] p-6 text-white">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#d7b89e]">
                KLICL
              </p>
              <h2 className="mt-3 text-xl font-extrabold">Need Assistance?</h2>
              <p className="mt-3 text-sm leading-6 text-white/75">
                Contact the KLICL team if you have questions about
                your quotation or its terms.
              </p>
              <Link
                href="/contact"
                className="mt-5 inline-flex rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#241812] transition hover:bg-[#f5f1eb]"
              >
                Contact KLICL
              </Link>
            </div>

            <Link
              href="/organizations/dashboard"
              className="flex w-full items-center justify-center rounded-xl border border-[#241812]/15 bg-white px-5 py-4 text-sm font-bold text-[#241812] transition hover:bg-[#f5f1eb]"
            >
              ← Back to Organization Dashboard
            </Link>
          </aside>
        </div>
      </div>

      <footer className="mt-12 border-t border-[#241812]/10 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-6 text-center text-xs text-[#806b5c]">
          © {new Date().getFullYear()} Kilimanjaro International
          Leather Industries Co. Ltd. — Ngozi zetu, bidhaa zetu.
        </div>
      </footer>
    </main>
  );
}
