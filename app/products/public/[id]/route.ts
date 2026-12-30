import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params;

    console.log("PRODUCT ID FROM URL:", idParam);

const id = Number(idParam);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product ID.",
        },
        {
          status: 400,
        }
      );
    }

    const product = await prisma.product.findFirst({
      where: {
        id,
        isActive: true,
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
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found.",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({
      success: true,
      product,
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
      {
        status: 500,
      }
    );
  }
}