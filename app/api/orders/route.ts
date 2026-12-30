import { NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";
import { getCurrentUser } from "@/src/lib/auth";

function generateOrderNumber() {
  return `KLICL-${Date.now()
    .toString()
    .slice(-8)}-${Math.floor(1000 + Math.random() * 9000)}`;
}

function generateReceiptId() {
  return `KLICL-REC-${Date.now()
    .toString()
    .slice(-8)}-${Math.floor(1000 + Math.random() * 9000)}`;
}


export async function GET() {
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
     * ADMIN / HEAD OF SALES
     *
     * Both roles can view all company orders.
     */
    if (
      user.role === "ADMIN" ||
      user.role === "HEAD_OF_SALES"
    ) {
      const orders = await prisma.order.findMany({
        orderBy: {
          createdAt: "desc",
        },
        include: {
          shop: true,
          items: true,
        },
      });

      return NextResponse.json({
        success: true,
        orders,
      });
    }

    /*
     * SHOP MANAGER / SHOP STAFF
     *
     * They can only view orders belonging
     * to shops assigned to their accounts.
     */
    if (
      user.role === "SHOP_MANAGER" ||
      user.role === "SHOP_STAFF"
    ) {
      const assignments = await prisma.userShop.findMany({
        where: {
          userId: user.id,
        },
        select: {
          shopId: true,
        },
      });

      const assignedShopIds = assignments.map(
        (assignment) => assignment.shopId
      );

      /*
       * No assigned shop = no orders.
       */
      if (assignedShopIds.length === 0) {
        return NextResponse.json({
          success: true,
          orders: [],
        });
      }

      /*
       * Load all orders belonging to assigned shops.
       * Completed orders remain visible as order history.
       */
      const orders = await prisma.order.findMany({
        where: {
          shopId: {
            in: assignedShopIds,
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        include: {
          shop: true,
          items: true,
        },
      });

      return NextResponse.json({
        success: true,
        orders,
      });
    }

    /*
     * OTHER ROLES
     */
    return NextResponse.json(
      {
        success: false,
        message: "You are not authorized to view shop orders.",
      },
      { status: 403 }
    );
  } catch (error) {
    console.error("GET ORDERS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load orders.",
      },
      { status: 500 }
    );
  }
}


export async function POST(request: Request) {
  try {
    const body = await request.json();

    const customer = body.customer || {};

    const items = Array.isArray(body.items)
      ? body.items
      : [];

    const fulfillment = String(
      body.fulfillment || "pickup"
    ).toLowerCase();

    const pickupStore = body.pickupStore || null;

    const deliveryAddress =
      body.deliveryAddress || "";

    const subtotal = Number(body.subtotal || 0);

    const deliveryFee = Number(
      body.deliveryFee || 0
    );

    const total = Number(body.total || 0);

    const paymentMethod =
      body.paymentMethod || null;

    const paymentNumber =
      body.paymentNumber || null;

    const simulatePayment =
      Boolean(body.simulatePayment);

    /*
     * ==========================================
     * CUSTOMER VALIDATION
     * ==========================================
     */

    if (
      !customer.fullName ||
      !customer.phone
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Customer name and phone are required.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * ==========================================
     * ITEMS VALIDATION
     * ==========================================
     */

    if (items.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Order must contain at least one item.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * ==========================================
     * NORMALIZE ITEMS
     *
     * We validate product IDs and quantities
     * before creating the order.
     * ==========================================
     */

    const normalizedItems = items.map(
      (item: any) => ({
        productId: Number(
          item.id ?? item.productId
        ),

        quantity: Number(
          item.quantity || 1
        ),

        size: item.size
          ? String(item.size)
          : null,

        color: item.color
          ? String(item.color)
          : null,
      })
    );

    /*
     * Validate product IDs and quantities.
     */
    for (const item of normalizedItems) {
      if (
        !Number.isInteger(item.productId) ||
        item.productId <= 0
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "One or more products have an invalid product ID.",
          },
          { status: 400 }
        );
      }

      if (
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Product quantity must be a positive whole number.",
          },
          { status: 400 }
        );
      }
    }

    /*
     * ==========================================
     * COMBINE DUPLICATE PRODUCTS
     *
     * Example:
     *
     * Product 5 x 2
     * Product 5 x 3
     *
     * becomes:
     *
     * Product 5 x 5
     *
     * This prevents stock bypass through
     * duplicate cart lines.
     * ==========================================
     */

    const requestedQuantities = new Map<
      number,
      number
    >();

    for (const item of normalizedItems) {
      const current =
        requestedQuantities.get(
          item.productId
        ) || 0;

      requestedQuantities.set(
        item.productId,
        current + item.quantity
      );
    }

    /*
     * ==========================================
     * FULFILLMENT
     * ==========================================
     */

    const fulfillmentType =
      fulfillment === "delivery"
        ? "DELIVERY"
        : "PICKUP";

    /*
     * ==========================================
     * PICKUP SHOP
     * ==========================================
     */

    let shopId: number | null = null;

    if (fulfillmentType === "PICKUP") {
      const requestedShopId = Number(
        pickupStore?.id
      );

      if (
        !Number.isInteger(
          requestedShopId
        ) ||
        requestedShopId <= 0
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Please select a valid pickup shop.",
          },
          {
            status: 400,
          }
        );
      }

      const shop =
        await prisma.shop.findUnique({
          where: {
            id: requestedShopId,
          },
        });

      if (!shop) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Selected pickup shop was not found.",
          },
          {
            status: 400,
          }
        );
      }

      if (!shop.isActive) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Selected pickup shop is currently inactive.",
          },
          {
            status: 400,
          }
        );
      }

      shopId = shop.id;
    }

    /*
     * ==========================================
     * DELIVERY ORDERS
     * ==========================================
     */

    if (fulfillmentType === "DELIVERY") {
      shopId = null;

      if (!deliveryAddress.trim()) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Delivery address is required.",
          },
          {
            status: 400,
          }
        );
      }
    }

    /*
     * ==========================================
     * PAYMENT
     * ==========================================
     */

    const paymentStatus =
      simulatePayment
        ? "PAID"
        : "PENDING";

    const orderStatus =
      simulatePayment
        ? "CONFIRMED"
        : "PENDING";

    /*
     * ==========================================
     * CREATE ORDER + RESERVE STOCK
     *
     * EVERYTHING INSIDE ONE TRANSACTION.
     *
     * If stock reservation fails,
     * the entire order is rolled back.
     * ==========================================
     */

    const order =
      await prisma.$transaction(
        async (tx) => {
          /*
           * --------------------------------------
           * 1. Load all requested products
           * --------------------------------------
           */

          const productIds = Array.from(
            requestedQuantities.keys()
          );

          const products =
            await tx.product.findMany({
              where: {
                id: {
                  in: productIds,
                },
              },
            });

          /*
           * Check that every requested product exists.
           */
          if (
            products.length !==
            productIds.length
          ) {
            throw new Error(
              "PRODUCT_NOT_FOUND"
            );
          }

          /*
           * --------------------------------------
           * 2. Validate every product
           * --------------------------------------
           */

          for (const product of products) {
            const requestedQuantity =
              requestedQuantities.get(
                product.id
              ) || 0;

            /*
             * Product must be active.
             */
            if (!product.isActive) {
              throw new Error(
                `PRODUCT_INACTIVE:${product.name}`
              );
            }

            /*
             * Minimum order quantity.
             */
            if (
              requestedQuantity <
              product.minimumOrderQuantity
            ) {
              throw new Error(
                `MINIMUM_ORDER:${product.name}:${product.minimumOrderQuantity}`
              );
            }

            /*
             * Current available stock.
             *
             * Physical stock:
             * stockQuantity
             *
             * Already reserved:
             * reservedQuantity
             *
             * Available:
             * stockQuantity - reservedQuantity
             */
            const availableStock =
              product.stockQuantity -
              product.reservedQuantity;

            /*
             * IMPORTANT:
             *
             * Even if payment is pending,
             * the requested quantity cannot
             * exceed currently available stock.
             */
            if (
              requestedQuantity >
              availableStock
            ) {
              throw new Error(
                `INSUFFICIENT_STOCK:${product.name}:${availableStock}:${requestedQuantity}`
              );
            }
          }

          /*
           * --------------------------------------
           * 3. Create the order
           * --------------------------------------
           */

          const totalOrderedQuantity =
  normalizedItems.reduce(
    (sum: number, item: { quantity: number }) =>
      sum + item.quantity,
    0
  );

          const createdOrder =
            await tx.order.create({
              data: {
                orderNumber:
                  generateOrderNumber(),

                receiptId:
                  generateReceiptId(),

                customerName:
                  String(
                    customer.fullName
                  ).trim(),

                customerPhone:
                  String(
                    customer.phone
                  ).trim(),

                customerEmail:
                  customer.email
                    ? String(
                        customer.email
                      ).trim()
                    : null,

                deliveryAddress:
                  fulfillmentType ===
                  "DELIVERY"
                    ? String(
                        deliveryAddress
                      ).trim()
                    : null,

                fulfillmentType,

                shop:
                  shopId
                    ? {
                        connect: {
                          id: shopId,
                        },
                      }
                    : undefined,

                subtotal,

                deliveryFee,

                total,

                paymentMethod,

                paymentNumber,

                paymentStatus,

                status: orderStatus,

                totalOrderedQuantity,

                totalHandedOverQuantity: 0,

                totalPendingQuantity:
                  totalOrderedQuantity,

                totalDamagedQuantity: 0,

                items: {
                  create:
                    normalizedItems.map(
                      (item: any) => {
                        const originalItem =
                          items.find(
                            (sourceItem: any) =>
                              Number(
                                sourceItem.id ??
                                  sourceItem.productId
                              ) ===
                              item.productId
                          );

                        const product =
                          products.find(
                            (p) =>
                              p.id ===
                              item.productId
                          );

                        const unitPrice =
                          Number(
                            originalItem?.price ??
                              originalItem?.unitPrice ??
                              product?.price ??
                              0
                          );

                        const lineTotal =
                          Number(
                            originalItem?.lineTotal ??
                              unitPrice *
                                item.quantity
                          );

                        return {
                          product: {
                            connect: {
                              id: item.productId,
                            },
                          },

                          productName:
                            String(
                              originalItem?.name ||
                                originalItem?.productName ||
                                product?.name ||
                                ""
                            ),

                          sku:
                            originalItem?.sku
                              ? String(
                                  originalItem.sku
                                )
                              : product?.sku ??
                                null,

                          image:
                            originalItem?.image
                              ? String(
                                  originalItem.image
                                )
                              : product?.image ??
                                null,

                          size:
                            item.size,

                          color:
                            item.color,

                          quantity:
                            item.quantity,

                          handedOverQuantity: 0,

                          pendingQuantity:
                            item.quantity,

                          damagedQuantity: 0,

                          handoverStatus:
                            "PENDING",

                          unitPrice,

                          lineTotal,
                        };
                      }
                    ),
                },
              },

              include: {
                shop: true,
                items: true,
              },
            });

          /*
           * --------------------------------------
           * 4. RESERVE STOCK
           *
           * ONLY after successful payment.
           *
           * We use a conditional UPDATE so that
           * two customers cannot reserve the
           * same remaining stock simultaneously.
           * --------------------------------------
           */

          if (paymentStatus === "PAID") {
            for (const product of products) {
              const requestedQuantity =
                requestedQuantities.get(
                  product.id
                ) || 0;

              /*
               * Atomic stock reservation.
               *
               * The WHERE condition checks:
               *
               * stockQuantity - reservedQuantity
               * >= requestedQuantity
               *
               * If another order already reserved
               * the stock, this update affects 0 rows.
               */

              const result =
                await tx.$queryRaw<
                  Array<{
                    id: number;
                    stockQuantity: number;
                    reservedQuantity: number;
                  }>
                >`
                  UPDATE "Product"
                  SET
                    "reservedQuantity" =
                      "reservedQuantity" + ${requestedQuantity},
                    "updatedAt" = NOW()
                  WHERE
                    "id" = ${product.id}
                    AND "isActive" = true
                    AND (
                      "stockQuantity" -
                      "reservedQuantity"
                    ) >= ${requestedQuantity}
                  RETURNING
                    "id",
                    "stockQuantity",
                    "reservedQuantity";
                `;

              /*
               * Reservation failed.
               */
              if (result.length === 0) {
                throw new Error(
                  `STOCK_RESERVATION_FAILED:${product.name}`
                );
              }

              const updatedProduct =
                result[0];

              /*
               * ----------------------------------
               * Create inventory movement
               * ----------------------------------
               */

              await tx.stockMovement.create({
                data: {
                  productId:
                    product.id,

                  orderId:
                    createdOrder.id,

                  type:
                    "STOCK_RESERVED",

                  quantity:
                    requestedQuantity,

                  stockBefore:
                    product.stockQuantity,

                  stockAfter:
                    product.stockQuantity,

                  reservedBefore:
                    product.reservedQuantity,

                  reservedAfter:
                    updatedProduct.reservedQuantity,

                  reason:
                    `Stock reserved for order ${createdOrder.orderNumber}`,
                },
              });
            }
          }

          /*
           * --------------------------------------
           * 5. Return completed order
           * --------------------------------------
           */

          return createdOrder;
        }
      );

    /*
     * ==========================================
     * SUCCESS RESPONSE
     * ==========================================
     */

    return NextResponse.json(
      {
        success: true,

        message:
          simulatePayment
            ? "Order created and stock reserved successfully."
            : "Order created successfully. Stock will be reserved after payment.",

        order,

        inventory: {
          stockReserved:
            simulatePayment,

          reservationStatus:
            simulatePayment
              ? "RESERVED"
              : "PENDING_PAYMENT",
        },
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error(
      "CREATE ORDER ERROR:",
      error
    );

    /*
     * ==========================================
     * FRIENDLY STOCK ERRORS
     * ==========================================
     */

    if (
      error instanceof Error
    ) {
      const message =
        error.message;

      /*
       * Product does not exist.
       */
      if (
        message ===
        "PRODUCT_NOT_FOUND"
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "One or more selected products were not found.",
          },
          {
            status: 400,
          }
        );
      }

      /*
       * Product inactive.
       */
      if (
        message.startsWith(
          "PRODUCT_INACTIVE:"
        )
      ) {
        const productName =
          message.split(
            "PRODUCT_INACTIVE:"
          )[1];

        return NextResponse.json(
          {
            success: false,
            message:
              `The product "${productName}" is currently unavailable.`,
          },
          {
            status: 409,
          }
        );
      }

      /*
       * Minimum order quantity.
       */
      if (
        message.startsWith(
          "MINIMUM_ORDER:"
        )
      ) {
        const parts =
          message.split(":");

        const productName =
          parts[1];

        const minimumQuantity =
          parts[2];

        return NextResponse.json(
          {
            success: false,
            message:
              `The minimum order quantity for "${productName}" is ${minimumQuantity}.`,
          },
          {
            status: 400,
          }
        );
      }

      /*
       * Insufficient stock.
       */
      if (
        message.startsWith(
          "INSUFFICIENT_STOCK:"
        )
      ) {
        const parts =
          message.split(":");

        const productName =
          parts[1];

        const available =
          Number(parts[2] || 0);

        const requested =
          Number(parts[3] || 0);

        return NextResponse.json(
          {
            success: false,

            message:
              available > 0
                ? `Not enough stock for "${productName}". Available: ${available}, requested: ${requested}.`
                : `"${productName}" is currently out of stock.`,

            stock: {
              productName,
              available,
              requested,
            },
          },
          {
            status: 409,
          }
        );
      }

      /*
       * Atomic reservation failed.
       *
       * This normally means another customer
       * reserved the stock milliseconds earlier.
       */
      if (
        message.startsWith(
          "STOCK_RESERVATION_FAILED:"
        )
      ) {
        const productName =
          message.split(
            "STOCK_RESERVATION_FAILED:"
          )[1];

        return NextResponse.json(
          {
            success: false,
            message:
              `Sorry, the available stock for "${productName}" changed while processing your order. Please refresh the cart and try again.`,
          },
          {
            status: 409,
          }
        );
      }
    }

    /*
     * ==========================================
     * GENERIC ERROR
     * ==========================================
     */

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to create order.",
      },
      {
        status: 500,
      }
    );
  }
}