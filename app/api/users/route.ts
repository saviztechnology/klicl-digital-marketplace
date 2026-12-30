
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { prisma } from "../../../src/lib/prisma";
import {
  requireAdmin,
  requirePermission,
} from "../../../src/lib/authorization";

import {
  Permission,
  Role,
} from "../../../src/generated/prisma/client";

const SHOP_ASSIGNABLE_ROLES: Role[] = [
  Role.HEAD_OF_SALES,
  Role.SHOP_MANAGER,
  Role.SHOP_STAFF,
];

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  ADMIN: [
    Permission.MANAGE_PRODUCTS,
    Permission.MANAGE_SUPPLIERS,
    Permission.MANAGE_ORDERS,
    Permission.MANAGE_QUOTES,
    Permission.MANAGE_USERS,
    Permission.MANAGE_SHOPS,
    Permission.MANAGE_SHOP_STAFF,
    Permission.VIEW_SHOP_ORDERS,
    Permission.VIEW_SHOP_PAYMENTS,
    Permission.RECEIVE_NOTIFICATIONS,
    Permission.SCAN_QR,
    Permission.VERIFY_PICKUP,
    Permission.CONFIRM_HANDOVER,
  ],

  HEAD_OF_SALES: [
    Permission.MANAGE_PRODUCTS,
    Permission.MANAGE_ORDERS,
    Permission.MANAGE_QUOTES,
    Permission.MANAGE_SHOPS,
    Permission.MANAGE_SHOP_STAFF,
    Permission.RECEIVE_NOTIFICATIONS,
  ],

  SHOP_MANAGER: [
    Permission.VIEW_SHOP_ORDERS,
    Permission.VIEW_SHOP_PAYMENTS,
    Permission.RECEIVE_NOTIFICATIONS,
    Permission.SCAN_QR,
    Permission.VERIFY_PICKUP,
    Permission.CONFIRM_HANDOVER,
  ],

  SHOP_STAFF: [
    Permission.VIEW_SHOP_ORDERS,
    Permission.VIEW_SHOP_PAYMENTS,
    Permission.RECEIVE_NOTIFICATIONS,
    Permission.SCAN_QR,
    Permission.VERIFY_PICKUP,
    Permission.CONFIRM_HANDOVER,
  ],

  PROCUREMENT: [
    Permission.MANAGE_SUPPLIERS,
    Permission.RECEIVE_NOTIFICATIONS,
  ],

  ORGANIZATION: [
    Permission.RECEIVE_NOTIFICATIONS,
  ],

  SUPPLIER: [
    Permission.RECEIVE_NOTIFICATIONS,
  ],
};

/*
 * GET /api/users
 * ADMIN and authorized HEAD_OF_SALES.
 * Supplier accounts are excluded.
 */
export async function GET() {
  try {
    const auth = await requirePermission(
      Permission.MANAGE_SHOP_STAFF
    );

    if (!auth.authorized) {
      return auth.response;
    }

    const isAdmin = auth.user.role === Role.ADMIN;

    const users = await prisma.user.findMany({
      where: isAdmin
        ? {
            role: {
              not: Role.SUPPLIER,
            },
          }
        : {
            role: {
              in: SHOP_ASSIGNABLE_ROLES,
            },
          },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        shopAssignments: {
          include: {
            shop: true,
          },
        },
      },
    });

    const safeUsers = users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      permissions: user.permissions,

      // Shop assignments used by Shop Staff Management
      shopAssignments: user.shopAssignments.map((assignment) => ({
        shopId: assignment.shopId,
        shop: {
          id: assignment.shop.id,
          code: assignment.shop.code,
          name: assignment.shop.name,
          city: assignment.shop.city,
          region: assignment.shop.region,
          isActive: assignment.shop.isActive,
        },
      })),

      // Keep existing shops field for compatibility
      shops: user.shopAssignments.map((assignment) => ({
        id: assignment.shop.id,
        code: assignment.shop.code,
        name: assignment.shop.name,
        city: assignment.shop.city,
        region: assignment.shop.region,
      })),
    }));

    return NextResponse.json({
      success: true,
      users: safeUsers,
    });
  } catch (error) {
    console.error("GET /api/users error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load users.",
      },
      { status: 500 }
    );
  }
}

/*
 * POST /api/users
 * ADMIN ONLY.
 * HEAD_OF_SALES cannot create user accounts.
 */
