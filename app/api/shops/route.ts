
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../src/lib/prisma";
import { Permission } from "../../../src/generated/prisma/client";
import { requirePermission } from "../../../src/lib/authorization";

// PUBLIC: Load active shops for the storefront
export async function GET() {
  try {
    const shops = await prisma.shop.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        id: "asc",
      },
      select: {
        id: true,
        code: true,
        name: true,
        phone: true,
        email: true,
        address: true,
        city: true,
        region: true,
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      shops,
    });
  } catch (error) {
    console.error("GET /api/shops error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load shops",
      },
      { status: 500 }
    );
  }
}

// PROTECTED: Create a shop
export async function POST(request: NextRequest) {
  try {
    const auth = await requirePermission(Permission.MANAGE_SHOPS);

    if (!auth.authorized) {
      return auth.response;
    }

    const body = await request.json();

    const code =
      typeof body.code === "string" ? body.code.trim() : "";

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    if (!code || !name) {
      return NextResponse.json(
        {
          success: false,
          message: "Shop code and shop name are required.",
        },
        { status: 400 }
      );
    }

    const existingShop = await prisma.shop.findUnique({
      where: { code },
      select: { id: true },
    });

    if (existingShop) {
      return NextResponse.json(
        {
          success: false,
          message: "A shop with this code already exists.",
        },
        { status: 409 }
      );
    }

    const shop = await prisma.shop.create({
      data: {
        code,
        name,
        phone:
          typeof body.phone === "string" && body.phone.trim()
            ? body.phone.trim()
            : null,
        email:
          typeof body.email === "string" && body.email.trim()
            ? body.email.trim()
            : null,
        address:
          typeof body.address === "string" && body.address.trim()
            ? body.address.trim()
            : null,
        city:
          typeof body.city === "string" && body.city.trim()
            ? body.city.trim()
            : null,
        region:
          typeof body.region === "string" && body.region.trim()
            ? body.region.trim()
            : null,
        isActive: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Shop created successfully.",
        shop,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/shops error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create shop.",
      },
      { status: 500 }
    );
  }
}
