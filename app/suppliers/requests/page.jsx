
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SupplierRequestsPage() {
  const router = useRouter();

  const [supplier, setSupplier] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      // Get the currently authenticated user from the server.
      const meResponse = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      if (meResponse.status === 401) {
        router.replace("/suppliers/login");
        return;
      }

      const meData = await meResponse.json();
      const currentUser = meData.user ?? meData;

      if (
        !meResponse.ok ||
        currentUser.role !== "SUPPLIER" ||
        !currentUser.supplierProfile
      ) {
        setError(
          meData.message ||
            "Supplier account could not be verified. Please log in again."
        );
        return;
      }

      const profile = currentUser.supplierProfile;
      setSupplier(profile);

      // Keep legacy supplier information available to older pages.
      try {
        localStorage.setItem("klicl-supplier", JSON.stringify(profile));
      } catch {
        // The database response remains the source of truth.
      }

      // Load requests from PostgreSQL through the existing API.
      const response = await fetch("/api/suppliers/supply-requests", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/suppliers/login");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to load your supply requests."
        );
      }

      setRequests(Array.isArray(data.requests) ? data.requests : []);
    } catch (err) {
      console.error("Error loading supplier requests:", err);
      setError(err.message || "An error occurred while loading requests.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      localStorage.removeItem("klicl-supplier-auth");
      router.replace("/suppliers/login");
      router.refresh();
    }
  };

  const getMaterialName = (request) => {
    if (request?.material === "Other") {
      return supplier?.otherSupplyType || "Other";
    }

    return request?.material || "Not specified";
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return String(date);
    }

    return parsed.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  const formatPrice = (price) => {
    if (price === null || price === undefined || price === "") {
      return null;
    }

    const amount = Number(price);

    if (!Number.isFinite(amount)) {
      return String(price);
    }

    return `TZS ${amount.toLocaleString("en-TZ")}`;
  };

  const getStatus = (status) => {
    const normalized = String(status || "PENDING").toUpperCase();

    const labels = {
      PENDING: "Pending",
      UNDER_REVIEW: "Under Review",
      ACCEPTED: "Accepted",
      REJECTED: "Rejected",
      FULFILLED: "Fulfilled",
      COMPLETED: "Completed",
    };

    return labels[normalized] || normalized.replaceAll("_", " ");
  };

  const getStatusClass = (status) => {
    const normalized = String(status || "PENDING").toUpperCase();

    switch (normalized) {
      case "ACCEPTED":
        return "bg-green-100 text-green-700 border-green-200";
      case "REJECTED":
        return "bg-red-100 text-red-700 border-red-200";
      case "FULFILLED":
      case "COMPLETED":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "UNDER_REVIEW":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "PENDING":
      default:
        return "bg-[#f5e7d8] text-[#8a5a35] border-[#e5d0bb]";
    }
  };

  const totalRequests = requests.length;

  const pendingRequests = requests.filter(
    (request) => getStatus(request.status) === "Pending"
  ).length;

  const underReviewRequests = requests.filter(
    (request) => getStatus(request.status) === "Under Review"
  ).length;

  const acceptedRequests = requests.filter(
    (request) => getStatus(request.status) === "Accepted"
  ).length;

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f5f1eb] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#e5d8ca] border-t-[#8a5a35] rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#6f5a4b]">
            Loading your supply requests...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      <header className="bg-[#241812] text-white">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <Link
              href="/suppliers/dashboard"
              className="text-xl md:text-2xl font-bold tracking-wide hover:text-[#d8b28c] transition"
            >
              KLICL Supplier Portal
            </Link>
            <p className="text-sm text-[#d8c8bc] mt-1">
              Manage your supply requests
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Link
              href="/suppliers/dashboard"
              className="px-4 py-2 rounded-lg border border-[#6f5748] text-sm font-medium hover:bg-[#35251d] transition"
            >
              Dashboard
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg bg-white text-[#241812] text-sm font-semibold hover:bg-[#f0e8e1] transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8">
          <div>
            <p className="text-sm font-semibold text-[#8a5a35] uppercase tracking-wider mb-2">
              Supplier Account
            </p>
            <h1 className="text-3xl md:text-4xl font-bold">
              My Supply Requests
            </h1>
            <p className="text-[#6f5a4b] mt-2 max-w-2xl">
              Track all supply requests submitted from your supplier account.
            </p>
          </div>

          <div className="flex gap-3 flex-wrap">
            <button
              onClick={loadRequests}
              className="px-5 py-3 rounded-xl border border-[#cdbbaa] text-[#8a5a35] font-semibold hover:bg-white transition"
            >
              Refresh
            </button>
            <Link
              href="/suppliers/supply-request"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#8a5a35] text-white font-semibold hover:bg-[#704728] transition shadow-sm"
            >
              + New Supply Request
            </Link>
          </div>
        </div>

        {supplier && (
          <div className="bg-white border border-[#e6ddd5] rounded-2xl p-5 mb-8 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-sm text-[#806e61] mb-1">
                  Logged in as
                </p>
                <h2 className="text-lg font-bold">
                  {supplier.fullName || "Supplier"}
                </h2>
                {supplier.businessName && (
                  <p className="text-sm text-[#6f5a4b] mt-1">
                    {supplier.businessName}
                  </p>
                )}
              </div>
              <div className="text-sm text-[#6f5a4b]">
                <span className="font-semibold text-[#241812]">
                  Supplier ID:
                </span>{" "}
                {supplier.id}
              </div>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 mb-6"
          >
            <p className="font-semibold">Unable to load requests</p>
            <p className="text-sm mt-1">{error}</p>
            <button
              onClick={loadRequests}
              className="mt-3 underline font-semibold"
            >
              Try again
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {[
            {
              title: "Total Requests",
              value: totalRequests,
              description: "All your requests",
            },
            {
              title: "Pending",
              value: pendingRequests,
              description: "Awaiting review",
            },
            {
              title: "Under Review",
              value: underReviewRequests,
              description: "Being evaluated",
            },
            {
              title: "Accepted",
              value: acceptedRequests,
              description: "Accepted requests",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white border border-[#e6ddd5] rounded-2xl p-6 shadow-sm"
            >
              <p className="text-sm text-[#806e61]">{item.title}</p>
              <p className="text-3xl font-bold mt-2">{item.value}</p>
              <p className="text-xs text-[#8a5a35] mt-2">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        {requests.length === 0 ? (
          <div className="bg-white border border-[#e6ddd5] rounded-2xl p-10 md:p-14 text-center shadow-sm">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#f5e7d8] flex items-center justify-center mb-5">
              <span className="text-2xl">📦</span>
            </div>
            <h2 className="text-2xl font-bold mb-3">
              No Supply Requests Yet
            </h2>
            <p className="text-[#6f5a4b] max-w-lg mx-auto mb-7">
              You have not submitted any supply requests yet, or no requests
              were returned for this supplier account.
            </p>
            <Link
              href="/suppliers/supply-request"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#8a5a35] text-white font-semibold hover:bg-[#704728] transition"
            >
              Create Supply Request
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {requests.map((request) => (
              <div
                key={request.id}
                className="bg-white border border-[#e6ddd5] rounded-2xl p-6 shadow-sm hover:shadow-md transition"
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <h2 className="text-xl font-bold">
                        {getMaterialName(request)}
                      </h2>
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-semibold ${getStatusClass(request.status)}`}
                      >
                        {getStatus(request.status)}
                      </span>
                    </div>

                    <p className="text-sm text-[#806e61] mt-2">
                      Request ID:{" "}
                      <span className="font-semibold text-[#4e392d]">
                        SR-{request.id}
                      </span>
                    </p>
                    <p className="text-xs text-[#927e70] mt-1">
                      Submitted: {formatDate(request.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-6 pt-6 border-t border-[#eee6df]">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-[#927e70]">
                      Quantity
                    </p>
                    <p className="font-semibold mt-1">
                      {String(request.quantity ?? "Not specified")}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wide text-[#927e70]">
                      Unit
                    </p>
                    <p className="font-semibold mt-1">
                      {request.unit || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wide text-[#927e70]">
                      Expected Supply Date
                    </p>
                    <p className="font-semibold mt-1">
                      {formatDate(request.supplyDate)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wide text-[#927e70]">
                      Supply Location
                    </p>
                    <p className="font-semibold mt-1 break-words">
                      {request.supplyLocation || "Not specified"}
                    </p>
                  </div>
                </div>

                {formatPrice(request.offeredPrice) !== null && (
                  <div className="mt-5 bg-[#faf7f4] border border-[#eee4dc] rounded-xl p-4">
                    <p className="text-xs uppercase tracking-wide text-[#927e70]">
                      Offered Price
                    </p>
                    <p className="font-bold text-[#8a5a35] mt-1">
                      {formatPrice(request.offeredPrice)}
                    </p>
                  </div>
                )}

                {request.additionalNotes && (
                  <div className="mt-4">
                    <p className="text-xs uppercase tracking-wide text-[#927e70]">
                      Additional Notes
                    </p>
                    <p className="text-sm text-[#5f4b3f] mt-1 leading-6">
                      {request.additionalNotes}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="bg-[#241812] text-white mt-16">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div>
              <p className="font-bold">
                KILIMANJARO INTERNATIONAL LEATHER INDUSTRIES CO. LTD
              </p>
              <p className="text-sm text-[#cbbcb1] mt-1">
                Supplier Portal
              </p>
            </div>

            <div className="flex flex-wrap gap-4 text-sm">
              <Link
                href="/suppliers/dashboard"
                className="text-[#d8c8bc] hover:text-white transition"
              >
                Dashboard
              </Link>
              <Link
                href="/suppliers/profile"
                className="text-[#d8c8bc] hover:text-white transition"
              >
                Profile
              </Link>
              <Link
                href="/suppliers/supply-request"
                className="text-[#d8c8bc] hover:text-white transition"
              >
                New Request
              </Link>
            </div>
          </div>

          <div className="border-t border-[#4b3930] mt-6 pt-5 text-xs text-[#a99a90]">
            © {new Date().getFullYear()} KLICL. All rights reserved.
          </div>
        </div>
      </footer>
    </main>
  );
}
