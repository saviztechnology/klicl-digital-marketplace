
import { NextResponse } from "next/server";
import { prisma } from "../../../src/lib/prisma";
import { getCurrentUser } from "../../../src/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const optionalText = (value: unknown): string | null =>
  typeof value === "string" && value.trim()
    ? value.trim()
    : null;

const QUOTE_MANAGEMENT_ROLES = [
  "ADMIN",
  "SUPER_ADMIN",
  "HEAD_OF_SALES",
];

/*
 * GET ALL CUSTOMER QUOTATIONS
 * Only Admin and Head of Sales can view all requests.
 */
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Tafadhali login kwanza." },
        { status: 401 }
      );
    }

    const role = String(user.role).toUpperCase();

    if (!QUOTE_MANAGEMENT_ROLES.includes(role)) {
      return NextResponse.json(
        {
          success: false,
          error: "Huna ruhusa ya kuona maombi ya quotations.",
        },
        { status: 403 }
      );
    }

    const quotes = await prisma.quote.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(
      {
        success: true,
        count: quotes.length,
        quotes,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (error) {
    console.error("GET /api/quotes ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Imeshindwa kupata maombi ya quotations.",
      },
      { status: 500 }
    );
  }
}

/*
 * CREATE CUSTOMER QUOTATION
 * Public customers do not need to login.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const customerName =
      typeof body.customerName === "string"
        ? body.customerName.trim()
        : "";

    const productName =
      typeof body.productName === "string"
        ? body.productName.trim()
        : "";

    const quantity = Number(body.quantity);
    const organizationId = optionalText(body.organizationId);

    if (
      !customerName ||
      !productName ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Jina la mteja, jina la bidhaa na quantity halali vinahitajika.",
        },
        { status: 400 }
      );
    }

    // Save quotation in database first.
    const quote = await prisma.quote.create({
      data: {
        organizationId,
        customerName,
        customerEmail: optionalText(body.customerEmail),
        customerPhone: optionalText(body.customerPhone),
        organization: optionalText(body.organization),
        productName,
        quantity,
        message: optionalText(body.message),
      },
    });

    // Notify Admin, Head of Sales and relevant staff.
    // Notification failure does not delete the quotation.
    try {
      const recipients = await prisma.user.findMany({
        where: {
          isActive: true,
          OR: [
            {
              role: {
                in: ["ADMIN", "HEAD_OF_SALES"],
              },
            },
            {
              permissions: {
                hasSome: [
                  "MANAGE_QUOTES",
                  "RECEIVE_NOTIFICATIONS",
                ],
              },
            },
          ],
        },
        select: {
          id: true,
        },
      });

      if (recipients.length > 0) {
        await prisma.notification.createMany({
          data: recipients.map((recipient) => ({
            userId: recipient.id,
            type: "QUOTE_RECEIVED",
            title: "Quotation mpya imepokelewa",
            message: `${customerName} ameomba quotation ya ${productName}, quantity: ${quantity}.`,
            quoteId: quote.id,
          })),
        });
      }
    } catch (notificationError) {
      console.error(
        "Quotation imehifadhiwa lakini notification imeshindwa:",
        notificationError
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Quotation imepokelewa kwa mafanikio.",
        quote,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/quotes ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Imeshindwa kuhifadhi quotation.",
      },
      { status: 500 }
    );
  }
}
