
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function formatDate(date) {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-GB");
}

function formatStatus(status) {
  if (!status) return "Pending";

  return String(status)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusStyle(status) {
  switch (String(status || "PENDING").toUpperCase()) {
    case "ACCEPTED":
      return "bg-green-100 text-green-700";
    case "REJECTED":
    case "EXPIRED":
      return "bg-red-100 text-red-700";
    case "SENT":
      return "bg-blue-100 text-blue-700";
    case "REVIEWING":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-yellow-100 text-yellow-700";
  }
}

export default function OrganizationRequestsPage() {
  const router = useRouter();

  const [organization, setOrganization] = useState(null);
  const [requests, setRequests] = useState([]);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [loadError, setLoadError] = useState("");

  
const loadRequests = useCallback(async (organizationId) => {
  setLoadingRequests(true);
  setLoadError("");

  try {
    const response = await fetch(
      `/api/quotes?organizationId=${encodeURIComponent(String(organizationId))}`,
      {
        method: "GET",
        cache: "no-store",
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || "Imeshindwa kupata maombi yako."
      );
    }

    const quotes = Array.isArray(result.quotes)
      ? result.quotes
      : [];

    console.log("Organization ID:", organizationId);
    console.log("Quotes received:", quotes.length);
    console.log("Quotes data:", quotes);

    // API tayari inachuja kwa organizationId.
    // Tumia fallback kwa tahadhari ikiwa property haijarudishwa.
    const ownRequests = quotes.filter(
      (quote) =>
        quote.organizationId == null ||
        String(quote.organizationId) === String(organizationId)
    );

    setRequests(ownRequests);
  } catch (error) {
    console.error("Failed to load organization requests:", error);

    setLoadError(
      error instanceof Error
        ? error.message
        : "Imeshindwa kupakia maombi. Tafadhali jaribu tena."
    );
  } finally {
    setLoadingRequests(false);
  }
}, []);


  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      let parsedOrganization;

      try {
        const isLoggedIn =
          localStorage.getItem("klicl-organization-logged-in") ===
          "true";

        const savedOrganization = localStorage.getItem(
          "klicl-organization"
        );

        if (!isLoggedIn || !savedOrganization) {
          router.replace("/organizations/login");
          return;
        }

        parsedOrganization = JSON.parse(savedOrganization);

        if (!parsedOrganization?.id) {
          localStorage.removeItem("klicl-organization-logged-in");
          router.replace("/organizations/login");
          return;
        }

        if (!cancelled) {
          setOrganization(parsedOrganization);
        }
      } catch (error) {
        console.error("Organization authentication error:", error);
        localStorage.removeItem("klicl-organization-logged-in");
        router.replace("/organizations/login");
        return;
      } finally {
        if (!cancelled) {
          setCheckingAuth(false);
        }
      }

      if (parsedOrganization?.id && !cancelled) {
        await loadRequests(parsedOrganization.id);
      }
    }

    initialize();

    return () => {
      cancelled = true;
    };
  }, [router, loadRequests]);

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
                My Requests
              </h1>

              <p className="mt-2 text-sm text-white/60">
                View and track your requests sent to KLICL.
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
        <div className="mx-auto max-w-7xl">
          {organization && (
            <div className="mb-8 rounded-3xl bg-white p-6 shadow-sm">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                    Organization
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-[#241812]">
                    {organization.organizationName || "Organization"}
                  </h2>

                  <p className="mt-1 text-sm text-[#6b5548]">
                    {organization.organizationType || "Organization"}{" "}
                    {" • "}
                    {[organization.region, organization.district]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => loadRequests(organization.id)}
                    disabled={loadingRequests}
                    className="rounded-xl border border-[#241812]/20 px-5 py-3 text-sm font-semibold text-[#241812] transition hover:bg-[#f5f1eb] disabled:opacity-50"
                  >
                    {loadingRequests ? "Refreshing..." : "↻ Refresh"}
                  </button>

                  <Link
                    href="/organizations/quote"
                    className="inline-flex items-center justify-center rounded-xl bg-[#241812] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#8a5a35]"
                  >
                    + New Request
                  </Link>
                </div>
              </div>
            </div>
          )}

          {loadError && (
            <div
              role="alert"
              className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
            >
              <p className="font-semibold">Imeshindwa kupakia maombi.</p>
              <p className="mt-1">{loadError}</p>

              {organization && (
                <button
                  type="button"
                  onClick={() => loadRequests(organization.id)}
                  className="mt-3 font-bold underline"
                >
                  Jaribu tena
                </button>
              )}
            </div>
          )}

          {loadingRequests ? (
            <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#8a5a35]/20 border-t-[#8a5a35]" />
              <p className="mt-5 text-sm font-semibold text-[#241812]">
                Loading your requests...
              </p>
            </div>
          ) : !loadError && requests.length === 0 ? (
            <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#8a5a35]/10 text-4xl">
                📦
              </div>

              <h2 className="mt-6 text-2xl font-bold text-[#241812]">
                No Requests Yet
              </h2>

              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#6b5548]">
                No requests linked to this organization were found. New
                quotations submitted with this organization ID will appear
                here.
              </p>

              <Link
                href="/organizations/quote"
                className="mt-7 inline-flex rounded-xl bg-[#241812] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#8a5a35]"
              >
                Request a Quote →
              </Link>
            </div>
          ) : !loadError ? (
            <div>
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                  Request History
                </p>

                <h2 className="mt-2 text-2xl font-bold text-[#241812]">
                  Your Requests
                </h2>

                <p className="mt-1 text-sm text-[#6b5548]">
                  Showing {requests.length}{" "}
                  {requests.length === 1 ? "request" : "requests"} from your
                  organization.
                </p>
              </div>

              <div className="space-y-5">
                {requests.map((request) => (
                  <article
                    key={request.id}
                    className="rounded-3xl bg-white p-6 shadow-sm transition duration-300 hover:shadow-md"
                  >
                    <div className="flex flex-col justify-between gap-5 md:flex-row">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-lg font-bold text-[#241812]">
                            {request.productName || "Product Request"}
                          </h3>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(
                              request.status
                            )}`}
                          >
                            {formatStatus(request.status)}
                          </span>
                        </div>

                        <p className="mt-2 text-xs text-[#8a5a35]">
                          Quote Reference:{" "}
                          {request.quoteNumber || request.id}
                        </p>
                      </div>

                      <div className="text-left md:text-right">
                        <p className="text-xs text-[#6b5548]">
                          Submitted
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#241812]">
                          {formatDate(request.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-4 border-t border-[#241812]/10 pt-5 sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-[#8a5a35]">
                          Quantity
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#241812]">
                          {request.quantity ?? "Not specified"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#8a5a35]">
                          Contact Person
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#241812]">
                          {request.customerName ||
                            organization?.contactPerson ||
                            "N/A"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-[#8a5a35]">
                          Request Type
                        </p>
                        <p className="mt-1 text-sm font-semibold text-[#241812]">
                          Quote Request
                        </p>
                      </div>
                    </div>

                    
{request.message && (
  <div className="mt-5 rounded-2xl bg-[#f5f1eb] p-4">
    <p className="text-xs font-semibold text-[#8a5a35]">
      Request Details
    </p>
    <p className="mt-2 whitespace-pre-line text-sm leading-6 text-[#6b5548]">
      {request.message}
    </p>
  </div>
)}

{request.adminNotes?.trim() && (
  <div className="mt-5 rounded-2xl border border-green-200 bg-green-50 p-5">
    <div className="flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-green-700">
        ✓
      </span>
      <h4 className="font-bold text-green-900">
        KLICL Response
      </h4>
    </div>

    <p className="mt-3 whitespace-pre-line text-sm leading-7 text-green-900">
      {request.adminNotes}
    </p>
  </div>
)}

<Link
  href={`/organizations/requests/${encodeURIComponent(String(request.id))}`}
  className="mt-5 inline-flex rounded-xl bg-[#241812] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#8a5a35]"
>
  View Request Details →
</Link>

                  </article>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-10 rounded-3xl bg-[#8a5a35] p-7 text-white">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/60">
                  Need Assistance?
                </p>

                <h2 className="mt-2 text-xl font-bold">
                  Talk directly with KLICL.
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-white/75">
                  Our team can help with product availability, bulk orders,
                  institutional supply and custom manufacturing.
                </p>
              </div>

              <a
                href="https://wa.me/255736389389"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#241812] transition hover:bg-[#f5f1eb]"
              >
                WhatsApp KLICL
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
