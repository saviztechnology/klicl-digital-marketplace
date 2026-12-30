"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type InquiryStatus = "OPEN" | "IN_PROGRESS" | "ANSWERED" | "CLOSED";

type Inquiry = {
  id: string;
  inquiryNumber: string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  productName: string | null;
  subject: string;
  message: string;
  answer: string | null;
  status: InquiryStatus;
  answeredAt: string | null;
  createdAt: string;
  answeredBy: {
    id: number;
    name: string | null;
    email: string | null;
  } | null;
};

const statusLabels: Record<InquiryStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  ANSWERED: "Answered",
  CLOSED: "Closed",
};

const statusStyles: Record<InquiryStatus, string> = {
  OPEN: "bg-amber-100 text-amber-800",
  IN_PROGRESS: "bg-blue-100 text-blue-800",
  ANSWERED: "bg-green-100 text-green-800",
  CLOSED: "bg-gray-200 text-gray-700",
};

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function InquiryManagement() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | InquiryStatus>("ALL");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/inquiries", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to load inquiries.");
      }

      const records: Inquiry[] = data.inquiries || [];

      setInquiries(records);

      setSelectedId((current) => {
        if (current && records.some((item) => item.id === current)) {
          return current;
        }

        return records[0]?.id ?? null;
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load inquiries."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInquiries();
  }, [loadInquiries]);

  const filteredInquiries = useMemo(() => {
    const query = search.trim().toLowerCase();

    return inquiries.filter((item) => {
      const matchesStatus = filter === "ALL" || item.status === filter;

      const searchableText = [
        item.inquiryNumber,
        item.customerName,
        item.customerEmail,
        item.customerPhone,
        item.productName,
        item.subject,
        item.message,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesStatus && (!query || searchableText.includes(query));
    });
  }, [inquiries, search, filter]);

  const selectedInquiry =
    inquiries.find((item) => item.id === selectedId) ?? null;

  useEffect(() => {
    setAnswer(selectedInquiry?.answer ?? "");
  }, [selectedInquiry?.id, selectedInquiry?.answer]);

  async function saveAnswer() {
    if (!selectedInquiry || !answer.trim()) {
      setError("Please enter a reply before saving.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/inquiries/${selectedInquiry.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            answer: answer.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to save reply.");
      }

      setInquiries((current) =>
        current.map((item) =>
          item.id === selectedInquiry.id ? data.inquiry : item
        )
      );

      setSuccess("Reply saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save reply."
      );
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(status: InquiryStatus) {
    if (!selectedInquiry) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/inquiries/${selectedInquiry.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to update status.");
      }

      setInquiries((current) =>
        current.map((item) =>
          item.id === selectedInquiry.id ? data.inquiry : item
        )
      );

      setSuccess("Inquiry status updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update status."
      );
    } finally {
      setSaving(false);
    }
  }

  const counts = {
    ALL: inquiries.length,
    OPEN: inquiries.filter((item) => item.status === "OPEN").length,
    IN_PROGRESS: inquiries.filter(
      (item) => item.status === "IN_PROGRESS"
    ).length,
    ANSWERED: inquiries.filter((item) => item.status === "ANSWERED").length,
    CLOSED: inquiries.filter((item) => item.status === "CLOSED").length,
  };

  return (
    <main className="min-h-screen bg-[#f5f1eb] px-4 py-8 text-[#241812] md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/sales/dashboard"
              className="mb-3 inline-block text-sm text-[#8a5a35] hover:underline"
            >
              ← Back to Sales Dashboard
            </Link>

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a5a35]">
              Sales Management
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              Customer Inquiries
            </h1>

            <p className="mt-2 text-sm text-[#6f625a]">
              View customer product inquiries and manage responses.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadInquiries()}
            disabled={loading}
            className="border border-[#8a5a35] px-5 py-3 text-sm font-semibold hover:bg-[#8a5a35] hover:text-white disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-5">
          {(
            [
              ["ALL", "Total Inquiries"],
              ["OPEN", "Open"],
              ["IN_PROGRESS", "In Progress"],
              ["ANSWERED", "Answered"],
              ["CLOSED", "Closed"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`border p-4 text-left transition ${
                filter === key
                  ? "border-[#8a5a35] bg-white"
                  : "border-[#e2d8ce] bg-white/60 hover:bg-white"
              }`}
            >
              <p className="text-xs text-[#76675d]">{label}</p>
              <p className="mt-2 text-2xl font-bold">
                {counts[key]}
              </p>
            </button>
          ))}
        </div>

        <div className="mb-5">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by customer, product, inquiry number..."
            className="w-full border border-[#ded3c8] bg-white px-4 py-3 outline-none focus:border-[#8a5a35]"
          />
        </div>

        {error && (
          <div className="mb-4 border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {loading ? (
          <div className="bg-white p-10 text-center text-[#76675d]">
            Loading inquiries...
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <section className="border border-[#e2d8ce] bg-white">
              <div className="border-b border-[#eee6df] p-4">
                <h2 className="font-bold">
                  Inquiry List ({filteredInquiries.length})
                </h2>
              </div>

              {filteredInquiries.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#76675d]">
                  No inquiries found.
                </div>
              ) : (
                <div className="divide-y divide-[#eee6df]">
                  {filteredInquiries.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(item.id);
                        setError("");
                        setSuccess("");
                      }}
                      className={`w-full p-4 text-left transition hover:bg-[#faf7f3] ${
                        selectedId === item.id
                          ? "border-l-4 border-[#8a5a35] bg-[#faf7f3]"
                          : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-semibold">
                            {item.customerName}
                          </p>
                          <p className="mt-1 truncate text-sm text-[#8a5a35]">
                            {item.subject}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 px-2 py-1 text-[10px] font-semibold uppercase ${statusStyles[item.status]}`}
                        >
                          {statusLabels[item.status]}
                        </span>
                      </div>

                      <p className="mt-2 line-clamp-2 text-sm text-[#76675d]">
                        {item.message}
                      </p>

                      <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-[#94867c]">
                        <span>{item.productName || "General inquiry"}</span>
                        <span>{formatDate(item.createdAt)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="border border-[#e2d8ce] bg-white">
              {!selectedInquiry ? (
                <div className="p-10 text-center text-sm text-[#76675d]">
                  Select an inquiry to view its details.
                </div>
              ) : (
                <>
                  <div className="border-b border-[#eee6df] p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-[#8a5a35]">
                          Inquiry Details
                        </p>
                        <h2 className="mt-2 text-xl font-bold">
                          {selectedInquiry.subject}
                        </h2>
                        <p className="mt-1 break-all text-xs text-[#94867c]">
                          Ref: {selectedInquiry.inquiryNumber}
                        </p>
                      </div>

                      <span
                        className={`px-3 py-1 text-xs font-semibold uppercase ${statusStyles[selectedInquiry.status]}`}
                      >
                        {statusLabels[selectedInquiry.status]}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-5 p-5">
                    <div>
                      <h3 className="mb-3 text-sm font-bold">
                        Customer Information
                      </h3>

                      <div className="grid gap-3 text-sm sm:grid-cols-2">
                        <div>
                          <p className="text-xs text-[#94867c]">Name</p>
                          <p className="mt-1 font-medium">
                            {selectedInquiry.customerName}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-[#94867c]">Product</p>
                          <p className="mt-1 font-medium">
                            {selectedInquiry.productName || "Not specified"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-[#94867c]">Email</p>
                          <p className="mt-1 break-all font-medium">
                            {selectedInquiry.customerEmail || "Not provided"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-[#94867c]">Phone</p>
                          <p className="mt-1 font-medium">
                            {selectedInquiry.customerPhone || "Not provided"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-[#eee6df] pt-5">
                      <p className="text-xs text-[#94867c]">
                        Customer Message · {formatDate(selectedInquiry.createdAt)}
                      </p>
                      <p className="mt-3 whitespace-pre-wrap text-sm leading-7">
                        {selectedInquiry.message}
                      </p>
                    </div>

                    {selectedInquiry.answer && (
                      <div className="border-l-4 border-green-600 bg-green-50 p-4">
                        <p className="text-xs font-bold uppercase text-green-800">
                          Saved Reply
                        </p>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-green-950">
                          {selectedInquiry.answer}
                        </p>
                        {selectedInquiry.answeredBy && (
                          <p className="mt-3 text-xs text-green-800">
                            Replied by:{" "}
                            {selectedInquiry.answeredBy.name ||
                              selectedInquiry.answeredBy.email ||
                              "Staff"}
                          </p>
                        )}
                        {selectedInquiry.answeredAt && (
                          <p className="mt-1 text-xs text-green-800">
                            {formatDate(selectedInquiry.answeredAt)}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="border-t border-[#eee6df] pt-5">
                      <label className="mb-2 block text-sm font-bold">
                        Write / Update Reply
                      </label>

                      <textarea
                        value={answer}
                        onChange={(event) => setAnswer(event.target.value)}
                        rows={6}
                        maxLength={5000}
                        placeholder="Write your response to the customer..."
                        className="w-full resize-y border border-[#ded3c8] px-4 py-3 text-sm outline-none focus:border-[#8a5a35]"
                      />

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-[#94867c]">
                          {answer.length}/5000 characters
                        </span>

                        <button
                          type="button"
                          onClick={() => void saveAnswer()}
                          disabled={saving || !answer.trim()}
                          className="bg-[#241812] px-5 py-3 text-sm font-semibold text-white hover:bg-[#8a5a35] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {saving ? "Saving..." : "Save Reply"}
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-[#eee6df] pt-5">
                      <label className="mb-2 block text-sm font-bold">
                        Update Inquiry Status
                      </label>

                      <select
                        value={selectedInquiry.status}
                        onChange={(event) =>
                          void changeStatus(event.target.value as InquiryStatus)
                        }
                        disabled={saving}
                        className="w-full border border-[#ded3c8] bg-white px-4 py-3 text-sm outline-none focus:border-[#8a5a35]"
                      >
                        <option value="OPEN">Open</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="ANSWERED">Answered</option>
                        <option value="CLOSED">Closed</option>
                      </select>
                    </div>
                  </div>
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}