export async function POST(request: Request) {
  try {
    const auth = await requireAdmin();

    if (!auth.authorized) {
      return auth.response;
    }

    const body = await request.json();

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();

    const username =
      body.username && String(body.username).trim()
        ? String(body.username).trim()
        : null;

    const password = String(body.password || "");
    const roleValue = String(body.role || "").trim();
    const shopIdValue = body.shopId;

    if (!name || !email || !password || !roleValue) {
      return NextResponse.json(
        {
          success: false,
          message: "Name, email, password and role are required.",
        },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must be at least 8 characters.",
        },
        { status: 400 }
      );
    }

    if (!Object.values(Role).includes(roleValue as Role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid user role.",
        },
        { status: 400 }
      );
    }

    const role = roleValue as Role;

    if (role === Role.SUPPLIER) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Supplier accounts must be created through supplier registration.",
        },
        { status: 400 }
      );
    }

    const existingEmail = await prisma.user.findUnique({
      where: { email },
    });

    if (existingEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "A user with this email already exists.",
        },
        { status: 409 }
      );
    }

    if (username) {
      const existingUsername = await prisma.user.findUnique({
        where: { username },
      });

      if (existingUsername) {
        return NextResponse.json(
          {
            success: false,
            message: "A user with this username already exists.",
          },
          { status: 409 }
        );
      }
    }

    let selectedShopId: number | null = null;

    if (
      shopIdValue !== undefined &&
      shopIdValue !== null &&
      shopIdValue !== ""
    ) {
      selectedShopId = Number(shopIdValue);

      if (
        !Number.isInteger(selectedShopId) ||
        selectedShopId <= 0
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid shop ID.",
          },
          { status: 400 }
        );
      }

      const shop = await prisma.shop.findUnique({
        where: { id: selectedShopId },
      });

      if (!shop) {
        return NextResponse.json(
          {
            success: false,
            message: "Selected shop does not exist.",
          },
          { status: 404 }
        );
      }

      if (!shop.isActive) {
        return NextResponse.json(
          {
            success: false,
            message: "Cannot assign user to an inactive shop.",
          },
          { status: 400 }
        );
      }
    }

    if (
      (role === Role.SHOP_STAFF ||
        role === Role.SHOP_MANAGER) &&
      !selectedShopId
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A shop must be assigned to SHOP_STAFF and SHOP_MANAGER.",
        },
        { status: 400 }
      );
    }

    const permissions = ROLE_PERMISSIONS[role];
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        username,
        password: hashedPassword,
        role,
        permissions,
        ...(selectedShopId
          ? {
              shopAssignments: {
                create: {
                  shopId: selectedShopId,
                },
              },
            }
          : {}),
      },
      include: {
        shopAssignments: {
          include: {
            shop: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "User created successfully.",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          username: user.username,
          role: user.role,
          permissions: user.permissions,
          shops: user.shopAssignments.map((assignment) => ({
            id: assignment.shop.id,
            code: assignment.shop.code,
            name: assignment.shop.name,
            city: assignment.shop.city,
            region: assignment.shop.region,
          })),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/users error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create user.",
      },
      { status: 500 }
    );
  }
}

/*
 * PATCH /api/users
 * ADMIN and authorized HEAD_OF_SALES.
 * Assign an eligible user to a shop.
 */
export async function PATCH(request: Request) {
  try {
    const auth = await requirePermission(
      Permission.MANAGE_SHOP_STAFF
    );

    if (!auth.authorized) {
      return auth.response;
    }

    const body = await request.json();

    const userId = Number(body.userId);
    const shopId = Number(body.shopId);

    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      !Number.isInteger(shopId) ||
      shopId <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "userId and shopId must be valid positive integers.",
        },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found.",
        },
        { status: 404 }
      );
    }

    if (!SHOP_ASSIGNABLE_ROLES.includes(user.role)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Only HEAD_OF_SALES, SHOP_MANAGER, and SHOP_STAFF can be assigned to shops.",
        },
        { status: 400 }
      );
    }

    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
    });

    if (!shop) {
      return NextResponse.json(
        {
          success: false,
          message: "Shop not found.",
        },
        { status: 404 }
      );
    }

    if (!shop.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "Cannot assign user to an inactive shop.",
        },
        { status: 400 }
      );
    }

    const existingAssignment = await prisma.userShop.findUnique({
      where: {
        userId_shopId: {
          userId,
          shopId,
        },
      },
    });

    if (existingAssignment) {
      return NextResponse.json(
        {
          success: false,
          message: "User is already assigned to this shop.",
        },
        { status: 409 }
      );
    }

    const assignment = await prisma.userShop.create({
      data: {
        userId,
        shopId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            username: true,
            role: true,
          },
        },
        shop: {
          select: {
            id: true,
            code: true,
            name: true,
            email: true,
            city: true,
            region: true,
            isActive: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "User assigned to shop successfully.",
        assignment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("PATCH /api/users error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to assign user to shop.",
      },
      { status: 500 }
    );
  }
}

/*
 * DELETE /api/users
 * ADMIN and authorized HEAD_OF_SALES.
 * Removes only the shop assignment, never the user account.
 */
export async function DELETE(request: Request) {
  try {
    const auth = await requirePermission(
      Permission.MANAGE_SHOP_STAFF
    );

    if (!auth.authorized) {
      return auth.response;
    }

    const body = await request.json();

    const userId = Number(body.userId);
    const shopId = Number(body.shopId);

    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      !Number.isInteger(shopId) ||
      shopId <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "userId and shopId must be valid positive integers.",
        },
        { status: 400 }
      );
    }

    const assignment = await prisma.userShop.findUnique({
      where: {
        userId_shopId: {
          userId,
          shopId,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            username: true,
            role: true,
          },
        },
        shop: {
          select: {
            id: true,
            code: true,
            name: true,
            city: true,
            region: true,
          },
        },
      },
    });

    if (!assignment) {
      return NextResponse.json(
        {
          success: false,
          message: "User is not assigned to this shop.",
        },
        { status: 404 }
      );
    }

    if (!SHOP_ASSIGNABLE_ROLES.includes(assignment.user.role)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Only eligible staff can be unassigned from shops.",
        },
        { status: 400 }
      );
    }

    if (
      assignment.user.role === Role.SHOP_MANAGER ||
      assignment.user.role === Role.SHOP_STAFF
    ) {
      const assignmentCount = await prisma.userShop.count({
        where: { userId },
      });

      if (assignmentCount <= 1) {
        return NextResponse.json(
          {
            success: false,
            message:
              "SHOP_MANAGER and SHOP_STAFF must have at least one assigned shop.",
          },
          { status: 400 }
        );
      }
    }

    await prisma.userShop.delete({
      where: {
        userId_shopId: {
          userId,
          shopId,
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "User unassigned from shop successfully.",
      removedAssignment: {
        userId,
        shopId,
      },
    });
  } catch (error) {
    console.error("DELETE /api/users error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to unassign user from shop.",
      },
      { status: 500 }
    );
  }
}
