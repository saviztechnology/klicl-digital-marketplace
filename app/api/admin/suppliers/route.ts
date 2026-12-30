
import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/prisma";
import { requireAdmin } from "../../../../src/lib/authorization";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireAdmin();

    if (!auth.authorized) {
      return auth.response;
    }

    const suppliers = await prisma.supplierProfile.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            username: true,
            role: true,
          },
        },
        _count: {
          select: {
            supplyRequests: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      total: suppliers.length,
      suppliers: suppliers.map((supplier) => ({
        id: supplier.id,
        userId: supplier.user.id,
        fullName: supplier.fullName,
        businessName: supplier.businessName ?? "",
        phone: supplier.phone,
        whatsapp: supplier.whatsapp ?? "",
        email: supplier.user.email ?? "",
        username: supplier.user.username,
        role: supplier.user.role,
        region: supplier.region,
        district: supplier.district,
        supplyTypes: supplier.supplyTypes,
        otherSupplyType: supplier.otherSupplyType ?? "",
        additionalInfo: supplier.additionalInfo ?? "",
        supplyRequestCount: supplier._count.supplyRequests,
        createdAt: supplier.createdAt,
        updatedAt: supplier.updatedAt,
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/suppliers error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load suppliers.",
      },
      { status: 500 },
    );
  }
}
