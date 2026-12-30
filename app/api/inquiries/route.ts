
import { NextResponse } from "next/server";
import { prisma } from "../../../src/lib/prisma";
import { getCurrentUser } from "../../../src/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const optionalText = (value: unknown): string | null =>
  typeof value === "string" && value.trim()
    ? value.trim()
    : null;

    // GET ALL INQUIRIES - ADMIN AND HEAD OF SALES
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Tafadhali login kwanza." },
        { status: 401 }
      );
    }

    const allowedRoles = [
      "ADMIN",
      "HEAD_OF_SALES",
    ];

    if (!allowedRoles.includes(String(user.role).toUpperCase())) {
      return NextResponse.json(
        { success: false, error: "Huna ruhusa ya kuona inquiries." },
        { status: 403 }
      );
    }

    const inquiries = await prisma.inquiry.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        answeredBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      total: inquiries.length,
      inquiries,
    });
  } catch (error) {
    console.error("GET /api/inquiries ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Imeshindwa kupata inquiries.",
      },
      { status: 500 }
    );
  }
}

/*
 * CREATE PUBLIC PRODUCT INQUIRY
 * Customers do not need to log in.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const customerName = optionalText(body.customerName);
    const customerEmail = optionalText(body.customerEmail);
    const customerPhone = optionalText(body.customerPhone);
    const productName = optionalText(body.productName);
    const subject = optionalText(body.subject);
    const message = optionalText(body.message);

    if (!customerName || !subject || !message) {
      return NextResponse.json(
        {
          success: false,
          error: "Jina, mada na ujumbe wa inquiry vinahitajika.",
        },
        { status: 400 }
      );
    }

    if (customerName.length > 150 || subject.length > 200 ||
        message.length > 5000) {
      return NextResponse.json(
        {
          success: false,
          error: "Baadhi ya taarifa ni ndefu kuliko kiwango kinachoruhusiwa.",
        },
        { status: 400 }
      );
    }

    if (
      customerEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Tafadhali weka email sahihi.",
        },
        { status: 400 }
      );
    }
    if (!customerEmail && !customerPhone) {
  return NextResponse.json(
    {
      success: false,
      error: "Email au namba ya simu inahitajika.",
    },
    { status: 400 }
  );
}

    // Save inquiry first.
    const inquiry = await prisma.inquiry.create({
      data: {
        customerName,
        customerEmail,
        customerPhone,
        productName,
        subject,
        message,
      },
    });

    // Notify Admin, Head of Sales and staff with notification permission.
    // Notification failure must not delete the saved inquiry.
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
                hasSome: ["RECEIVE_NOTIFICATIONS"],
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
            type: "INQUIRY_RECEIVED",
            title: "Inquiry mpya imepokelewa",
            message: `${customerName} ametuma inquiry: ${subject}`,
            inquiryId: inquiry.id,
          })),
        });
      }
    } catch (notificationError) {
      console.error(
        "Inquiry imehifadhiwa lakini notification imeshindwa:",
        notificationError
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Inquiry yako imepokelewa kwa mafanikio. Timu yetu itawasiliana nawe.",
        inquiry: {
          id: inquiry.id,
          inquiryNumber: inquiry.inquiryNumber,
          status: inquiry.status,
          createdAt: inquiry.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/inquiries ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Imeshindwa kutuma inquiry. Tafadhali jaribu tena.",
      },
      { status: 500 }
    );
  }
}

