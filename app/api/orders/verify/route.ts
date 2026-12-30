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
     * ONLY SHOP STAFF / SHOP MANAGER
     */
    if (
      user.role !== "SHOP_STAFF" &&
      user.role !== "SHOP_MANAGER" &&
      user.role !== "ADMIN"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to verify pickup orders.",
        },
        { status: 403 }
      );
    }

    /*
     * PERMISSION
     */
    if (
      user.role !== "ADMIN" &&
      !user.permissions.includes("SCAN_QR") &&
      !user.permissions.includes("VERIFY_PICKUP")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "You do not have permission to verify QR codes.",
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
     * ADMIN CAN VERIFY ANY ORDER
     *
     * SHOP STAFF / MANAGER CAN ONLY VERIFY
     * ORDERS FROM THEIR ASSIGNED SHOPS.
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
              "You are not authorized to verify an order from this shop.",
            order,
          },
          { status: 403 }
        );
      }
    }

    /*
     * ONLY PICKUP ORDERS
     */
    if (order.fulfillmentType !== "PICKUP") {
      return NextResponse.json(
        {
          success: false,
          message:
            "This order is not a pickup order.",
          order,
        },
        { status: 400 }
      );
    }

    /*
     * PAYMENT MUST BE PAID
     */
    if (order.paymentStatus !== "PAID") {
      return NextResponse.json(
        {
          success: false,
          message:
            "This order has not been paid. Pickup verification is not allowed.",
          order,
        },
        { status: 400 }
      );
    }

    /*
     * ORDER MUST BE READY FOR PICKUP
     *
     * IMPORTANT:
     * Verification DOES NOT complete the order.
     */
    if (order.status !== "READY_FOR_PICKUP") {
      return NextResponse.json(
        {
          success: false,
          message:
            `QR verification is only available when the order is READY_FOR_PICKUP. Current status: ${order.status}.`,
          order,
        },
        { status: 400 }
      );
    }

    /*
     * VERIFY THE ORDER
     *
     * IMPORTANT:
     * We ONLY set verifiedAt.
     *
     * We DO NOT set:
     * - pickedUpAt
     * - completedAt
     * - status COMPLETED
     */
    const verifiedOrder = await prisma.order.update({
      where: {
        id: order.id,
      },
      data: {
        verifiedAt: order.verifiedAt ?? new Date(),
      },
      include: {
        shop: true,
        items: true,
      },
    });

    return NextResponse.json({
      success: true,
      verified: true,
      message:
        "QR verification successful. Order is ready for handover.",
      order: verifiedOrder,
    });
  } catch (error) {
    console.error("VERIFY QR ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to verify QR code.",
      },
      { status: 500 }
    );
  }
}