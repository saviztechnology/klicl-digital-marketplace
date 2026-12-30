
import { redirect } from "next/navigation";
import { getCurrentUser } from "../../../src/lib/auth";
import ProcurementDashboardClient from "./ProcurementDashboardClient";

export default async function ProcurementDashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/procurement/login");
  }

  if (user.role !== "PROCUREMENT" && user.role !== "ADMIN") {
    redirect("/procurement/login");
  }

  return <ProcurementDashboardClient />;
}
