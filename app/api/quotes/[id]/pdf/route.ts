
import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "../../../../../src/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// Jaza taarifa hizi kwa taarifa rasmi za benki za KLICL.
// Usitumie taarifa za mfano kwenye quotation halisi.
const BANK_DETAILS = {
  bankName: "",
  accountName: "KILIMANJARO INTERNATIONAL LEATHER INDUSTRIES CO. LTD",
  accountNumber: "",
  branch: "",
  swiftCode: "",
  tin: "",
};

const VAT_RATE = 0.18;

const money = (value: number, currency = "TZS") => {
  const amount = Number.isFinite(value) ? value : 0;

  return `${currency} ${amount.toLocaleString("en-TZ", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const dateText = (value: Date | string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Dar_es_Salaam",
  });

export async function GET(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { id } = await params;
    const url = new URL(request.url);
    const organizationId = url.searchParams.get("organizationId");
    const download = url.searchParams.get("download") === "1";

    if (!id || !organizationId?.trim()) {
      return NextResponse.json(
        { error: "Taarifa za quotation hazijakamilika." },
        { status: 400 }
      );
    }

    const quote = await prisma.quote.findFirst({
      where: {
        id,
        organizationId: organizationId.trim(),
      },
    });

    if (!quote) {
      return NextResponse.json(
        { error: "Quotation haijapatikana." },
        { status: 404 }
      );
    }

    if (!["SENT", "ACCEPTED"].includes(String(quote.status))) {
      return NextResponse.json(
        {
          error:
            "Quotation bado haijatolewa na KLICL. Tafadhali subiri Sales/Admin akamilishe.",
        },
        { status: 403 }
      );
    }

    if (quote.unitPrice == null || Number(quote.unitPrice) <= 0) {
      return NextResponse.json(
        { error: "Bei ya bidhaa haijakamilishwa." },
        { status: 409 }
      );
    }

    if (!quote.expiresAt || quote.expiresAt.getTime() <= Date.now()) {
      return NextResponse.json(
        { error: "Quotation hii imeisha muda wake au haina tarehe ya mwisho." },
        { status: 409 }
      );
    }

    // Bei ya unit ina maana ya bei kabla ya VAT.
    const unitPrice = Number(quote.unitPrice);
    const quantity = Number(quote.quantity);
    const subtotal = unitPrice * quantity;
    const vatAmount = Math.round(subtotal * VAT_RATE * 100) / 100;
    const grandTotal = Math.round((subtotal + vatAmount) * 100) / 100;
    const currency = quote.currency || "TZS";

    if (
      !Number.isFinite(subtotal) ||
      !Number.isFinite(vatAmount) ||
      !Number.isFinite(grandTotal) ||
      quantity <= 0
    ) {
      return NextResponse.json(
        { error: "Hesabu za quotation si sahihi." },
        { status: 409 }
      );
    }

    const pdf = await PDFDocument.create();
    const page = pdf.addPage([595.28, 841.89]);
    const { width, height } = page.getSize();

    const regular = await pdf.embedFont(StandardFonts.Helvetica);
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

    const brown = rgb(0.36, 0.22, 0.13);
    const dark = rgb(0.14, 0.10, 0.08);
    const muted = rgb(0.40, 0.40, 0.40);
    const light = rgb(0.96, 0.94, 0.91);
    const white = rgb(1, 1, 1);

    
    // Header background
    page.drawRectangle({
      x: 0,
      y: height - 145,
      width,
      height: 145,
      color: light,
    });

    // KLICL Logo
    try {
      const logoPath = path.join(
        process.cwd(),
        "public",
        "images",
        "klicl-logo.png"
      );

      const logoBytes = await readFile(logoPath);
      const logo = await pdf.embedPng(logoBytes);

      const maxLogoWidth = 125;
const maxLogoHeight = 95;
      const scale = Math.min(
        maxLogoWidth / logo.width,
        maxLogoHeight / logo.height
      );

      const logoWidth = logo.width * scale;
      const logoHeight = logo.height * scale;

      page.drawImage(logo, {
        x: 42,
        y: height - 30 - logoHeight,
        width: logoWidth,
        height: logoHeight,
      });
    } catch (error) {
      console.error("KLICL logo imeshindwa kupakiwa:", error);

      page.drawText("KLICL", {
        x: 42,
        y: height - 75,
        size: 27,
        font: bold,
        color: brown,
      });
    }

    // Company details
    page.drawText(
      "KILIMANJARO INTERNATIONAL LEATHER INDUSTRIES CO. LTD",
      {
        x: 155,
        y: height - 58,
        size: 9,
        font: bold,
        color: brown,
        maxWidth: 395,
      }
    );

    page.drawText("NGOZI ZETU, BIDHAA ZETU", {
      x: 155,
      y: height - 78,
      size: 9,
      font: regular,
      color: muted,
    });

    page.drawText("Moshi, Kilimanjaro, Tanzania", {
      x: 155,
      y: height - 96,
      size: 9,
      font: regular,
      color: muted,
    });


    page.drawText("QUOTATION", {
      x: 42,
      y: height - 185,
      size: 23,
      font: bold,
      color: brown,
    });

    const quoteNumber = quote.quoteNumber || quote.id;
    const expiryDate = dateText(quote.expiresAt);

    page.drawText(`Quotation No: ${quoteNumber}`, {
      x: 42,
      y: height - 215,
      size: 10,
      font: bold,
      color: dark,
    });

    page.drawText(`Date: ${dateText(quote.createdAt)}`, {
      x: 42,
      y: height - 234,
      size: 10,
      font: regular,
      color: dark,
    });

    page.drawText(`Valid until: ${expiryDate}`, {
      x: 42,
      y: height - 253,
      size: 10,
      font: regular,
      color: dark,
    });

    // Customer details
    page.drawText("PREPARED FOR", {
      x: 42,
      y: height - 290,
      size: 10,
      font: bold,
      color: brown,
    });

    let customerY = height - 312;

    const customerLines = [
      quote.organization || quote.customerName,
      quote.organization ? `Contact: ${quote.customerName}` : "",
      quote.customerEmail || "",
      quote.customerPhone || "",
    ].filter(Boolean);

    for (const line of customerLines) {
      page.drawText(line, {
        x: 42,
        y: customerY,
        size: 9,
        font: regular,
        color: dark,
        maxWidth: 490,
      });
      customerY -= 15;
    }

    // Product table
    const tableTop = customerY - 20;
    const left = 42;
    const right = width - 42;

    page.drawRectangle({
      x: left,
      y: tableTop - 30,
      width: right - left,
      height: 30,
      color: brown,
    });

    page.drawText("DESCRIPTION", {
      x: left + 10,
      y: tableTop - 19,
      size: 9,
      font: bold,
      color: white,
    });

    page.drawText("QTY", {
      x: 340,
      y: tableTop - 19,
      size: 9,
      font: bold,
      color: white,
    });

    page.drawText("UNIT PRICE", {
      x: 385,
      y: tableTop - 19,
      size: 8,
      font: bold,
      color: white,
    });

    page.drawText("SUBTOTAL", {
      x: 480,
      y: tableTop - 19,
      size: 8,
      font: bold,
      color: white,
    });

    const rowY = tableTop - 52;

    page.drawText(quote.productName.slice(0, 40), {
      x: left + 10,
      y: rowY,
      size: 9,
      font: regular,
      color: dark,
      maxWidth: 275,
    });

    page.drawText(String(quantity), {
      x: 340,
      y: rowY,
      size: 9,
      font: regular,
      color: dark,
    });

    page.drawText(money(unitPrice, currency), {
      x: 385,
      y: rowY,
      size: 8,
      font: regular,
      color: dark,
    });

    page.drawText(money(subtotal, currency), {
      x: 480,
      y: rowY,
      size: 8,
      font: bold,
      color: dark,
    });

    page.drawLine({
      start: { x: left, y: rowY - 18 },
      end: { x: right, y: rowY - 18 },
      thickness: 0.8,
      color: light,
    });

    // Price breakdown
    const totalsX = 315;
    let totalY = rowY - 45;

    const drawTotalRow = (
      label: string,
      value: number,
      isBold = false
    ) => {
      page.drawText(label, {
        x: totalsX,
        y: totalY,
        size: 10,
        font: isBold ? bold : regular,
        color: isBold ? brown : dark,
      });

      page.drawText(money(value, currency), {
        x: 425,
        y: totalY,
        size: 10,
        font: isBold ? bold : regular,
        color: isBold ? brown : dark,
      });

      totalY -= 20;
    };

    drawTotalRow("Subtotal (before VAT)", subtotal);
    drawTotalRow("VAT (18%)", vatAmount);

    page.drawLine({
      start: { x: totalsX, y: totalY + 8 },
      end: { x: right, y: totalY + 8 },
      thickness: 1,
      color: brown,
    });

    totalY -= 5;
    drawTotalRow("TOTAL INCLUDING VAT", grandTotal, true);

    // Customer requirement
    let notesY = totalY - 10;

    if (quote.message) {
      page.drawText("CUSTOMER REQUIREMENT", {
        x: 42,
        y: notesY,
        size: 9,
        font: bold,
        color: brown,
      });

      notesY -= 15;

      page.drawText(quote.message.slice(0, 250), {
        x: 42,
        y: notesY,
        size: 8,
        font: regular,
        color: dark,
        maxWidth: 500,
        lineHeight: 11,
      });

      notesY -= 55;
    }

    if (quote.adminNotes) {
      page.drawText("NOTES FROM KLICL", {
        x: 42,
        y: notesY,
        size: 9,
        font: bold,
        color: brown,
      });

      notesY -= 15;

      page.drawText(quote.adminNotes.slice(0, 220), {
        x: 42,
        y: notesY,
        size: 8,
        font: regular,
        color: dark,
        maxWidth: 500,
        lineHeight: 11,
      });

      notesY -= 35;
    }

    // Bank details: display only configured official details.
    const bankLines = [
      BANK_DETAILS.bankName
        ? `Bank: ${BANK_DETAILS.bankName}`
        : "",
      BANK_DETAILS.accountName
        ? `Account Name: ${BANK_DETAILS.accountName}`
        : "",
      BANK_DETAILS.accountNumber
        ? `Account Number: ${BANK_DETAILS.accountNumber}`
        : "",
      BANK_DETAILS.branch ? `Branch: ${BANK_DETAILS.branch}` : "",
      BANK_DETAILS.swiftCode
        ? `SWIFT/BIC: ${BANK_DETAILS.swiftCode}`
        : "",
      BANK_DETAILS.tin ? `TIN: ${BANK_DETAILS.tin}` : "",
    ].filter(Boolean);

    if (bankLines.length > 0) {
      const bankHeaderY = Math.max(notesY - 10, 135);

      page.drawRectangle({
        x: 42,
        y: bankHeaderY - 95,
        width: width - 84,
        height: 105,
        color: light,
      });

      page.drawText("BANK DETAILS / PAYMENT INFORMATION", {
        x: 52,
        y: bankHeaderY - 10,
        size: 9,
        font: bold,
        color: brown,
      });

      let bankY = bankHeaderY - 28;

      for (const line of bankLines) {
        if (bankY < bankHeaderY - 88) break;

        page.drawText(line, {
          x: 52,
          y: bankY,
          size: 8,
          font: regular,
          color: dark,
          maxWidth: 475,
        });

        bankY -= 13;
      }
    }

    // VAT note
    page.drawText(
      "VAT calculated at 18% on the subtotal, subject to applicable tax requirements.",
      {
        x: 42,
        y: 73,
        size: 7,
        font: regular,
        color: muted,
        maxWidth: 500,
      }
    );

    // Footer
    page.drawLine({
      start: { x: 42, y: 55 },
      end: { x: width - 42, y: 55 },
      thickness: 0.8,
      color: light,
    });

    page.drawText(
      "Thank you for considering KLICL products and services.",
      {
        x: 42,
        y: 36,
        size: 8,
        font: regular,
        color: muted,
      }
    );

    page.drawText("KLICL | Made in Tanzania", {
      x: width - 175,
      y: 36,
      size: 8,
      font: bold,
      color: brown,
    });

    const bytes = await pdf.save();
    const safeName = String(quoteNumber).replace(
      /[^a-zA-Z0-9-_]/g,
      "_"
    );

    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="KLICL-Quotation-${safeName}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET /api/quotes/[id]/pdf:", error);

    return NextResponse.json(
      { error: "Imeshindwa kutengeneza quotation PDF." },
      { status: 500 }
    );
  }
}
