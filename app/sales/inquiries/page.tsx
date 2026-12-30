import { redirect } from "next/navigation";
import { getCurrentUser } from "../../../src/lib/auth";
import InquiryManagement from "./InquiryManagement";

export const dynamic = "force-dynamic";

export default async function SalesInquiriesPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const allowedRoles = ["ADMIN", "SUPER_ADMIN", "HEAD_OF_SALES"];

  if (!allowedRoles.includes(String(user.role).toUpperCase())) {
    redirect("/");
  }

  return <InquiryManagement />;
}