"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

export default function SupplierRequestDetailsPage() {
  const router = useRouter();
  const params = useParams();

  const requestId = params?.id;

  const [supplier, setSupplier] = useState(null);
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!requestId) return;

    const storedSupplier = localStorage.getItem("klicl-supplier");
    const storedAuth = localStorage.getItem("klicl-supplier-auth");

    // =========================
    // AUTH PROTECTION
    // =========================
    if (!storedSupplier || !storedAuth) {
      router.replace("/suppliers/login");
      return;
    }

    try {
      const parsedSupplier = JSON.parse(storedSupplier);
      const parsedAuth = JSON.parse(storedAuth);

      // Supplier must be logged in
      if (
        !parsedSupplier?.id ||
        !parsedAuth?.loggedIn ||
        parsedAuth?.supplierId !== parsedSupplier.id
      ) {
        localStorage.removeItem("klicl-supplier-auth");
        router.replace("/suppliers/login");
        return;
      }

      setSupplier(parsedSupplier);

      // =========================
      // LOAD REQUESTS
      // =========================
      const storedRequests =
        localStorage.getItem("klicl-supply-requests");

      if (!storedRequests) {
        setLoading(false);
        return;
      }

      const parsedRequests = JSON.parse(storedRequests);

      if (!Array.isArray(parsedRequests)) {
        setLoading(false);
        return;
      }

      // =========================
      // SUPPLIER ISOLATION
      // =========================
      // Request must belong to logged-in supplier
      const foundRequest = parsedRequests.find(
        (item) =>
          item?.id === requestId &&
          item?.supplierId === parsedSupplier.id
      );

      if (foundRequest) {
        setRequest(foundRequest);
      }

      setLoading(false);
    } catch (error) {
      console.error(
        "Error loading supplier request details:",
        error
      );

      localStorage.removeItem("klicl-supplier-auth");
      router.replace("/suppliers/login");
    }
  }, [requestId, router]);

  // =========================
  // LOGOUT
  // =========================
  const handleLogout = () => {
    localStorage.removeItem("klicl-supplier-auth");
    router.replace("/suppliers/login");
  };

  // =========================
  // MATERIAL NAME
  // =========================
  const getMaterialName = () => {
    if (!request) return "Not specified";

    if (request.material === "Other") {
      return supplier?.otherSupplyType || "Other";
    }

    return request.material || "Not specified";
  };

  // =========================
  // DATE FORMAT
  // =========================
  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // =========================
  // STATUS STYLE
  // =========================
  const getStatusClass = (status) => {
    switch (status) {
      case "Accepted":
        return "bg-green-100 text-green-700 border-green-200";

      case "Rejected":
        return "bg-red-100 text-red-700 border-red-200";

      case "Completed":
        return "bg-blue-100 text-blue-700 border-blue-200";

      case "Under Review":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";

      case "Pending":
      default:
        return "bg-[#f5e7d8] text-[#8a5a35] border-[#e5d0bb]";
    }
  };

  // =========================
  // LOADING
  // =========================
  if (loading) {
    return (
      <main className="min-h-screen bg-[#f5f1eb] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#e5d8ca] border-t-[#8a5a35] rounded-full animate-spin mx-auto mb-4"></div>

          <p className="text-[#6f5a4b]">
            Loading request details...
          </p>
        </div>
      </main>
    );
  }

  // =========================
  // REQUEST NOT FOUND
  // =========================
  if (!request) {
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
                Supply Request Details
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg bg-white text-[#241812] text-sm font-semibold hover:bg-[#f0e8e1] transition"
            >
              Logout
            </button>

          </div>
        </header>

        <section className="max-w-3xl mx-auto px-6 py-16">

          <div className="bg-white border border-[#e6ddd5] rounded-2xl p-10 text-center shadow-sm">

            <div className="w-16 h-16 mx-auto rounded-full bg-[#f5e7d8] flex items-center justify-center mb-5">
              <span className="text-2xl">🔍</span>
            </div>

            <h1 className="text-2xl font-bold mb-3">
              Request Not Found
            </h1>

            <p className="text-[#6f5a4b] max-w-lg mx-auto">
              This supply request does not exist, or it does not
              belong to your supplier account.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-3 mt-7">

              <Link
                href="/suppliers/requests"
                className="px-5 py-3 rounded-xl bg-[#8a5a35] text-white font-semibold hover:bg-[#704728] transition"
              >
                Back to My Requests
              </Link>

              <Link
                href="/suppliers/dashboard"
                className="px-5 py-3 rounded-xl border border-[#cdbbaa] text-[#8a5a35] font-semibold hover:bg-[#f8f2ed] transition"
              >
                Dashboard
              </Link>

            </div>

          </div>

        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">

      {/* ================= HEADER ================= */}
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
              Supply Request Details
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">

            <Link
              href="/suppliers/requests"
              className="px-4 py-2 rounded-lg border border-[#6f5748] text-sm font-medium hover:bg-[#35251d] transition"
            >
              My Requests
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

      {/* ================= CONTENT ================= */}
      <section className="max-w-5xl mx-auto px-6 py-10">

        {/* BREADCRUMB */}
        <div className="flex flex-wrap items-center gap-2 text-sm text-[#806e61] mb-6">

          <Link
            href="/suppliers/dashboard"
            className="hover:text-[#8a5a35] transition"
          >
            Dashboard
          </Link>

          <span>›</span>

          <Link
            href="/suppliers/requests"
            className="hover:text-[#8a5a35] transition"
          >
            My Requests
          </Link>

          <span>›</span>

          <span className="text-[#241812] font-medium">
            {request.id}
          </span>

        </div>

        {/* ================= TITLE ================= */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5 mb-8">

          <div>

            <p className="text-sm font-semibold text-[#8a5a35] uppercase tracking-wider mb-2">
              Supply Request
            </p>

            <h1 className="text-3xl md:text-4xl font-bold">
              {getMaterialName()}
            </h1>

            <p className="text-[#6f5a4b] mt-2">
              Request ID:{" "}
              <span className="font-semibold text-[#4e392d]">
                {request.id}
              </span>
            </p>

          </div>

          <span
            className={`inline-flex self-start items-center px-4 py-2 rounded-full border text-sm font-semibold ${getStatusClass(
              request.status
            )}`}
          >
            {request.status || "Pending"}
          </span>

        </div>

        {/* ================= MAIN DETAILS ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ================= SUPPLY INFORMATION ================= */}
          <div className="lg:col-span-2 bg-white border border-[#e6ddd5] rounded-2xl p-6 shadow-sm">

            <h2 className="text-xl font-bold mb-6">
              Supply Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

              <div>
                <p className="text-xs uppercase tracking-wide text-[#927e70]">
                  Material
                </p>

                <p className="font-semibold mt-1">
                  {getMaterialName()}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wide text-[#927e70]">
                  Quantity
                </p>

                <p className="font-semibold mt-1">
                  {request.quantity || "Not specified"}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wide text-[#927e70]">
                  Unit of Measure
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

              <div className="sm:col-span-2">

                <p className="text-xs uppercase tracking-wide text-[#927e70]">
                  Supply / Collection Location
                </p>

                <p className="font-semibold mt-1">
                  {request.supplyLocation || "Not specified"}
                </p>

              </div>

            </div>

          </div>

          {/* ================= COMMERCIAL INFO ================= */}
          <div className="bg-white border border-[#e6ddd5] rounded-2xl p-6 shadow-sm">

            <h2 className="text-xl font-bold mb-6">
              Commercial Information
            </h2>

            <div className="space-y-5">

              <div>
                <p className="text-xs uppercase tracking-wide text-[#927e70]">
                  Offered Price
                </p>

                <p className="font-bold text-lg text-[#8a5a35] mt-1">
                  {request.offeredPrice || "Not specified"}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wide text-[#927e70]">
                  Status
                </p>

                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-semibold mt-2 ${getStatusClass(
                    request.status
                  )}`}
                >
                  {request.status || "Pending"}
                </span>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wide text-[#927e70]">
                  Request ID
                </p>

                <p className="font-semibold mt-1 break-all">
                  {request.id}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wide text-[#927e70]">
                  Submitted
                </p>

                <p className="font-semibold mt-1">
                  {formatDateTime(request.createdAt)}
                </p>
              </div>

            </div>

          </div>

        </div>

        {/* ================= NOTES ================= */}
        {request.additionalNotes && (
          <div className="bg-white border border-[#e6ddd5] rounded-2xl p-6 shadow-sm mt-6">

            <h2 className="text-xl font-bold mb-4">
              Additional Notes
            </h2>

            <p className="text-[#5f4b3f] leading-7 whitespace-pre-wrap">
              {request.additionalNotes}
            </p>

          </div>
        )}

        {/* ================= SUPPLIER INFORMATION ================= */}
        <div className="bg-white border border-[#e6ddd5] rounded-2xl p-6 shadow-sm mt-6">

          <h2 className="text-xl font-bold mb-6">
            Supplier Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

            <div>
              <p className="text-xs uppercase tracking-wide text-[#927e70]">
                Full Name
              </p>

              <p className="font-semibold mt-1">
                {supplier?.fullName || "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-[#927e70]">
                Business Name
              </p>

              <p className="font-semibold mt-1">
                {supplier?.businessName || "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-[#927e70]">
                Phone
              </p>

              <p className="font-semibold mt-1">
                {supplier?.phone || "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-[#927e70]">
                WhatsApp
              </p>

              <p className="font-semibold mt-1">
                {supplier?.whatsapp || "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-[#927e70]">
                Email
              </p>

              <p className="font-semibold mt-1 break-all">
                {supplier?.email || "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-[#927e70]">
                Location
              </p>

              <p className="font-semibold mt-1">
                {supplier?.district || "Not specified"}
                {supplier?.region
                  ? `, ${supplier.region}`
                  : ""}
              </p>
            </div>

          </div>

        </div>

        {/* ================= ACTIONS ================= */}
        <div className="flex flex-col sm:flex-row gap-3 mt-8">

          <Link
            href="/suppliers/requests"
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#8a5a35] text-white font-semibold hover:bg-[#704728] transition"
          >
            ← Back to My Requests
          </Link>

          <Link
            href="/suppliers/supply-request"
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-[#cdbbaa] text-[#8a5a35] font-semibold hover:bg-[#f8f2ed] transition"
          >
            + New Supply Request
          </Link>

          <Link
            href="/suppliers/dashboard"
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-[#cdbbaa] text-[#8a5a35] font-semibold hover:bg-[#f8f2ed] transition"
          >
            Dashboard
          </Link>

        </div>

      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-[#241812] text-white mt-16">

        <div className="max-w-5xl mx-auto px-6 py-8">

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
                href="/suppliers/requests"
                className="text-[#d8c8bc] hover:text-white transition"
              >
                My Requests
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