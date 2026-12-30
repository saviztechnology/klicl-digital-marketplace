
import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/prisma";
import { getCurrentUser } from "../../../../src/lib/auth";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const INQUIRY_MANAGEMENT_ROLES = [
  "ADMIN",
  "HEAD_OF_SALES",
];

const ALLOWED_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "ANSWERED",
  "CLOSED",
] as const;

type InquiryStatus = (typeof ALLOWED_STATUSES)[number];

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { success: false, error: message },
    {
      status,
      headers: { "Cache-Control": "no-store" },
    }
  );
}

// GET SINGLE INQUIRY
export async function GET(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("Tafadhali login kwanza.", 401);
    }

    const role = String(user.role).toUpperCase();

    if (!INQUIRY_MANAGEMENT_ROLES.includes(role)) {
      return errorResponse(
        "Huna ruhusa ya kuona inquiry hii.",
        403
      );
    }

    const { id } = await params;

    const inquiry = await prisma.inquiry.findUnique({
      where: { id },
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

    if (!inquiry) {
      return errorResponse("Inquiry haijapatikana.", 404);
    }

    return NextResponse.json(
      {
        success: true,
        inquiry,
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    console.error("GET /api/inquiries/[id] ERROR:", error);

    return errorResponse(
      "Imeshindwa kupata inquiry.",
      500
    );
  }
}

// UPDATE INQUIRY - SAVE REPLY OR CHANGE STATUS
export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse("Tafadhali login kwanza.", 401);
    }

    const role = String(user.role).toUpperCase();

    if (!INQUIRY_MANAGEMENT_ROLES.includes(role)) {
      return errorResponse(
        "Huna ruhusa ya kujibu inquiry.",
        403
      );
    }

    const { id } = await params;

    // Validate request body
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return errorResponse("Request body si JSON sahihi.", 400);
    }

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return errorResponse(
        "Taarifa zilizotumwa si sahihi.",
        400
      );
    }

    const payload = body as Record<string, unknown>;

    const existingInquiry = await prisma.inquiry.findUnique({
      where: { id },
    });

    if (!existingInquiry) {
      return errorResponse("Inquiry haijapatikana.", 404);
    }

    const updateData: {
      answer?: string;
      status?: InquiryStatus;
      answeredById?: number;
      answeredAt?: Date;
    } = {};

    // Validate and save reply
    if (payload.answer !== undefined) {
      if (
        typeof payload.answer !== "string" ||
        !payload.answer.trim()
      ) {
        return errorResponse(
          "Jibu haliwezi kuwa tupu.",
          400
        );
      }

      const cleanAnswer = payload.answer.trim();

      if (cleanAnswer.length > 5000) {
        return errorResponse(
          "Jibu limezidi urefu unaoruhusiwa wa herufi 5000.",
          400
        );
      }

      // Prevent conflicting answer and status updates
      if (
        payload.status !== undefined &&
        payload.status !== "ANSWERED"
      ) {
        return errorResponse(
          "Jibu jipya lazima liwe na status ANSWERED.",
          400
        );
      }

      updateData.answer = cleanAnswer;
      updateData.status = "ANSWERED";
      updateData.answeredById = user.id;
      updateData.answeredAt = new Date();
    }

    // Validate status update
    if (payload.status !== undefined) {
      if (
        typeof payload.status !== "string" ||
        !ALLOWED_STATUSES.includes(
          payload.status as InquiryStatus
        )
      ) {
        return errorResponse(
          "Inquiry status si sahihi.",
          400
        );
      }

      const requestedStatus = payload.status as InquiryStatus;

      if (
        requestedStatus === "ANSWERED" &&
        !updateData.answer &&
        !existingInquiry.answer
      ) {
        return errorResponse(
          "Weka jibu kabla ya kuweka status kuwa ANSWERED.",
          400
        );
      }

      updateData.status = requestedStatus;

      // Record who marked the inquiry as answered
      // if it already has an answer but tracking is missing.
      if (
        requestedStatus === "ANSWERED" &&
        !updateData.answer
      ) {
        if (!existingInquiry.answeredAt) {
          updateData.answeredAt = new Date();
        }

        if (!existingInquiry.answeredById) {
          updateData.answeredById = user.id;
        }
      }
    }

    // Prevent empty updates
    if (Object.keys(updateData).length === 0) {
      return errorResponse(
        "Hakuna taarifa mpya za kubadilisha.",
        400
      );
    }

    const inquiry = await prisma.inquiry.update({
      where: { id },
      data: updateData,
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

    return NextResponse.json(
      {
        success: true,
        message: "Inquiry imebadilishwa kwa mafanikio.",
        inquiry,
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    console.error("PATCH /api/inquiries/[id] ERROR:", error);

    return errorResponse(
      "Imeshindwa kubadilisha inquiry.",
      500
    );
  }
}

