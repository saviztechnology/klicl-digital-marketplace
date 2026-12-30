
import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/prisma";
import { requireRole } from "../../../../src/lib/authorization";
import { Role } from "../../../../src/generated/prisma/client";

export async function GET() {
  try {
    const auth = await requireRole([
      Role.ADMIN,
      Role.PROCUREMENT,
    ]);

    if (!auth.authorized) {
      return auth.response;
    }

    const requests = await prisma.supplyRequest.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        supplier: {
          select: {
            id: true,
            fullName: true,
            businessName: true,
            phone: true,
            whatsapp: true,
            region: true,
            district: true,
            supplyTypes: true,
          },
        },
      },
    });

    const safeRequests = requests.map((request) => ({
      id: request.id,
      material: request.material,
      quantity: request.quantity.toString(),
      unit: request.unit,
      supplyDate: request.supplyDate,
      supplyLocation: request.supplyLocation,
      deliveryArrangement: request.deliveryArrangement,
      collectionRegion: request.collectionRegion,
      collectionDistrict: request.collectionDistrict,
      collectionWard: request.collectionWard,
      collectionStreet: request.collectionStreet,
      collectionDirections: request.collectionDirections,
      offeredPrice: request.offeredPrice?.toString() ?? null,
      additionalNotes: request.additionalNotes,
      status: request.status,
      procurementNotes: request.procurementNotes,
      createdAt: request.createdAt,
      updatedAt: request.updatedAt,
      supplier: request.supplier,
    }));

    return NextResponse.json({
      success: true,
      requests: safeRequests,
    });
  } catch (error) {
    console.error(
      "GET /api/procurement/supply-requests error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load supplier requests.",
      },
      { status: 500 }
    );
  }
}
