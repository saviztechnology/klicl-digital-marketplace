
import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/prisma";
import { getCurrentUser } from "../../../../src/lib/auth";

export const dynamic = "force-dynamic";

const ADMIN_ROLES = [
  "ADMIN",
  "SUPER_ADMIN",
  "HEAD_OF_SALES",
];
const VAT_RATE = 0.18;

const VALID_STATUSES = [
  "PENDING",
  "REVIEWING",
  "SENT",
  "ACCEPTED",
  "REJECTED",
  "EXPIRED",
] as const;

type QuoteStatus = (typeof VALID_STATUSES)[number];

type RouteContext = {
  params: Promise<{ id: string }>;
};

function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function calculateGrandTotal(
  unitPrice: number,
  quantity: number
): number {
  const subtotal = roundMoney(unitPrice * quantity);
  const vat = roundMoney(subtotal * VAT_RATE);

  return roundMoney(subtotal + vat);
}

/**
 * GET: Retrieve one quotation.
 */
export async function GET(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get("organizationId");

    if (!organizationId?.trim()) {
      return NextResponse.json(
        { error: "Organization ID inahitajika." },
        { status: 400 }
      );
    }

    const quote = await prisma.quote.findFirst({
      where: {
        id,
        organizationId: organizationId.trim(),
      },
      select: {
        id: true,
        quoteNumber: true,
        organizationId: true,
        customerName: true,
        customerEmail: true,
        customerPhone: true,
        organization: true,
        productId: true,
        productName: true,
        quantity: true,
        unitPrice: true,
        totalPrice: true,
        currency: true,
        message: true,
        status: true,
        adminNotes: true,
        createdAt: true,
        updatedAt: true,
        expiresAt: true,
      },
    });

    if (!quote) {
      return NextResponse.json(
        { error: "Quotation haijapatikana." },
        { status: 404 }
      );
    }

    return NextResponse.json({ quote });
  } catch (error) {
    console.error("GET /api/quotes/[id]:", error);

    return NextResponse.json(
      { error: "Imeshindwa kupata quotation." },
      { status: 500 }
    );
  }
}

/**
 * PATCH: Admin/Super Admin updates quotation details.
 *
 * LOCK:
 * Once a quotation reaches ACCEPTED, no further changes
 * are allowed through this endpoint.
 *
 * Pricing:
 * Subtotal = unitPrice * quantity
 * VAT = subtotal * 18%
 * Total = subtotal + VAT
 */
