
import { NextResponse } from "next/server";
import { prisma } from "../../../../../src/lib/prisma";
import { requireRole } from "../../../../../src/lib/authorization";
import {
  Role,
  SupplyRequestStatus,
} from "../../../../../src/generated/prisma/client";

const validStatuses = Object.values(SupplyRequestStatus);

const allowedTransitions: Record<
  SupplyRequestStatus,
  SupplyRequestStatus[]
> = {
  PENDING: [SupplyRequestStatus.UNDER_REVIEW],
  UNDER_REVIEW: [
    SupplyRequestStatus.ACCEPTED,
    SupplyRequestStatus.REJECTED,
  ],
  ACCEPTED: [SupplyRequestStatus.FULFILLED],
  REJECTED: [],
  FULFILLED: [],
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole([
      Role.ADMIN,
      Role.PROCUREMENT,
    ]);

    if (!auth.authorized) {
      return auth.response;
    }

    const { id: rawId } = await params;
    const id = Number(rawId);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid request ID." },
        { status: 400 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid request data." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const updateData: {
      status?: SupplyRequestStatus;
      procurementNotes?: string | null;
    } = {};

    if ("status" in data) {
      if (
        typeof data.status !== "string" ||
        !validStatuses.includes(
          data.status as SupplyRequestStatus
        )
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid request status." },
          { status: 400 }
        );
      }

      updateData.status = data.status as SupplyRequestStatus;
    }

    if ("procurementNotes" in data) {
      if (
        data.procurementNotes !== null &&
        typeof data.procurementNotes !== "string"
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid procurement notes.",
          },
          { status: 400 }
        );
      }

      const notes =
        typeof data.procurementNotes === "string"
          ? data.procurementNotes.trim()
          : "";

      if (notes.length > 5000) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Procurement notes cannot exceed 5000 characters.",
          },
          { status: 400 }
        );
      }

      updateData.procurementNotes = notes || null;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Provide a status or procurement notes to update.",
        },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const current = await tx.supplyRequest.findUnique({
        where: { id },
        select: {
          id: true,
          status: true,
          procurementNotes: true,
        },
      });

      if (!current) {
        return {
          error: "NOT_FOUND" as const,
        };
      }

      const requestedStatus = updateData.status;
      const changingStatus =
        requestedStatus !== undefined &&
        requestedStatus !== current.status;

      if (changingStatus && requestedStatus) {
        const allowed = allowedTransitions[current.status];

        if (!allowed.includes(requestedStatus)) {
          return {
            error: "INVALID_TRANSITION" as const,
            currentStatus: current.status,
          };
        }

        if (requestedStatus === SupplyRequestStatus.REJECTED) {
          const reason = updateData.procurementNotes;

          if (
            typeof reason !== "string" ||
            reason.trim().length === 0
          ) {
            return {
              error: "REJECTION_REASON_REQUIRED" as const,
            };
          }
        }

        if (requestedStatus === SupplyRequestStatus.FULFILLED) {
          if (data.fulfillmentConfirmed !== true) {
            return {
              error: "FULFILLMENT_CONFIRMATION_REQUIRED" as const,
            };
          }
        }
      }

      // A request cannot change its status after it is closed.
      // Procurement notes may still be edited independently.
      const updated = await tx.supplyRequest.updateMany({
        where: {
          id,
          status: current.status,
        },
        data: updateData,
      });

      if (updated.count !== 1) {
        return {
          error: "CONCURRENT_UPDATE" as const,
        };
      }

      return {
        request: await tx.supplyRequest.findUniqueOrThrow({
          where: { id },
          select: {
            id: true,
            status: true,
            procurementNotes: true,
            updatedAt: true,
          },
        }),
      };
    });

    if ("error" in result) {
      switch (result.error) {
        case "NOT_FOUND":
          return NextResponse.json(
            {
              success: false,
              message: "Supplier request not found.",
            },
            { status: 404 }
          );

        case "INVALID_TRANSITION":
          return NextResponse.json(
            {
              success: false,
              message: `Status cannot change from ${result.currentStatus} to the requested status.`,
            },
            { status: 409 }
          );

        case "REJECTION_REASON_REQUIRED":
          return NextResponse.json(
            {
              success: false,
              message:
                "A rejection reason is required before rejecting a request.",
            },
            { status: 400 }
          );

        case "FULFILLMENT_CONFIRMATION_REQUIRED":
          return NextResponse.json(
            {
              success: false,
              message:
                "Confirm that the materials have been received before marking the request as fulfilled.",
            },
            { status: 400 }
          );

        case "CONCURRENT_UPDATE":
          return NextResponse.json(
            {
              success: false,
              message:
                "This request was updated elsewhere. Refresh and try again.",
            },
            { status: 409 }
          );
      }
    }

    return NextResponse.json({
      success: true,
      message: "Supplier request updated successfully.",
      request: result.request,
    });
  } catch (error) {
    console.error(
      "PATCH /api/procurement/supply-requests/[id] error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update supplier request.",
      },
      { status: 500 }
    );
  }
}
