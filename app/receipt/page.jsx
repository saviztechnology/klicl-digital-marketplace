"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";

export default function ReceiptPage() {
  const [order, setOrder] = useState(null);
  const [verificationUrl, setVerificationUrl] = useState("");

  useEffect(() => {
    try {
      const savedOrder = localStorage.getItem("klicl-pending-order");

      if (!savedOrder) return;

      const parsedOrder = JSON.parse(savedOrder);

      if (
        !parsedOrder ||
        !Array.isArray(parsedOrder.items) ||
        parsedOrder.items.length === 0
      ) {
        return;
      }

      const finalReceiptId = parsedOrder.receiptId;

if (!finalReceiptId) {
  console.error("Receipt ID is missing from database order.");
  setOrder(null);
  return;
}

setOrder(parsedOrder);

setVerificationUrl(
  `http://192.168.1.177:3000/verify/${finalReceiptId}`
);
    } catch (error) {
      console.error("Failed to load receipt:", error);
    }
  }, []);

  const items = order?.items || [];

  const subtotal = useMemo(() => {
    return items.reduce(
      (total, item) =>
        total +
        Number(item.price || 0) *
          Number(item.quantity || 0),
      0
    );
  }, [items]);

  const deliveryFee = Number(order?.deliveryFee || 0);
  const total = subtotal + deliveryFee;

  const totalItems = items.reduce(
    (total, item) =>
      total + Number(item.quantity || 0),
    0
  );

  const formatPrice = (amount) => {
    return new Intl.NumberFormat("en-TZ").format(
      Number(amount || 0)
    );
  };

  const purchaseDate = order?.createdAt
    ? new Date(order.createdAt)
    : new Date();

  const formattedDate = purchaseDate.toLocaleDateString(
    "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );

  const formattedTime = purchaseDate.toLocaleTimeString(
    "en-GB",
    {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }
  );

  const paymentNumber =
    order?.paymentNumber ||
    order?.paymentPhone ||
    order?.payerPhone ||
    order?.customer?.paymentNumber ||
    order?.customer?.paymentPhone ||
    "";

  const paymentMethod =
    order?.paymentMethod ||
    "Payment received";

  const customerName =
  order?.customer?.fullName ||
  order?.customer?.name ||
  order?.customerName ||
  order?.fullName ||
  order?.name ||
  "Customer";

  const customerPhone =
    order?.customer?.phone ||
    order?.customerPhone ||
    order?.phone ||
    "";

  const customerEmail =
    order?.customer?.email ||
    order?.customerEmail ||
    order?.email ||
    "";

  const fulfillmentType =
  order?.fulfillment ||
  order?.fulfillmentType ||
  (order?.deliveryAddress ? "delivery" : "pickup");

const isDelivery =
  String(fulfillmentType).toLowerCase() === "delivery";

const pickupPoint =
  order?.pickupStore?.name ||
  order?.pickupStoreName ||
  order?.shop?.name ||
  "Pickup Point";

const deliveryAddress =
  order?.deliveryAddress ||
  order?.address ||
  order?.customer?.address ||
  "Delivery address not provided";

  const orderNumber =
    order?.orderNumber ||
    order?.orderId ||
    order?.id ||
    "KLICL-ORDER";

  if (!order) {
    return (
      <>
        <style>{`
          @page {
            size: A4 portrait;
            margin: 5mm;
          }

          * {
            box-sizing: border-box;
          }

          html,
          body {
            margin: 0;
            padding: 0;
          }
        `}</style>

        <main className="flex min-h-screen items-center justify-center bg-[#f5f1eb] px-6">
          <div className="text-center">
            <p className="text-base font-semibold text-[#241812]">
              Receipt not found.
            </p>

            <Link
              href="/"
              className="mt-4 inline-block rounded-lg bg-[#241812] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Back Home
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <style>{`
        @page {
          size: A4 portrait;
          margin: 5mm;
        }

        * {
          box-sizing: border-box;
        }

        html,
        body {
          margin: 0;
          padding: 0;
        }

        .receipt-page {
          width: 100%;
          min-height: 100vh;
        }

        .receipt-paper {
          width: 190mm;
          max-width: 190mm;
          min-height: 277mm;
          margin: 0 auto;
          overflow: hidden;
          background: white;
        }

        .receipt-text {
          word-break: break-word;
          overflow-wrap: anywhere;
        }

        @media print {
          html,
          body {
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          .receipt-page {
            width: 100% !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }

          .receipt-paper {
            width: 190mm !important;
            max-width: 190mm !important;
            min-height: 277mm !important;
            margin: 0 auto !important;
            border-radius: 0 !important;
            box-shadow: none !important;
          }

          .no-print {
            display: none !important;
          }

          .print-section {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>

      <main className="receipt-page bg-[#f5f1eb] px-2 py-2">
        <div className="receipt-paper shadow-md">

          {/* HEADER */}
          <header
            className="bg-[#241812] px-5 text-white"
            style={{
              height: "72px",
              minHeight: "72px",
              maxHeight: "72px",
            }}
          >
            <div className="flex h-full flex-col items-center justify-center">

              <img
                src="/klicl-logo.png"
                alt="KLICL"
                className="h-7 w-auto object-contain"
              />

              <h1 className="mt-0.5 text-xs font-bold tracking-[0.18em]">
                SALES RECEIPT
              </h1>

              <p className="mt-0.5 text-[8px] tracking-[0.06em] text-white/70">
                KILIMANJARO INTERNATIONAL LEATHER INDUSTRIES CO. LTD
              </p>

            </div>
          </header>

          {/* RECEIPT INFORMATION */}
          <section className="print-section px-5 pt-2">

            <div className="grid grid-cols-2 gap-x-10">

              <div>
                <p className="text-[8px] uppercase tracking-[0.14em] text-[#8a5a35]">
                  Receipt No.
                </p>

                <p className="mt-0.5 text-[10px] font-bold text-[#241812] receipt-text">
                  {order.receiptId}
                </p>
              </div>

              <div className="text-right">
                <p className="text-[8px] uppercase tracking-[0.14em] text-[#8a5a35]">
                  Order No.
                </p>

                <p className="mt-0.5 text-[10px] font-bold text-[#241812] receipt-text">
                  {orderNumber}
                </p>
              </div>

            </div>

            <div className="mt-1 border-t border-[#ddd0c7] pt-1">

              <div className="grid grid-cols-4 gap-4">

                <div>
                  <p className="text-[8px] uppercase tracking-[0.12em] text-[#8a5a35]">
                    Issue Date
                  </p>

                  <p className="mt-0.5 text-[9px] font-semibold text-[#241812]">
                    {formattedDate}
                  </p>
                </div>

                <div>
                  <p className="text-[8px] uppercase tracking-[0.12em] text-[#8a5a35]">
                    Time
                  </p>

                  <p className="mt-0.5 text-[9px] font-semibold text-[#241812]">
                    {formattedTime}
                  </p>
                </div>

                <div>
                  <p className="text-[8px] uppercase tracking-[0.12em] text-[#8a5a35]">
                    Status
                  </p>

                  <p className="mt-0.5 text-[9px] font-semibold text-[#241812]">
                    Confirmed
                  </p>
                </div>

                <div>
                  <p className="text-[8px] uppercase tracking-[0.12em] text-[#8a5a35]">
                    Currency
                  </p>

                  <p className="mt-0.5 text-[9px] font-semibold text-[#241812]">
                    TZS
                  </p>
                </div>

              </div>
            </div>
          </section>

          {/* CUSTOMER */}
          <section className="print-section px-5 pt-1">

            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a5a35]">
              Customer
            </p>

            <div className="mt-1 grid grid-cols-2 gap-x-10 gap-y-0 border-b border-[#ddd0c7] pb-1">

              <div>
                <p className="text-[8px] uppercase tracking-[0.1em] text-[#8a5a35]">
                  Name
                </p>

                <p className="mt-0.5 text-[9px] font-semibold text-[#241812] receipt-text">
                  {customerName}
                </p>
              </div>

              <div>
                <p className="text-[8px] uppercase tracking-[0.1em] text-[#8a5a35]">
                  Phone
                </p>

                <p className="mt-0.5 text-[9px] font-semibold text-[#241812] receipt-text">
                  {customerPhone || "—"}
                </p>
              </div>

              <div className="mt-1">
                <p className="text-[8px] uppercase tracking-[0.1em] text-[#8a5a35]">
                  Email
                </p>

                <p className="mt-0.5 text-[9px] font-semibold text-[#241812] receipt-text">
                  {customerEmail || "—"}
                </p>
              </div>

              <div className="mt-1">
  <p className="text-[8px] uppercase tracking-[0.1em] text-[#8a5a35]">
    Fulfillment
  </p>

  <p className="mt-0.5 text-[9px] font-bold text-[#241812]">
    {isDelivery ? "DELIVERY" : "PICKUP"}
  </p>
</div>

<div className="mt-1">
  <p className="text-[8px] uppercase tracking-[0.1em] text-[#8a5a35]">
    {isDelivery ? "Delivery Address" : "Pickup Point"}
  </p>

  <p className="mt-0.5 text-[9px] font-semibold text-[#241812] receipt-text">
    {isDelivery ? deliveryAddress : pickupPoint}
  </p>
</div>
            </div>
          </section>

          {/* PRODUCTS */}
          <section className="print-section px-5 pt-2">

            <div className="flex items-center justify-between">

              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a5a35]">
                Products
              </p>

              <p className="text-[9px] text-[#6b5548]">
                {totalItems} item
                {totalItems !== 1 ? "s" : ""}
              </p>

            </div>

            <div className="mt-1">

              {items.map((item, index) => {

                const quantity = Number(
                  item.quantity || 0
                );

                const price = Number(
                  item.price || 0
                );

                const lineTotal =
                  quantity * price;

                return (
                  <div
                    key={`${item.id || item.productId || index}-${index}`}
                    className="flex items-center gap-3 border-b border-[#ddd0c7] py-1.5"
                  >

                    {/* PRODUCT IMAGE */}
                    <div className="h-11 w-11 shrink-0 overflow-hidden bg-[#f5f1eb]">

                      <img
                        src={
                          item.image ||
                          "/klicl-logo.png"
                        }
                        alt={
                          item.name ||
                          "Product"
                        }
                        className="h-full w-full object-contain"
                      />

                    </div>

                    {/* PRODUCT DETAILS */}
                    <div className="min-w-0 flex-1">

                      <p className="text-[11px] font-bold text-[#241812] receipt-text">
                        {item.name || "Product"}
                      </p>

                      <p className="mt-0.5 text-[9px] text-[#6b5548]">
                        Quantity: {quantity}
                      </p>

                      <p className="text-[9px] text-[#6b5548]">
                        Unit Price: TZS{" "}
                        {formatPrice(price)}
                      </p>

                    </div>

                    {/* AMOUNT */}
                    <div className="shrink-0 text-right">

                      <p className="text-[8px] text-[#8a5a35]">
                        Amount
                      </p>

                      <p className="text-[11px] font-bold text-[#241812]">
                        TZS{" "}
                        {formatPrice(lineTotal)}
                      </p>

                    </div>

                  </div>
                );
              })}

            </div>
          </section>

          {/* TOTALS */}
          <section className="print-section px-5 pt-2">

            <div className="ml-auto w-[280px]">

              <div className="flex justify-between py-0.5 text-[9px]">

                <span className="text-[#6b5548]">
                  Subtotal
                </span>

                <span className="font-semibold text-[#241812]">
                  TZS {formatPrice(subtotal)}
                </span>

              </div>

              <div className="flex justify-between py-0.5 text-[9px]">

                <span className="text-[#6b5548]">
                  Delivery Fee
                </span>

                <span className="font-semibold text-[#241812]">
                  TZS {formatPrice(deliveryFee)}
                </span>

              </div>

              <div className="mt-1 flex justify-between border-t-2 border-[#241812] pt-1">

                <span className="text-[11px] font-bold text-[#241812]">
                  TOTAL
                </span>

                <span className="text-[13px] font-bold text-[#241812]">
                  TZS {formatPrice(total)}
                </span>

              </div>

            </div>
          </section>

          {/* PAYMENT */}
          <section className="print-section px-5 pt-2">

            <div className="border-t border-[#ddd0c7] pt-1">

              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a5a35]">
                Payment
              </p>

              <div className="mt-1 grid grid-cols-2 gap-x-10">

                <div>

                  <p className="text-[8px] uppercase tracking-[0.1em] text-[#8a5a35]">
                    Method
                  </p>

                  <p className="mt-0.5 text-[9px] font-semibold text-[#241812]">
                    {paymentMethod}
                  </p>

                </div>

                <div>

                  <p className="text-[8px] uppercase tracking-[0.1em] text-[#8a5a35]">
                    Payment Number
                  </p>

                  <p className="mt-0.5 text-[9px] font-semibold text-[#241812] receipt-text">
                    {paymentNumber || "—"}
                  </p>

                </div>

              </div>
            </div>
          </section>

          {/* VERIFICATION */}
          <section className="print-section px-5 pt-2">

            <div className="flex items-center justify-between border-t border-[#ddd0c7] pt-1">

              <div className="max-w-[430px]">

                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a5a35]">
                  Receipt Verification
                </p>

                <p className="mt-1 text-[9px] leading-4 text-[#6b5548]">
                  Please show this receipt when
                  collecting or receiving your
                  delivery. Keep it for verification.
                </p>

                <p className="mt-0.5 text-[9px] font-semibold text-[#241812]">
                  We recommend collecting your
                  order within 14 days.
                </p>

                <p className="mt-1 text-[8px] text-[#8a5a35]">
                  Scan the QR code to verify this receipt.
                </p>

              </div>

              <div className="shrink-0">

                {verificationUrl && (
                  <QRCodeSVG
                    value={verificationUrl}
                    size={82}
                    level="H"
                    includeMargin={true}
                  />
                )}

              </div>

            </div>
          </section>

          {/* FOOTER */}
          <footer className="mt-2 bg-[#241812] px-5 py-2 text-white">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-[8px] font-semibold">
                  KILIMANJARO INTERNATIONAL LEATHER INDUSTRIES CO. LTD
                </p>

                <p className="mt-0.5 text-[8px] text-white/60">
                  Ngozi zetu. Bidhaa zetu.
                </p>

              </div>

              <p className="text-[8px] text-white/60">
                klicl.co.tz
              </p>

            </div>

          </footer>

        </div>

        {/* ACTION BUTTONS */}
        <div className="no-print mx-auto mt-3 flex max-w-[190mm] justify-center gap-3">

          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg bg-[#241812] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3a2920]"
          >
            Print A4
          </button>

          <Link
            href="/"
            className="rounded-lg border border-[#241812] bg-white px-5 py-2.5 text-sm font-semibold text-[#241812] transition hover:bg-[#f5f1eb]"
          >
            Back Home
          </Link>

        </div>

      </main>
    </>
  );
}