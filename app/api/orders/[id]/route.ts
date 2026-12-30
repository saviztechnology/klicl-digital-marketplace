
import { NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import { getCurrentUser } from "@/src/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    /*
     * AUTHENTICATION
     */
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
     * PERMISSION
     *
     * ADMIN and HEAD_OF_SALES can manage all orders.
     * SHOP_MANAGER and SHOP_STAFF can manage
     * orders belonging to their assigned shops.
     */
    const canManageOrders =
      user.role === "ADMIN" ||
      user.role === "HEAD_OF_SALES" ||
      user.role === "SHOP_MANAGER" ||
      user.role === "SHOP_STAFF";

    if (!canManageOrders) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to update orders.",
        },
        { status: 403 }
      );
    }

    /*
     * ORDER ID
     */
    const { id } = await params;
    const orderId = Number(id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid order ID.",
        },
        { status: 400 }
      );
    }

    /*
     * REQUEST BODY
     */
    const body = await request.json();
    const newStatus = String(body.status || "").trim();

    const allowedStatuses = [
      "CONFIRMED",
      "READY_FOR_PICKUP",
      "OUT_FOR_DELIVERY",
      "COMPLETED",
      "CANCELLED",
    ];

    if (!allowedStatuses.includes(newStatus)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid order status.",
        },
        { status: 400 }
      );
    }

    /*
     * FIND ORDER
     */
    const order = await prisma.order.findUnique({
      where: {
        id: orderId,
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
     * SHOP STAFF AUTHORIZATION
     *
     * Shop Manager and Shop Staff can only
     * update orders belonging to assigned shops.
     */
    if (
      user.role === "SHOP_MANAGER" ||
      user.role === "SHOP_STAFF"
    ) {
      const assignedShopIds = user.shopAssignments.map(
        (assignment) => assignment.shopId
      );

      if (
        !order.shopId ||
        !assignedShopIds.includes(order.shopId)
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "You are not authorized to update this shop order.",
          },
          { status: 403 }
        );
      }
    }

    /*
     * CURRENT STATUS
     */
    const currentStatus = order.status;

    /*
     * CONFIRMATION
     */
    if (
      newStatus === "CONFIRMED" &&
      currentStatus !== "PENDING"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Only pending orders can be confirmed.",
        },
        { status: 400 }
      );
    }

    /*
     * READY FOR PICKUP
     */
    if (
      newStatus === "READY_FOR_PICKUP" &&
      (
        currentStatus !== "CONFIRMED" ||
        order.fulfillmentType !== "PICKUP"
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Only confirmed pickup orders can be marked ready for pickup.",
        },
        { status: 400 }
      );
    }

    /*
     * OUT FOR DELIVERY
     */
    if (
      newStatus === "OUT_FOR_DELIVERY" &&
      (
        currentStatus !== "CONFIRMED" ||
        order.fulfillmentType !== "DELIVERY"
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Only confirmed delivery orders can be sent out for delivery.",
        },
        { status: 400 }
      );
    }

    /*
     * PICKUP HANDOVER
     *
     * Customer must first reach READY_FOR_PICKUP.
     * Payment and QR verification are mandatory.
     */
    if (
      newStatus === "COMPLETED" &&
      order.fulfillmentType === "PICKUP"
    ) {
      if (currentStatus !== "READY_FOR_PICKUP") {
        return NextResponse.json(
          {
            success: false,
            message:
              "Pickup order must be READY_FOR_PICKUP before handover.",
          },
          { status: 400 }
        );
      }

      if (order.paymentStatus !== "PAID") {
        return NextResponse.json(
          {
            success: false,
            message:
              "Order cannot be handed over because payment is not completed.",
          },
          { status: 400 }
        );
      }

      if (!order.verifiedAt) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Customer QR/receipt must be verified before handover.",
          },
          { status: 400 }
        );
      }
    }

    /*
     * DELIVERY COMPLETION
     */
    if (
      newStatus === "COMPLETED" &&
      order.fulfillmentType === "DELIVERY"
    ) {
      if (currentStatus !== "OUT_FOR_DELIVERY") {
        return NextResponse.json(
          {
            success: false,
            message:
              "Delivery order must be OUT_FOR_DELIVERY before completion.",
          },
          { status: 400 }
        );
      }
    }

    /*
     * CANCELLATION
     */
    if (newStatus === "CANCELLED") {
      if (currentStatus === "COMPLETED") {
        return NextResponse.json(
          {
            success: false,
            message:
              "Completed orders cannot be cancelled.",
          },
          { status: 400 }
        );
      }
    }

    /*
     * TIMESTAMPS
     */
    const updateData: any = {
      status: newStatus,
    };

    /*
     * PICKUP HANDOVER TIMESTAMPS
     */
    if (
      newStatus === "COMPLETED" &&
      order.fulfillmentType === "PICKUP"
    ) {
      const now = new Date();

      updateData.pickedUpAt = now;
      updateData.completedAt = now;
    }

    /*
     * DELIVERY COMPLETION TIMESTAMP
     */
    if (
      newStatus === "COMPLETED" &&
      order.fulfillmentType === "DELIVERY"
    ) {
      updateData.completedAt = new Date();
    }

    /*
     * UPDATE ORDER
     */
    const updatedOrder = await prisma.order.update({
      where: {
        id: order.id,
      },
      data: updateData,
      include: {
        shop: true,
        items: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Order updated to ${newStatus}.`,
      order: updatedOrder,
    });
  } catch (error) {
    console.error("UPDATE ORDER ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update order.",
      },
      { status: 500 }
    );
  }
}
