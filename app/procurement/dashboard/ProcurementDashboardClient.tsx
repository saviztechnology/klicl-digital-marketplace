"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Supplier = {
  id: number;
  fullName: string;
  businessName: string | null;
  phone: string;
  whatsapp: string | null;
  region: string;
  district: string;
  supplyTypes: string[];
};

type SupplyRequest = {
  id: number;
  material: string;
  quantity: string;
  unit: string;
  supplyDate: string;
  supplyLocation: string;
  deliveryArrangement: string;
  collectionRegion: string | null;
  collectionDistrict: string | null;
  collectionWard: string | null;
  collectionStreet: string | null;
  collectionDirections: string | null;
  offeredPrice: string | null;
  additionalNotes: string | null;
  status: string;
  persistedStatus: string;
  procurementNotes: string | null;
  createdAt: string;
  updatedAt?: string;
  supplier: Supplier;
};

const statusLabels: Record<string, string> = {
  PENDING: "Pending",
  UNDER_REVIEW: "Under review",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  FULFILLED: "Fulfilled",
};

const allowedTransitions: Record<string, string[]> = {
  PENDING: ["UNDER_REVIEW"],
  UNDER_REVIEW: ["ACCEPTED", "REJECTED"],
  ACCEPTED: ["FULFILLED"],
  REJECTED: [],
  FULFILLED: [],
};

type SaveMessage = {
  type: "success" | "error";
  text: string;
};

