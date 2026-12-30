
import { NextResponse } from "next/server";
import { prisma } from "../../../../../src/lib/prisma";
import { requirePermission } from "../../../../../src/lib/authorization";
import { Permission } from "../../../../../src/generated/prisma/client";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(
  request: Request,
  context: RouteContext
) {
  try {
    const auth = await requirePermission(
      Permission.MANAGE_PRODUCTS
    );

    if (!auth.authorized) {
      return auth.response;
    }

    const { id } = await context.params;
    const productId = Number(id);

    if (!Number.isInteger(productId) || productId < 1) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product ID.",
        },
        { status: 400 }
      );
    }

    const body = await request.json();

    if (typeof body.isTrending !== "boolean") {
      return NextResponse.json(
        {
          success: false,
          message: "isTrending must be true or false.",
        },
        { status: 400 }
      );
    }

    const existingProduct =
      await prisma.product.findUnique({
        where: {
          id: productId,
        },
      });

    if (!existingProduct) {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found.",
        },
        { status: 404 }
      );
    }

    const product = await prisma.product.update({
      where: {
        id: productId,
      },
      data: {
        isTrending: body.isTrending,
      },
      select: {
        id: true,
        name: true,
        isActive: true,
        isTrending: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: body.isTrending
        ? "Product added to Product Marquee."
        : "Product removed from Product Marquee.",
      product,
    });
  } catch (error) {
    console.error(
      "PATCH /api/products/[id]/trending error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update Product Marquee selection.",
      },
      { status: 500 }
    );
  }
}
