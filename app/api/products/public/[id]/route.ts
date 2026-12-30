
import { NextResponse } from "next/server";
import { prisma } from "../../../../../src/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params;

    let product;

    const numericId = Number(idParam);

    const selectFields = {
      id: true,
      name: true,
      sku: true,
      category: true,
      brand: true,
      shortDescription: true,
      description: true,
      materials: true,
      suitableFor: true,
      targetCustomer: true,
      sellingPoints: true,
      features: true,
      sizes: true,
      colors: true,
      customizationAvailable: true,
      warranty: true,
      price: true,
      stockQuantity: true,
      reservedQuantity: true,
      minimumOrderQuantity: true,
      leadTime: true,
      image: true,
      videoUrl: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    };

    if (Number.isInteger(numericId) && numericId > 0) {
      product = await prisma.product.findFirst({
        where: {
          id: numericId,
          isActive: true,
        },
        select: selectFields,
      });
    } else {
      const legacySku = `KLICL-${idParam.toUpperCase()}`;

      product = await prisma.product.findFirst({
        where: {
          sku: legacySku,
          isActive: true,
        },
        select: selectFields,
      });
    }

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found.",
        },
        { status: 404 }
      );
    }

    const availableStock = Math.max(
      0,
      product.stockQuantity - product.reservedQuantity
    );

    return NextResponse.json({
      success: true,
      product: {
        ...product,
        availableStock,
        inStock:
          availableStock >= product.minimumOrderQuantity,
      },
    });
  } catch (error) {
    console.error(
      "GET /api/products/public/[id] error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load product.",
      },
      { status: 500 }
    );
  }
}