export default function ProcurementDashboard() {
  const [requests, setRequests] = useState<SupplyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [saveMessages, setSaveMessages] = useState<
    Record<number, SaveMessage>
  >({});

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "/api/procurement/supply-requests",
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to load supplier requests."
        );
      }

      setRequests(
        data.requests.map((request: SupplyRequest) => ({
          ...request,
          persistedStatus: request.status,
        }))
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const countStatus = (status: string) =>
    requests.filter((request) => request.status === status).length;

  const money = (value: string | null) => {
    if (value === null) return "Not provided";

    return `TZS ${Number(value).toLocaleString("en-TZ", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;
  };

  const updateLocalRequest = (
    id: number,
    changes: Partial<SupplyRequest>
  ) => {
    setRequests((current) =>
      current.map((request) =>
        request.id === id ? { ...request, ...changes } : request
      )
    );

    setSaveMessages((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  };

  const saveRequest = async (request: SupplyRequest) => {
    if (
      request.status === "REJECTED" &&
      request.persistedStatus !== "REJECTED" &&
      !request.procurementNotes?.trim()
    ) {
      setSaveMessages((current) => ({
        ...current,
        [request.id]: {
          type: "error",
          text:
            "Please enter the reason for rejecting this request in Procurement Notes.",
        },
      }));
      return;
    }

    let fulfillmentConfirmed = false;

    if (
      request.status === "FULFILLED" &&
      request.persistedStatus !== "FULFILLED"
    ) {
      fulfillmentConfirmed = window.confirm(
        "Confirm that the materials have been received and delivery is complete."
      );

      if (!fulfillmentConfirmed) {
        return;
      }
    }

    setSavingId(request.id);

    setSaveMessages((current) => {
      const next = { ...current };
      delete next[request.id];
      return next;
    });

    try {
      const response = await fetch(
        `/api/procurement/supply-requests/${request.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: request.status,
            procurementNotes: request.procurementNotes ?? "",
            ...(fulfillmentConfirmed
              ? { fulfillmentConfirmed: true }
              : {}),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to save changes."
        );
      }

      setRequests((current) =>
        current.map((item) =>
          item.id === request.id
            ? {
                ...item,
                status: data.request.status,
                persistedStatus: data.request.status,
                procurementNotes: data.request.procurementNotes,
                updatedAt: data.request.updatedAt,
              }
            : item
        )
      );

      setSaveMessages((current) => ({
        ...current,
        [request.id]: {
          type: "success",
          text: "Changes saved successfully.",
        },
      }));
    } catch (err) {
      setSaveMessages((current) => ({
        ...current,
        [request.id]: {
          type: "error",
          text:
            err instanceof Error
              ? err.message
              : "An unexpected error occurred.",
        },
      }));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      <header className="bg-[#241812] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6">
          <div>
            <p className="text-sm text-white/60">
              KLICL Digital Marketplace
            </p>
            <h1 className="mt-1 text-2xl font-bold">
              Procurement Dashboard
            </h1>
            <p className="mt-1 text-sm text-white/70">
              Supplier requests and raw material sourcing
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void loadRequests()}
              disabled={loading || savingId !== null}
              className="rounded-lg border border-white/30 px-4 py-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-50"
            >
              {loading ? "Loading..." : "Refresh"}
            </button>

            <Link
              href="/"
              className="rounded-lg bg-[#8a5a35] px-4 py-2 text-sm font-semibold hover:opacity-90"
            >
              Main website
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-8">
        <div className="mb-7">
          <h2 className="text-2xl font-bold">Overview</h2>
          <p className="mt-1 text-sm text-[#241812]/60">
            Review supplier offers, update request status and record
            procurement decisions.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800"
          >
            <p className="font-semibold">Could not load requests</p>
            <p className="mt-1">{error}</p>
            <p className="mt-2">
              Check that you are logged in with an ADMIN or PROCUREMENT
              account.
            </p>
            <button
              type="button"
              onClick={() => void loadRequests()}
              className="mt-3 rounded-lg border border-red-300 px-3 py-2 font-semibold hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: "All requests", value: requests.length },
            { label: "Pending", value: countStatus("PENDING") },
            {
              label: "Under review",
              value: countStatus("UNDER_REVIEW"),
            },
            { label: "Accepted", value: countStatus("ACCEPTED") },
            { label: "Fulfilled", value: countStatus("FULFILLED") },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-[#8a5a35]/15 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-[#241812]/60">
                {item.label}
              </p>
              <p className="mt-2 text-3xl font-bold">
                {loading ? "—" : item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-9 rounded-xl border border-[#8a5a35]/15 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#8a5a35]/15 p-5">
            <div>
              <h2 className="text-xl font-bold">Supplier requests</h2>
              <p className="mt-1 text-sm text-[#241812]/60">
                Review quantities, prices and delivery arrangements.
              </p>
            </div>

            <span className="rounded-full bg-[#f5f1eb] px-3 py-1 text-sm">
              {requests.length} requests
            </span>
          </div>

          {loading ? (
            <p className="p-8 text-center text-sm text-[#241812]/60">
              Loading supplier requests...
            </p>
          ) : requests.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#241812]/60">
              No supplier requests have been submitted yet.
            </p>
          ) : (
            <div className="divide-y divide-[#8a5a35]/15">
              {requests.map((request) => {
                const isSaving = savingId === request.id;
                const message = saveMessages[request.id];

                const options = [
                  request.persistedStatus,
                  ...(allowedTransitions[request.persistedStatus] ?? []),
                ].filter(
                  (status, index, all) =>
                    all.indexOf(status) === index
                );

                const isClosed =
                  request.persistedStatus === "REJECTED" ||
                  request.persistedStatus === "FULFILLED";

                return (
                  <article key={request.id} className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold">
                          {request.material}
                        </h3>
                        <p className="mt-1 text-sm text-[#241812]/60">
                          Request #{request.id} · Submitted{" "}
                          {new Date(
                            request.createdAt
                          ).toLocaleDateString()}
                        </p>
                      </div>

                      <span className="rounded-full bg-[#f5f1eb] px-3 py-1 text-sm font-semibold">
                        {statusLabels[request.status] ?? request.status}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#241812]/50">
                          Supplier
                        </p>
                        <p className="mt-1 font-semibold">
                          {request.supplier.businessName ||
                            request.supplier.fullName}
                        </p>

                        {request.supplier.businessName && (
                          <p className="text-sm">
                            {request.supplier.fullName}
                          </p>
                        )}

                        <p className="mt-1 text-sm">
                          {request.supplier.phone}
                        </p>

                        {request.supplier.whatsapp && (
                          <p className="text-sm">
                            WhatsApp: {request.supplier.whatsapp}
                          </p>
                        )}

                        <p className="text-sm text-[#241812]/60">
                          {request.supplier.district},{" "}
                          {request.supplier.region}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#241812]/50">
                          Supply details
                        </p>
                        <p className="mt-1">
                          Quantity:{" "}
                          <strong>
                            {request.quantity} {request.unit}
                          </strong>
                        </p>
                        <p className="mt-1">
                          Offered price:{" "}
                          <strong>{money(request.offeredPrice)}</strong>
                        </p>
                        <p className="mt-1 text-sm">
                          Supply date:{" "}
                          {new Date(
                            request.supplyDate
                          ).toLocaleDateString()}
                        </p>
                        <p className="mt-1 text-sm">
                          Supply location: {request.supplyLocation}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#241812]/50">
                          Delivery arrangement
                        </p>
                        <p className="mt-1 font-semibold">
                          {request.deliveryArrangement === "KLICL_COLLECTS"
                            ? "KLICL collects"
                            : "Supplier delivers"}
                        </p>

                        {request.deliveryArrangement === "KLICL_COLLECTS" && (
                          <div className="mt-2 text-sm">
                            <p>
                              {[
                                request.collectionStreet,
                                request.collectionWard,
                                request.collectionDistrict,
                                request.collectionRegion,
                              ]
                                .filter(Boolean)
                                .join(", ") || "Address not provided"}
                            </p>

                            {request.collectionDirections && (
                              <p className="mt-1 text-[#241812]/60">
                                Directions: {request.collectionDirections}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {request.additionalNotes && (
                      <div className="mt-4 rounded-lg bg-[#f5f1eb] p-3 text-sm">
                        <strong>Supplier notes:</strong>{" "}
                        {request.additionalNotes}
                      </div>
                    )}

                    <div className="mt-6 rounded-xl border border-[#8a5a35]/20 bg-[#faf8f5] p-4">
                      <h4 className="font-bold">Procurement decision</h4>
                      <p className="mt-1 text-sm text-[#241812]/60">
                        {isClosed
                          ? "This request is closed. Its status cannot be changed."
                          : "Choose the next permitted status and record any relevant notes."}
                      </p>

                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`status-${request.id}`}
                            className="mb-2 block text-sm font-semibold"
                          >
                            Request status
                          </label>

                          <select
                            id={`status-${request.id}`}
                            value={request.status}
                            disabled={isSaving || isClosed}
                            onChange={(event) =>
                              updateLocalRequest(request.id, {
                                status: event.target.value,
                              })
                            }
                            className="w-full rounded-lg border border-[#8a5a35]/30 bg-white px-3 py-3 text-sm outline-none focus:border-[#8a5a35] disabled:opacity-60"
                          >
                            {options.map((status) => (
                              <option key={status} value={status}>
                                {statusLabels[status] ?? status}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor={`notes-${request.id}`}
                            className="mb-2 block text-sm font-semibold"
                          >
                            Procurement Notes
                            {request.status === "REJECTED" &&
                              request.persistedStatus !== "REJECTED" && (
                                <span className="ml-1 text-red-600">
                                  (rejection reason required)
                                </span>
                              )}
                          </label>

                          <textarea
                            id={`notes-${request.id}`}
                            rows={4}
                            maxLength={5000}
                            value={request.procurementNotes ?? ""}
                            disabled={isSaving}
                            onChange={(event) =>
                              updateLocalRequest(request.id, {
                                procurementNotes: event.target.value,
                              })
                            }
                            placeholder={
                              request.status === "REJECTED"
                                ? "Enter the reason for rejecting this request..."
                                : "Record your review, decision or follow-up..."
                            }
                            className="w-full rounded-lg border border-[#8a5a35]/30 bg-white px-3 py-3 text-sm outline-none focus:border-[#8a5a35] disabled:opacity-60"
                          />

                          <p className="mt-1 text-right text-xs text-[#241812]/50">
                            {(request.procurementNotes ?? "").length}/5000
                          </p>
                        </div>
                      </div>

                      {request.status === "FULFILLED" &&
                        request.persistedStatus !== "FULFILLED" && (
                          <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                            You will be asked to confirm that the materials
                            have been received before saving this status.
                          </p>
                        )}

                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          disabled={
                            isSaving ||
                            savingId !== null ||
                            isClosed ||
                            (request.status === request.persistedStatus &&
                              request.procurementNotes ===
                                (requests.find(
                                  (item) => item.id === request.id
                                )?.procurementNotes ?? null))
                          }
                          onClick={() => void saveRequest(request)}
                          className="rounded-lg bg-[#8a5a35] px-5 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isSaving ? "Saving..." : "Save Changes"}
                        </button>

                        {message && (
                          <p
                            role={
                              message.type === "error" ? "alert" : "status"
                            }
                            className={`text-sm ${
                              message.type === "success"
                                ? "text-green-700"
                                : "text-red-700"
                            }`}
                          >
                            {message.text}
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
