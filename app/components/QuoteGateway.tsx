
"use client";

import Link from "next/link";

export default function QuoteGateway() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {/* INDIVIDUAL CUSTOMER - PRODUCT INQUIRY */}
      <Link
        href="/inquiry"
        className="group rounded-3xl border border-[#241812]/10 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
      >
        <div className="flex items-start justify-between">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f5f1eb] text-2xl">
            👤
          </div>

          <span className="text-2xl text-[#8a5a35] transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </div>

        <h3 className="mt-7 text-xl font-bold text-[#241812]">
          Individual Customer
        </h3>

        <p className="mt-2 text-sm leading-6 text-[#6b5548]">
          I have a question about KLICL products, prices, availability,
          quality or a personal purchase.
        </p>

        <div className="mt-6 text-sm font-semibold text-[#8a5a35]">
          Send a Product Inquiry →
        </div>
      </Link>

      {/* ORGANIZATION - EXISTING QUOTATION SYSTEM */}
      <Link
        href="/organizations"
        className="group rounded-3xl border border-[#241812]/10 bg-[#241812] p-7 text-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
      >
        <div className="flex items-start justify-between">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-2xl">
            🏢
          </div>

          <span className="text-2xl text-[#d8b08a] transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </div>

        <h3 className="mt-7 text-xl font-bold">
          Organization
        </h3>

        <p className="mt-2 text-sm leading-6 text-white/65">
          I am buying for a school, company, NGO, institution,
          government organization or other business.
        </p>

        <div className="mt-6 text-sm font-semibold text-[#d8b08a]">
          Go to Organization Portal →
        </div>
      </Link>
    </div>
  );
}
