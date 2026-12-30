import Image from "next/image";
import { prisma } from "../../../src/lib/prisma";

export default async function VerifyReceiptPage({ params }) {
  const { receiptId } = await params;

  const order = await prisma.order.findUnique({
    where: {
      receiptId,
    },
    include: {
      items: true,
    },
  });

  const isValid = !!order;

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden">

          {/* HEADER */}
          <div className="bg-[#241812] px-6 py-8 text-center">
            <Image
              src="/klicl-logo.png"
              alt="KLICL"
              width={150}
              height={60}
              className="mx-auto h-auto w-[130px] object-contain"
              priority
            />

            <div
              className={`mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
                isValid
                  ? "bg-green-500/15 text-green-300"
                  : "bg-red-500/15 text-red-300"
              }`}
            >
              <span>{isValid ? "✓" : "!"}</span>
              {isValid ? "Verified Receipt" : "Invalid Receipt"}
            </div>
          </div>

          {/* CONTENT */}
          <div className="p-7">

            {/* STATUS ICON */}
            <div
              className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full text-3xl ${
                isValid
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {isValid ? "✓" : "!"}
            </div>

            <h1 className="text-center text-2xl font-bold">
              KLICL Receipt Verification
            </h1>

            <p className="mt-2 text-center text-sm text-[#6b5548]">
              This page verifies the receipt against the KLICL order database.
            </p>

            {/* RECEIPT NUMBER */}
            <div className="mt-7 rounded-2xl bg-[#f5f1eb] p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-[#8a5a35] font-bold">
                Receipt Number
              </p>

              <p className="mt-2 break-all text-xl font-bold text-[#241812]">
                {receiptId}
              </p>
            </div>

            {/* VALID ORDER */}
            {isValid && (
              <>
                {/* VERIFICATION STATUS */}
                <div className="mt-5 rounded-2xl border border-green-200 bg-green-50 p-4">
                  <p className="font-bold text-green-800">
                    ✓ VALID RECEIPT
                  </p>

                  <p className="mt-1 text-xs text-green-700">
                    This receipt exists in the KLICL order database.
                  </p>
                </div>

                {/* ORDER DETAILS */}
                <div className="mt-5 rounded-2xl border border-[#eadfd5] bg-white p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#8a5a35] font-bold">
                    Order Details
                  </p>

                  <div className="mt-4 space-y-3 text-sm">

                    <div className="flex justify-between gap-4">
                      <span className="text-[#6b5548]">
                        Order Number
                      </span>

                      <span className="font-semibold text-right">
                        {order.orderNumber}
                      </span>
                    </div>

                    <div className="flex justify-between gap-4">
                      <span className="text-[#6b5548]">
                        Customer
                      </span>

                      <span className="font-semibold text-right">
                        {order.customerName}
                      </span>
                    </div>

                    {order.customerPhone && (
                      <div className="flex justify-between gap-4">
                        <span className="text-[#6b5548]">
                          Phone
                        </span>

                        <span className="font-semibold text-right">
                          {order.customerPhone}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between gap-4">
                      <span className="text-[#6b5548]">
                        Fulfillment
                      </span>

                      <span className="font-semibold text-right">
                        {order.fulfillmentType === "PICKUP"
                          ? "Pickup"
                          : "Delivery"}
                      </span>
                    </div>

                    <div className="flex justify-between gap-4">
                      <span className="text-[#6b5548]">
                        Payment
                      </span>

                      <span
                        className={`font-semibold ${
                          order.paymentStatus === "PAID"
                            ? "text-green-700"
                            : "text-orange-600"
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </div>

                    <div className="flex justify-between gap-4">
                      <span className="text-[#6b5548]">
                        Order Status
                      </span>

                      <span className="font-semibold text-right">
                        {order.status}
                      </span>
                    </div>

                    <div className="border-t border-[#eadfd5] pt-3 flex justify-between gap-4">
                      <span className="text-[#6b5548]">
                        Total
                      </span>

                      <span className="font-bold text-lg text-[#8a5a35]">
                        TZS{" "}
                        {Number(order.total).toLocaleString("en-TZ")}
                      </span>
                    </div>

                  </div>
                </div>

                {/* ITEMS */}
                <div className="mt-5 rounded-2xl border border-[#eadfd5] bg-white p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#8a5a35] font-bold">
                    Order Items
                  </p>

                  <div className="mt-4 space-y-3">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl bg-[#f5f1eb] p-3"
                      >
                        <div className="flex justify-between gap-3">
                          <div>
                            <p className="font-semibold text-sm">
                              {item.productName}
                            </p>

                            {item.sku && (
                              <p className="mt-1 text-xs text-[#6b5548]">
                                SKU: {item.sku}
                              </p>
                            )}

                            <p className="mt-1 text-xs text-[#6b5548]">
                              Quantity: {item.quantity}
                            </p>
                          </div>

                          <p className="font-semibold text-sm whitespace-nowrap">
                            TZS{" "}
                            {Number(item.lineTotal).toLocaleString("en-TZ")}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* INVALID ORDER */}
            {!isValid && (
              <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-5 text-center">
                <p className="font-bold text-red-800">
                  ✕ INVALID RECEIPT
                </p>

                <p className="mt-2 text-sm text-red-700">
                  This receipt number could not be found in the KLICL order
                  database.
                </p>

                <p className="mt-3 text-xs text-red-600">
                  Please contact KLICL for further verification.
                </p>
              </div>
            )}

            {/* FOOTER */}
            <div className="mt-7 border-t border-[#eadfd5] pt-5 text-center">
              <p className="text-xs text-[#6b5548]">
                KILIMANJARO INTERNATIONAL LEATHER INDUSTRIES CO. LTD
              </p>

              <p className="mt-1 text-xs text-[#8a5a35] font-semibold">
                Made in Tanzania
              </p>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}