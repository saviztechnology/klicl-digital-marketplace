
import { NextResponse } from "next/server";
import { prisma } from "../../../../../src/lib/prisma";
import { getCurrentUser } from "../../../../../src/lib/auth";

export const dynamic = "force-dynamic";

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Tafadhali login kwanza." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const notificationId = Number(id);

    if (!Number.isSafeInteger(notificationId) || notificationId < 1) {
      return NextResponse.json(
        { error: "Notification ID si sahihi." },
        { status: 400 }
      );
    }

    const result = await prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId: user.id,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    if (result.count === 0) {
      const notification = await prisma.notification.findFirst({
        where: {
          id: notificationId,
          userId: user.id,
        },
        select: {
          id: true,
          isRead: true,
        },
      });

      if (!notification) {
        return NextResponse.json(
          { error: "Notification haijapatikana." },
          { status: 404 }
        );
      }
    }

    return NextResponse.json({
      message: "Notification imesomwa.",
    });
  } catch (error) {
    console.error("PATCH /api/notifications/[id]/read:", error);

    return NextResponse.json(
      { error: "Imeshindwa kuashiria notification kuwa imesomwa." },
      { status: 500 }
    );
  }
}
