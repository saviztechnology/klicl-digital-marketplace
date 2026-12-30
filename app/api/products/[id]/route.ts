
import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/prisma";
import { requirePermission } from "../../../../src/lib/authorization";
import {
  Permission,
  ProductCategory,
} from "../../../../src/generated/prisma/client";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/*
 * GET /api/products/[id]
 *
 * ADMIN and users with MANAGE_PRODUCTS can view a product.
 */
export async function GET(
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

    const product = await prisma.product.findUnique({
      where: {
        id: productId,
      },
    });

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          message: "Product not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("GET /api/products/[id] error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load product.",
      },
      { status: 500 }
    );
  }
}

/*
 * PUT /api/products/[id]
 *
 * ADMIN and users with MANAGE_PRODUCTS can update a product.
 */
export async function PUT(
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

    const body = await request.json();

    /*
     * Basic information
     */
    const name = String(body.name || "").trim();

    const sku = String(body.sku || "")
      .trim()
      .toUpperCase();

    const brand =
      body.brand && String(body.brand).trim()
        ? String(body.brand).trim()
        : null;

    const categoryValue = String(
      body.category || ""
    ).trim();

    /*
     * Marketing content
     */
    const shortDescription =
      body.shortDescription &&
      String(body.shortDescription).trim()
        ? String(body.shortDescription).trim()
        : null;

    const description =
      body.description &&
      String(body.description).trim()
        ? String(body.description).trim()
        : null;

    const materials =
      body.materials &&
      String(body.materials).trim()
        ? String(body.materials).trim()
        : null;

    const suitableFor =
      body.suitableFor &&
      String(body.suitableFor).trim()
        ? String(body.suitableFor).trim()
        : null;

    const targetCustomer =
      body.targetCustomer &&
      String(body.targetCustomer).trim()
        ? String(body.targetCustomer).trim()
        : null;

    const sellingPoints =
      body.sellingPoints &&
      String(body.sellingPoints).trim()
        ? String(body.sellingPoints).trim()
        : null;

    /*
     * Product details
     */
    const features =
      body.features &&
      String(body.features).trim()
        ? String(body.features).trim()
        : null;

    const sizes =
      body.sizes &&
      String(body.sizes).trim()
        ? String(body.sizes).trim()
        : null;

    const colors =
      body.colors &&
      String(body.colors).trim()
        ? String(body.colors).trim()
        : null;

    const customizationAvailable =
      body.customizationAvailable === true;

    const warranty =
      body.warranty &&
      String(body.warranty).trim()
        ? String(body.warranty).trim()
        : null;

    /*
     * Commercial information
     */
    const price = Number(body.price);

    const stockQuantity =
      body.stockQuantity === undefined ||
      body.stockQuantity === ""
        ? 0
        : Number(body.stockQuantity);

    const minimumOrderQuantity =
      body.minimumOrderQuantity === undefined ||
      body.minimumOrderQuantity === ""
        ? 1
        : Number(body.minimumOrderQuantity);

    const leadTime =
      body.leadTime &&
      String(body.leadTime).trim()
        ? String(body.leadTime).trim()
        : null;

    /*
     * Media
     */
    const image =
      body.image &&
      String(body.image).trim()
        ? String(body.image).trim()
        : null;

    const videoUrl =
      body.videoUrl &&
      String(body.videoUrl).trim()
        ? String(body.videoUrl).trim()
        : null;

    /*
     * Status
     */
    const isActive =
      body.isActive === undefined
        ? existingProduct.isActive
        : Boolean(body.isActive);

    /*
     * Validate required fields.
     */
    if (!name || !sku || !categoryValue) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Product name, SKU and category are required.",
        },
        { status: 400 }
      );
    }

    /*
     * Validate category.
     */
    if (
      !Object.values(ProductCategory).includes(
        categoryValue as ProductCategory
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid product category.",
        },
        { status: 400 }
      );
    }

    const category =
      categoryValue as ProductCategory;

    /*
     * Validate price.
     */
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Price must be a valid number greater than or equal to 0.",
        },
        { status: 400 }
      );
    }

    /*
     * Validate stock.
     */
    if (
      !Number.isInteger(stockQuantity) ||
      stockQuantity < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Stock quantity must be a whole number greater than or equal to 0.",
        },
        { status: 400 }
      );
    }

    /*
     * Validate minimum order quantity.
     */
    if (
      !Number.isInteger(minimumOrderQuantity) ||
      minimumOrderQuantity < 1
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Minimum order quantity must be a whole number greater than 0.",
        },
        { status: 400 }
      );
    }

    /*
     * Check duplicate SKU.
     * Ignore the current product itself.
     */
    const skuOwner =
      await prisma.product.findUnique({
        where: {
          sku,
        },
      });

    if (
      skuOwner &&
      skuOwner.id !== productId
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Another product with this SKU already exists.",
        },
        { status: 409 }
      );
    }

    /*
     * Update product.
     */
    const product =
      await prisma.product.update({
        where: {
          id: productId,
        },
        data: {
          name,
          sku,
          category,
          brand,

          shortDescription,
          description,
          materials,
          suitableFor,
          targetCustomer,
          sellingPoints,

          features,
          sizes,
          colors,
          customizationAvailable,
          warranty,

          price,
          stockQuantity,
          minimumOrderQuantity,
          leadTime,

          image,
          videoUrl,

          isActive,
        },
      });

    return NextResponse.json({
      success: true,
      message: "Product updated successfully.",
      product,
    });
  } catch (error) {
    console.error("PUT /api/products/[id] error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update product.",
      },
      { status: 500 }
    );
  }
}

/*
 * DELETE /api/products/[id]
 *
 * ADMIN and users with MANAGE_PRODUCTS can deactivate a product.
 * Product is NOT permanently deleted.
 */
export async function DELETE(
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

    const product =
      await prisma.product.update({
        where: {
          id: productId,
        },
        data: {
          isActive: false,
        },
      });

    return NextResponse.json({
      success: true,
      message: "Product deactivated successfully.",
      product,
    });
  } catch (error) {
    console.error(
      "DELETE /api/products/[id] error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to deactivate product.",
      },
      { status: 500 }
    );
  }
}