export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Tafadhali login kwanza." },
        { status: 401 }
      );
    }

    if (!ADMIN_ROLES.includes(String(user.role).toUpperCase())) {
      return NextResponse.json(
        { error: "Huna ruhusa ya kubadilisha quotation." },
        { status: 403 }
      );
    }

    const { id } = await params;

    let body: Record<string, unknown>;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Taarifa zilizotumwa si JSON halali." },
        { status: 400 }
      );
    }

    const data: {
      status?: QuoteStatus;
      adminNotes?: string | null;
      unitPrice?: number | null;
      totalPrice?: number | null;
      expiresAt?: Date | null;
    } = {};

    // Validate status.
    if (body.status !== undefined) {
      if (
        typeof body.status !== "string" ||
        !VALID_STATUSES.includes(body.status as QuoteStatus)
      ) {
        return NextResponse.json(
          { error: "Status uliyochagua si halali." },
          { status: 400 }
        );
      }

      data.status = body.status as QuoteStatus;
    }

    // Validate admin notes.
    if (body.adminNotes !== undefined) {
      if (
        body.adminNotes !== null &&
        typeof body.adminNotes !== "string"
      ) {
        return NextResponse.json(
          { error: "adminNotes lazima iwe maandishi." },
          { status: 400 }
        );
      }

      if (
        typeof body.adminNotes === "string" &&
        body.adminNotes.length > 5000
      ) {
        return NextResponse.json(
          { error: "Admin Notes zisizidi herufi 5000." },
          { status: 400 }
        );
      }

      data.adminNotes =
        typeof body.adminNotes === "string"
          ? body.adminNotes.trim()
          : null;
    }

    // Validate unit price.
    if (body.unitPrice !== undefined) {
      if (body.unitPrice === null || body.unitPrice === "") {
        data.unitPrice = null;
      } else {
        const unitPrice = Number(body.unitPrice);

        if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
          return NextResponse.json(
            {
              error:
                "Unit Price lazima iwe namba iliyo zaidi ya sifuri.",
            },
            { status: 400 }
          );
        }

        data.unitPrice = roundMoney(unitPrice);
      }
    }

    // Never trust a totalPrice sent by the browser.
    // It is calculated from the saved quantity and unit price.

    // Validate expiry date.
    if (body.expiresAt !== undefined) {
      if (body.expiresAt === null || body.expiresAt === "") {
        data.expiresAt = null;
      } else if (typeof body.expiresAt !== "string") {
        return NextResponse.json(
          { error: "Tarehe ya mwisho si sahihi." },
          { status: 400 }
        );
      } else {
        const expiresAt = new Date(body.expiresAt);

        if (Number.isNaN(expiresAt.getTime())) {
          return NextResponse.json(
            { error: "Tarehe ya mwisho si sahihi." },
            { status: 400 }
          );
        }

        data.expiresAt = expiresAt;
      }
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "Hakuna mabadiliko yaliyotumwa." },
        { status: 400 }
      );
    }

    // Read the existing quotation.
    const existingQuote = await prisma.quote.findUnique({
      where: { id },
      select: {
        id: true,
        quantity: true,
        unitPrice: true,
        totalPrice: true,
        expiresAt: true,
        status: true,
      },
    });

    if (!existingQuote) {
      return NextResponse.json(
        { error: "Quotation haijapatikana." },
        { status: 404 }
      );
    }

    // CRITICAL LOCK:
    // Do not allow any changes once the customer has accepted.
    if (existingQuote.status === "ACCEPTED") {
      return NextResponse.json(
        {
          error:
            "Quotation hii imefungwa kwa sababu mteja ameshakubali. Haiwezi kuhaririwa tena.",
          locked: true,
          status: "ACCEPTED",
        },
        { status: 409 }
      );
    }

    const finalUnitPrice =
      data.unitPrice !== undefined
        ? data.unitPrice
        : existingQuote.unitPrice === null
          ? null
          : Number(existingQuote.unitPrice);

    const finalExpiry =
      data.expiresAt !== undefined
        ? data.expiresAt
        : existingQuote.expiresAt;

    const finalStatus = data.status ?? existingQuote.status;

    // Validate quantity from the database.
    if (
      !Number.isInteger(existingQuote.quantity) ||
      existingQuote.quantity <= 0
    ) {
      return NextResponse.json(
        { error: "Quantity ya quotation hii si sahihi." },
        { status: 400 }
      );
    }

    // Calculate the total on the server.
    if (finalUnitPrice !== null && finalUnitPrice !== undefined) {
      if (
        !Number.isFinite(finalUnitPrice) ||
        finalUnitPrice <= 0
      ) {
        return NextResponse.json(
          {
            error:
              "Unit Price lazima iwe namba iliyo zaidi ya sifuri.",
          },
          { status: 400 }
        );
      }

      data.totalPrice = calculateGrandTotal(
        finalUnitPrice,
        existingQuote.quantity
      );
    } else {
      data.totalPrice = null;
    }

    // SENT and ACCEPTED quotations require valid pricing and expiry.
    if (
      finalStatus === "SENT" ||
      finalStatus === "ACCEPTED"
    ) {
      if (
        finalUnitPrice === null ||
        finalUnitPrice === undefined ||
        finalUnitPrice <= 0
      ) {
        return NextResponse.json(
          {
            error:
              "Weka Unit Price kabla ya kutuma quotation.",
          },
          { status: 400 }
        );
      }

      if (
        !finalExpiry ||
        finalExpiry.getTime() <= Date.now()
      ) {
        return NextResponse.json(
          {
            error:
              "Weka tarehe ya mwisho wa quotation iliyo mbele ya tarehe ya sasa.",
          },
          { status: 400 }
        );
      }
    }

    /*
     * Atomic lock:
     * The database updates only if the status is still not ACCEPTED.
     * This also helps prevent an update racing with acceptance.
     */
    const updateResult = await prisma.quote.updateMany({
      where: {
        id,
        status: { not: "ACCEPTED" },
      },
      data,
    });

    if (updateResult.count === 0) {
      const latestQuote = await prisma.quote.findUnique({
        where: { id },
        select: { id: true, status: true },
      });

      if (!latestQuote) {
        return NextResponse.json(
          { error: "Quotation haijapatikana." },
          { status: 404 }
        );
      }

      return NextResponse.json(
        {
          error:
            latestQuote.status === "ACCEPTED"
              ? "Quotation hii imefungwa. Mteja ameshakubali na haiwezi kuhaririwa tena."
              : "Quotation haikuweza kusasishwa. Tafadhali refresh ukurasa ujaribu tena.",
          locked: latestQuote.status === "ACCEPTED",
          status: latestQuote.status,
        },
        { status: 409 }
      );
    }

    const quote = await prisma.quote.findUnique({
      where: { id },
    });

    if (!quote) {
      return NextResponse.json(
        { error: "Quotation haijapatikana baada ya kusasishwa." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Quotation imesasishwa kwa mafanikio.",
      quote,
      pricing: {
        quantity: existingQuote.quantity,
        unitPrice: finalUnitPrice,
        subtotal:
          finalUnitPrice == null
            ? null
            : roundMoney(
                finalUnitPrice * existingQuote.quantity
              ),
        vatRate: VAT_RATE,
        vatAmount:
          finalUnitPrice == null
            ? null
            : roundMoney(
                roundMoney(
                  finalUnitPrice * existingQuote.quantity
                ) * VAT_RATE
              ),
        grandTotal: data.totalPrice ?? null,
      },
    });
  } catch (error) {
    console.error("PATCH /api/quotes/[id]:", error);

    return NextResponse.json(
      { error: "Imeshindwa kusasisha quotation." },
      { status: 500 }
    );
  }
}
