
import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/prisma";

export async function GET() {
  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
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
        minimumOrderQuantity: true,
        leadTime: true,

        image: true,
        videoUrl: true,

        isActive: true,
        isTrending: true,

        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        products,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error(
      "GET /api/products/public error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load public products.",
      },
      { status: 500 }
    );
  }
}
