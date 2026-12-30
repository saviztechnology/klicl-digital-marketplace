
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type Quote = {
  id: string;
  quoteNumber: string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  organization: string | null;
  productName: string;
  quantity: number;
  unitPrice: number | string | null;
  totalPrice: number | string | null;
  currency: string;
  status: string;
  adminNotes?: string | null;
  expiresAt?: string | null;
  createdAt: string;
};

const STATUSES = [
  "PENDING",
  "REVIEWING",
  "SENT",
  "ACCEPTED",
  "REJECTED",
  "EXPIRED",
] as const;

const VAT_RATE = 0.18;

type SavePayload = {
  status: string;
  adminNotes: string;
  unitPrice: number | null;
  totalPrice: number | null;
  expiresAt: string | null;
};

function toDateInput(value?: string | null) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatMoney(
  amount: number | string | null | undefined
) {
  if (amount === null || amount === undefined || amount === "") {
    return "Haijawekwa";
  }

  const number = Number(amount);

  if (!Number.isFinite(number)) return "Haijawekwa";

  return number.toLocaleString("en-TZ", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function roundMoney(amount: number) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function AdminQuotesContent() {
  const searchParams = useSearchParams();
  const selectedQuoteId = searchParams.get("quoteId");

  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savingId, setSavingId] = useState("");
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectionApplied, setSelectionApplied] = useState(false);

  const loadQuotes = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/quotes", {
        cache: "no-store",
        credentials: "same-origin",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Imeshindikana kupata quotations."
        );
      }

      setQuotes(Array.isArray(data.quotes) ? data.quotes : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Hitilafu imetokea."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQuotes();
  }, [loadQuotes]);

  // Chagua quotation inayolingana na quoteId kutoka kwenye notification.
  useEffect(() => {
    if (loading || !selectedQuoteId) return;

    const selectedQuote = quotes.find(
      (quote) => quote.id === selectedQuoteId
    );

    if (selectedQuote) {
      setSearch(selectedQuote.quoteNumber);
      setStatus("ALL");
      setSelectionApplied(true);
    } else {
      setSelectionApplied(false);
    }
  }, [selectedQuoteId, loading, quotes]);

  async function saveQuote(
    quoteId: string,
    payload: SavePayload
  ) {
    const currentQuote = quotes.find((quote) => quote.id === quoteId);

    if (currentQuote?.status === "ACCEPTED") {
      setError(
        "Quotation hii imekubaliwa na mteja na imefungwa. Haiwezi kuhaririwa tena."
      );
      return;
    }

    setSavingId(quoteId);
    setError("");
    setNotice("");

    try {
      const response = await fetch(
        `/api/quotes/${encodeURIComponent(quoteId)}`,
        {
          method: "PATCH",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Imeshindikana kuhifadhi quotation."
        );
      }

      setQuotes((current) =>
        current.map((quote) =>
          quote.id === quoteId
            ? { ...quote, ...data.quote }
            : quote
        )
      );

      setNotice(
        `Quotation ${data.quote.quoteNumber} imesasishwa kwa mafanikio.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Hitilafu wakati wa kuhifadhi."
      );
    } finally {
      setSavingId("");
    }
  }

  const filteredQuotes = quotes.filter((quote) => {
    const matchesStatus =
      status === "ALL" || quote.status === status;

    const term = search.trim().toLowerCase();

    const matchesSearch = [
      quote.quoteNumber,
      quote.customerName,
      quote.customerEmail ?? "",
      quote.customerPhone ?? "",
      quote.productName,
      quote.organization ?? "",
    ].some((value) => value.toLowerCase().includes(term));

    return matchesStatus && matchesSearch;
  });

  const selectedQuoteExists =
    !!selectedQuoteId &&
    quotes.some((quote) => quote.id === selectedQuoteId);

  const badgeClass = (value: string) => {
    switch (value) {
      case "ACCEPTED":
        return "bg-green-100 text-green-800";
      case "REJECTED":
        return "bg-red-100 text-red-800";
      case "SENT":
        return "bg-blue-100 text-blue-800";
      case "REVIEWING":
        return "bg-yellow-100 text-yellow-800";
      case "EXPIRED":
        return "bg-gray-200 text-gray-700";
      default:
        return "bg-orange-100 text-orange-800";
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f1eb] p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#8a5a35]">
              KLICL Digital Marketplace
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#241812]">
              Quotes Management
            </h1>

            <p className="mt-2 text-gray-600">
              Simamia maombi ya bei na quotations za wateja.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadQuotes()}
            disabled={loading}
            className="rounded-lg bg-[#241812] px-5 py-3 font-semibold text-white disabled:opacity-50"
          >
            {loading ? "Inapakia..." : "Refresh Quotes"}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 whitespace-pre-wrap rounded-lg border border-red-200 bg-white p-4 text-red-700"
          >
            {error}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-green-200 bg-white p-4 text-green-800"
          >
            {notice}
          </div>
        )}

        {selectedQuoteId && (
          <div
            className={`mb-5 rounded-lg border p-4 ${
              selectedQuoteExists
                ? "border-green-200 bg-white"
                : "border-amber-200 bg-white"
            }`}
          >
            <p className="font-semibold text-[#241812]">
              {loading
                ? "Inatafuta quotation..."
                : selectedQuoteExists && selectionApplied
                  ? "Quotation kutoka kwenye notification imechaguliwa"
                  : "Quotation haijapatikana kwenye orodha"}
            </p>

            <p className="mt-1 break-all text-sm text-gray-600">
              Quote ID: {selectedQuoteId}
            </p>

            {!loading && !selectedQuoteExists && (
              <p className="mt-2 text-sm text-gray-600">
                Hakikisha notification ina quoteId sahihi na API
                imerudisha quotation hiyo kwa akaunti yako.
              </p>
            )}

            {selectedQuoteExists && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatus("ALL");
                }}
                className="mt-3 text-sm font-semibold text-[#8a5a35] hover:underline"
              >
                Ondoa utafutaji wa quotation hii
              </button>
            )}
          </div>
        )}

        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-5">
          {[
            { label: "Jumla", count: quotes.length },
            {
              label: "Pending",
              count: quotes.filter((q) => q.status === "PENDING").length,
            },
            {
              label: "Reviewing",
              count: quotes.filter((q) => q.status === "REVIEWING").length,
            },
            {
              label: "Sent",
              count: quotes.filter((q) => q.status === "SENT").length,
            },
            {
              label: "Accepted",
              count: quotes.filter((q) => q.status === "ACCEPTED").length,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-gray-500">{item.label}</p>
              <p className="mt-2 text-2xl font-bold text-[#8a5a35]">
                {item.count}
              </p>
            </div>
          ))}
        </div>

        <div className="mb-5 flex flex-col gap-3 md:flex-row">
          <input
            type="search"
            placeholder="Tafuta quotation, mteja au bidhaa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#8a5a35]"
          />

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-3"
          >
            <option value="ALL">Status zote</option>

            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="rounded-lg bg-white p-10 text-center">
            Inapakia quotations...
          </div>
        ) : filteredQuotes.length === 0 ? (
          <div className="rounded-lg bg-white p-12 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-[#241812]">
              Hakuna quotation za kuonyesha
            </h2>

            <p className="mt-2 text-gray-500">
              {quotes.length === 0
                ? "Hakuna quotations zilizopokelewa au API haikurudisha rekodi."
                : "Badilisha utafutaji au status uliyochagua."}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredQuotes.map((quote) => (
              <div
                key={quote.id}
                id={`quote-${quote.id}`}
                className={
                  quote.id === selectedQuoteId
                    ? "rounded-xl ring-2 ring-[#8a5a35] ring-offset-2"
                    : ""
                }
              >
                {quote.id === selectedQuoteId && (
                  <div className="rounded-t-lg bg-[#8a5a35] px-4 py-2 text-sm font-semibold text-white">
                    Quotation iliyochaguliwa kutoka kwenye notification
                  </div>
                )}

                <QuoteCard
                  quote={quote}
                  saving={savingId === quote.id}
                  onSave={saveQuote}
                  badgeClass={badgeClass}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function QuoteCard({
  quote,
  saving,
  onSave,
  badgeClass,
}: {
  quote: Quote;
  saving: boolean;
  onSave: (id: string, payload: SavePayload) => Promise<void>;
  badgeClass: (status: string) => string;
}) {
  const [status, setStatus] = useState(quote.status);
  const [unitPrice, setUnitPrice] = useState(
    quote.unitPrice == null ? "" : String(quote.unitPrice)
  );
  const [expiresAt, setExpiresAt] = useState(
    toDateInput(quote.expiresAt)
  );
  const [notes, setNotes] = useState(quote.adminNotes ?? "");
  const isAccepted = quote.status === "ACCEPTED";

  useEffect(() => {
    setStatus(quote.status);
    setUnitPrice(
      quote.unitPrice == null ? "" : String(quote.unitPrice)
    );
    setExpiresAt(toDateInput(quote.expiresAt));
    setNotes(quote.adminNotes ?? "");
  }, [
    quote.status,
    quote.unitPrice,
    quote.expiresAt,
    quote.adminNotes,
  ]);

  const unit = unitPrice.trim() === "" ? 0 : Number(unitPrice);
  const validUnit = Number.isFinite(unit) && unit > 0;

  const subtotal = validUnit
    ? roundMoney(unit * quote.quantity)
    : 0;

  const vatAmount = roundMoney(subtotal * VAT_RATE);
  const grandTotal = roundMoney(subtotal + vatAmount);

  function buildPayload(nextStatus: string): SavePayload | null {
    if (!unitPrice.trim() || !Number.isFinite(unit) || unit <= 0) {
      window.alert("Tafadhali weka Unit Price iliyo zaidi ya sifuri.");
      return null;
    }

    if (!Number.isInteger(quote.quantity) || quote.quantity <= 0) {
      window.alert("Quantity ya quotation hii si sahihi.");
      return null;
    }

    if (!expiresAt) {
      window.alert("Tafadhali chagua Expiry Date.");
      return null;
    }

    const expiry = new Date(`${expiresAt}T23:59:59`);

    if (
      Number.isNaN(expiry.getTime()) ||
      expiry.getTime() <= Date.now()
    ) {
      window.alert("Expiry Date lazima iwe tarehe ya baadaye.");
      return null;
    }

    const calculatedSubtotal = roundMoney(unit * quote.quantity);
    const calculatedVat = roundMoney(calculatedSubtotal * VAT_RATE);
    const calculatedGrandTotal = roundMoney(
      calculatedSubtotal + calculatedVat
    );

    return {
      status: nextStatus,
      adminNotes: notes,
      unitPrice: roundMoney(unit),
      totalPrice: calculatedGrandTotal,
      expiresAt: expiry.toISOString(),
    };
  }

  function handleSaveDraft() {
    const nextStatus =
      status === "SENT" && quote.status !== "SENT"
        ? quote.status
        : status;

    const payload = buildPayload(nextStatus);

    if (payload) {
      void onSave(quote.id, payload);
    }
  }

  function handleSend() {
    const payload = buildPayload("SENT");

    if (!payload) return;

    const confirmed = window.confirm(
      `Quotation ${quote.quoteNumber}\n\n` +
        `Subtotal: ${quote.currency} ${formatMoney(subtotal)}\n` +
        `VAT (18%): ${quote.currency} ${formatMoney(vatAmount)}\n` +
        `Grand Total: ${quote.currency} ${formatMoney(grandTotal)}\n\n` +
        "Una uhakika unataka kutuma quotation hii rasmi kwa mteja?"
    );

    if (confirmed) {
      void onSave(quote.id, payload);
    }
  }

  return (
    <section className="rounded-lg bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-col justify-between gap-3 border-b border-gray-100 pb-4 md:flex-row">
        <div>
          <p className="text-sm font-semibold text-[#8a5a35]">
            {quote.quoteNumber}
          </p>

          <h2 className="mt-1 text-xl font-bold text-[#241812]">
            {quote.productName}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Tarehe ya ombi:{" "}
            {new Date(quote.createdAt).toLocaleDateString("en-GB")}
          </p>
        </div>

        <span
          className={`h-fit w-fit rounded-full px-3 py-1 text-xs font-semibold ${badgeClass(quote.status)}`}
        >
          {quote.status}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 py-5 text-sm md:grid-cols-3">
        <div>
          <p className="text-gray-500">Mteja / Shirika</p>
          <p className="mt-1 font-semibold">{quote.customerName}</p>
          <p>{quote.organization || "—"}</p>
        </div>

        <div>
          <p className="text-gray-500">Mawasiliano</p>
          <p className="mt-1 break-words">
            {quote.customerEmail || "—"}
          </p>
          <p>{quote.customerPhone || "—"}</p>
        </div>

        <div>
          <p className="text-gray-500">Idadi ya bidhaa</p>
          <p className="mt-1 font-semibold">{quote.quantity}</p>
          <p className="mt-1">
            Jumla iliyohifadhiwa: {quote.currency}{" "}
            {formatMoney(quote.totalPrice)}
          </p>
        </div>
      </div>

      {quote.status === "SENT" && (
        <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
          Quotation hii imewekwa kuwa SENT. Mabadiliko mapya
          yataonekana kwenye PDF baada ya kuyahifadhi.
        </div>
      )}

      {isAccepted && (
        <div
          role="status"
          className="mb-4 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          <p className="font-bold">Quotation imekubaliwa na mteja — imefungwa</p>
          <p className="mt-1">
            Maelezo ya quotation yanaonekana hapa chini, lakini bei, tarehe,
            status na admin notes haviwezi kuhaririwa tena.
          </p>
        </div>
      )}

      <div className="border-t border-gray-100 pt-5">
        <h3 className="mb-1 text-lg font-bold text-[#241812]">
          Quotation Details
        </h3>

        <p className="mb-4 text-sm text-gray-500">
          {isAccepted
            ? "Haya ni maelezo yaliyokubaliwa na mteja. Yanaonyeshwa kwa ajili ya kutazamwa tu."
            : "Ingiza bei ya bidhaa moja kabla ya VAT. Mfumo utakokotoa gharama zote kwa kutumia quantity ya mteja."}
        </p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor={`unit-${quote.id}`}
              className="mb-2 block text-sm font-semibold text-[#241812]"
            >
              Unit Price kabla ya VAT ({quote.currency})
            </label>

            <input
              id={`unit-${quote.id}`}
              type="number"
              min="0.01"
              step="0.01"
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              readOnly={isAccepted}
              placeholder="Mfano: 45000"
              className={`w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-[#8a5a35] ${
                isAccepted ? "cursor-not-allowed bg-gray-100 text-gray-600" : ""
              }`}
            />
          </div>

          <div>
            <label
              htmlFor={`grand-total-${quote.id}`}
              className="mb-2 block text-sm font-semibold text-[#241812]"
            >
              Grand Total ikijumuisha VAT ({quote.currency})
            </label>

            <input
              id={`grand-total-${quote.id}`}
              type="text"
              readOnly
              value={
                validUnit
                  ? formatMoney(grandTotal)
                  : "Weka Unit Price kwanza"
              }
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-3 font-bold text-[#241812]"
            />

            <p className="mt-1 text-xs text-gray-500">
              Jumla hii inajumuisha VAT ya 18%.
            </p>
          </div>

          <div>
            <label
              htmlFor={`expiry-${quote.id}`}
              className="mb-2 block text-sm font-semibold text-[#241812]"
            >
              Expiry Date
            </label>

            <input
              id={`expiry-${quote.id}`}
              type="date"
              value={expiresAt}
              min={toDateInput(new Date().toISOString())}
              onChange={(e) => setExpiresAt(e.target.value)}
              disabled={isAccepted}
              className={`w-full rounded-lg border border-gray-300 bg-white px-3 py-3 outline-none focus:border-[#8a5a35] disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-600`}
            />
          </div>

          <div>
            <label
              htmlFor={`status-${quote.id}`}
              className="mb-2 block text-sm font-semibold text-[#241812]"
            >
              Status
            </label>

            <select
              id={`status-${quote.id}`}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              disabled={isAccepted}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-600"
            >
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 rounded-lg border border-[#e7ddd2] bg-[#f5f1eb] p-4">
          <h4 className="mb-3 font-bold text-[#241812]">
            Muhtasari wa Gharama
          </h4>

          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="text-gray-600">
                Unit Price × Quantity ({quote.quantity})
              </span>
              <span className="font-medium text-[#241812]">
                {quote.currency}{" "}
                {validUnit ? formatMoney(subtotal) : "—"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-gray-600">VAT (18%)</span>
              <span className="font-medium text-[#241812]">
                {quote.currency}{" "}
                {validUnit ? formatMoney(vatAmount) : "—"}
              </span>
            </div>

            <div className="border-t border-[#d9c8b7] pt-3">
              <div className="flex items-center justify-between gap-4">
                <span className="font-bold text-[#241812]">
                  Grand Total
                </span>
                <span className="text-lg font-bold text-[#8a5a35]">
                  {quote.currency}{" "}
                  {validUnit ? formatMoney(grandTotal) : "—"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <label
          htmlFor={`notes-${quote.id}`}
          className="mb-2 mt-5 block text-sm font-semibold text-[#241812]"
        >
          Admin Notes / Maelezo ya quotation
        </label>

        <textarea
          id={`notes-${quote.id}`}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          readOnly={isAccepted}
          rows={4}
          maxLength={5000}
          placeholder="Andika masharti ya malipo, delivery, muda wa quotation au maelezo mengine..."
          className={`w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-[#8a5a35] ${
            isAccepted ? "cursor-not-allowed bg-gray-100 text-gray-600" : ""
          }`}
        />

        {!isAccepted && (
          <>
            <div className="mt-5 flex flex-col justify-end gap-3 sm:flex-row">
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveDraft}
                className="rounded-lg border border-[#8a5a35] px-5 py-3 font-semibold text-[#8a5a35] hover:bg-[#f5f1eb] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Inahifadhi..." : "Save Draft"}
              </button>

              <button
                type="button"
                disabled={saving || quote.status === "SENT"}
                onClick={handleSend}
                className={`rounded-lg px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70 ${
                  quote.status === "SENT"
                    ? "bg-green-700"
                    : "bg-[#8a5a35] hover:opacity-90"
                }`}
              >
                {saving
                  ? "Inatuma..."
                  : quote.status === "SENT"
                    ? "SENT ✓"
                    : "Send Quotation"}
              </button>
            </div>

            <p className="mt-3 text-xs text-gray-500">
              Save Draft huhifadhi taarifa bila kubadilisha quotation kuwa
              SENT kwa mara ya kwanza. Send Quotation huweka status kuwa
              SENT baada ya kuthibitisha taarifa zinazohitajika.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
export default function AdminQuotesPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f5f1eb] p-8">
          <div className="mx-auto max-w-7xl rounded-lg bg-white p-10 text-center">
            Inapakia Quotes Management...
          </div>
        </main>
      }
    >
      <AdminQuotesContent />
    </Suspense>
  );
}