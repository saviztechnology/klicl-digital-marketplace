
import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/prisma";
import { getCurrentUser } from "../../../../src/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in first." },
        { status: 401 }
      );
    }

    if (user.role !== "SUPPLIER" || !user.supplierProfile) {
      return NextResponse.json(
        { success: false, message: "Supplier access required." },
        { status: 403 }
      );
    }

    const requests = await prisma.supplyRequest.findMany({
      where: { supplierId: user.supplierProfile.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, requests });
  } catch (error) {
    console.error("Fetch supply requests error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to load supply requests." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please log in first." },
        { status: 401 }
      );
    }

    if (user.role !== "SUPPLIER" || !user.supplierProfile) {
      return NextResponse.json(
        { success: false, message: "Supplier access required." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const material =
      typeof body.material === "string" ? body.material.trim() : "";

    const unit =
      typeof body.unit === "string" ? body.unit.trim() : "";

    const supplyLocation =
      typeof body.supplyLocation === "string"
        ? body.supplyLocation.trim()
        : "";

    const additionalNotes =
      typeof body.additionalNotes === "string"
        ? body.additionalNotes.trim()
        : "";

    const deliveryArrangement =
      typeof body.deliveryArrangement === "string"
        ? body.deliveryArrangement.trim()
        : "SUPPLIER_DELIVERS";

    const collectionRegion =
      typeof body.collectionRegion === "string"
        ? body.collectionRegion.trim()
        : "";

    const collectionDistrict =
      typeof body.collectionDistrict === "string"
        ? body.collectionDistrict.trim()
        : "";

    const collectionWard =
      typeof body.collectionWard === "string"
        ? body.collectionWard.trim()
        : "";

    const collectionStreet =
      typeof body.collectionStreet === "string"
        ? body.collectionStreet.trim()
        : "";

    const collectionDirections =
      typeof body.collectionDirections === "string"
        ? body.collectionDirections.trim()
        : "";

    const quantity = Number(body.quantity);

    const offeredPrice =
      body.offeredPrice === "" ||
      body.offeredPrice === null ||
      body.offeredPrice === undefined
        ? null
        : Number(body.offeredPrice);

    if (
      !material ||
      !unit ||
      !supplyLocation ||
      !body.supplyDate ||
      !Number.isFinite(quantity) ||
      quantity <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Please provide valid material, quantity, unit, date and location.",
        },
        { status: 400 }
      );
    }

    if (
      deliveryArrangement !== "SUPPLIER_DELIVERS" &&
      deliveryArrangement !== "KLICL_COLLECTS"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select a valid delivery arrangement.",
        },
        { status: 400 }
      );
    }

    if (
      deliveryArrangement === "KLICL_COLLECTS" &&
      (!collectionRegion ||
        !collectionDistrict ||
        !collectionWard ||
        !collectionStreet)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Region, district, ward and street/address are required when KLICL collects the material.",
        },
        { status: 400 }
      );
    }

    if (
      typeof body.supplyDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(body.supplyDate)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid supply date." },
        { status: 400 }
      );
    }

    const supplyDate = new Date(`${body.supplyDate}T00:00:00.000Z`);

    if (
      Number.isNaN(supplyDate.getTime()) ||
      supplyDate.toISOString().slice(0, 10) !== body.supplyDate
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid supply date." },
        { status: 400 }
      );
    }

    if (
      offeredPrice !== null &&
      (!Number.isFinite(offeredPrice) || offeredPrice < 0)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Offered price must be zero or greater.",
        },
        { status: 400 }
      );
    }

    const createdRequest = await prisma.supplyRequest.create({
      data: {
        supplierId: user.supplierProfile.id,
        material,
        quantity,
        unit,
        supplyDate,
        supplyLocation,
        deliveryArrangement,
        collectionRegion:
          deliveryArrangement === "KLICL_COLLECTS"
            ? collectionRegion
            : null,
        collectionDistrict:
          deliveryArrangement === "KLICL_COLLECTS"
            ? collectionDistrict
            : null,
        collectionWard:
          deliveryArrangement === "KLICL_COLLECTS"
            ? collectionWard
            : null,
        collectionStreet:
          deliveryArrangement === "KLICL_COLLECTS"
            ? collectionStreet
            : null,
        collectionDirections:
          deliveryArrangement === "KLICL_COLLECTS"
            ? collectionDirections || null
            : null,
        offeredPrice,
        additionalNotes: additionalNotes || null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Supply request submitted successfully.",
        request: createdRequest,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create supply request error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to submit supply request." },
      { status: 500 }
    );
  }
}
