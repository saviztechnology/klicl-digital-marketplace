import { NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import { getCurrentUser } from "@/src/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication required.",
        },
        { status: 401 }
      );
    }

    /*
     * ONLY SHOP STAFF / SHOP MANAGER / ADMIN
     */
    if (
      user.role !== "SHOP_STAFF" &&
      user.role !== "SHOP_MANAGER" &&
      user.role !== "ADMIN"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to complete pickup handover.",
        },
        { status: 403 }
      );
    }

    /*
     * CONFIRM_HANDOVER PERMISSION
     */
    if (
      user.role !== "ADMIN" &&
      !user.permissions.includes("CONFIRM_HANDOVER")
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "You do not have permission to confirm order handover.",
        },
        { status: 403 }
      );
    }

    const body = await request.json();

    const receiptId = String(body.receiptId || "").trim();

    if (!receiptId) {
      return NextResponse.json(
        {
          success: false,
          message: "Receipt ID is required.",
        },
        { status: 400 }
      );
    }

    /*
     * FIND ORDER
     */
    const order = await prisma.order.findUnique({
      where: {
        receiptId,
      },
      include: {
        shop: true,
        items: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: "Order not found.",
        },
        { status: 404 }
      );
    }

    /*
     * SHOP ACCESS
     */
    if (user.role !== "ADMIN") {
      const assignment = await prisma.userShop.findFirst({
        where: {
          userId: user.id,
          shopId: order.shopId ?? -1,
        },
      });

      if (!assignment) {
        return NextResponse.json(
          {
            success: false,
            message:
              "You are not authorized to complete handover for this shop.",
            order,
          },
          { status: 403 }
        );
      }
    }

    /*
     * ONLY PICKUP
     */
    if (order.fulfillmentType !== "PICKUP") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Handover confirmation is only available for pickup orders.",
          order,
        },
        { status: 400 }
      );
    }

    /*
     * PAYMENT CHECK
     */
    if (order.paymentStatus !== "PAID") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Payment has not been completed. Handover is not allowed.",
          order,
        },
        { status: 400 }
      );
    }

    /*
     * ORDER MUST STILL BE READY FOR PICKUP
     */
    if (order.status !== "READY_FOR_PICKUP") {
      return NextResponse.json(
        {
          success: false,
          message:
            `Handover is not available for this order. Current status: ${order.status}.`,
          order,
        },
        { status: 400 }
      );
    }

    /*
     * QR MUST HAVE BEEN VERIFIED FIRST
     */
    if (!order.verifiedAt) {
      return NextResponse.json(
        {
          success: false,
          message:
            "QR verification is required before confirming handover.",
          order,
        },
        { status: 400 }
      );
    }

    /*
     * COMPLETE HANDOVER
     *
     * THIS IS THE ONLY PLACE WHERE
     * PICKUP ORDER BECOMES COMPLETED.
     */
    const now = new Date();

    const completedOrder = await prisma.order.update({
      where: {
        id: order.id,
      },
      data: {
        status: "COMPLETED",
        pickedUpAt: now,
        completedAt: now,
      },
      include: {
        shop: true,
        items: true,
      },
    });

    return NextResponse.json({
      success: true,
      completed: true,
      message:
        "Handover confirmed successfully. Order completed.",
      order: completedOrder,
    });
  } catch (error) {
    console.error("HANDOVER ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to confirm order handover.",
      },
      { status: 500 }
    );
  }
}