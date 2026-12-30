
import LogoutButton from "./LogoutButton";
import { redirect } from "next/navigation";
import { getCurrentUser } from "../../src/lib/auth";
import NotificationBell from "../components/NotificationBell";
import Link from "next/link";

export default async function AdminPage() {
  const user = await getCurrentUser();

  // Redirect users without a valid session to the main login page.
  if (!user) {
    redirect("/login");
  }

  // Only ADMIN can access this dashboard.
  if (user.role !== "ADMIN") {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      <header className="bg-[#241812] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-2xl font-bold">
              KLICL Admin Panel
            </h1>

            <p className="mt-1 text-sm text-white/60">
              Digital Marketplace Management System
            </p>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            <LogoutButton />
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">
            Welcome, {user.name || "Administrator"}
          </h2>

          <p className="mt-2 text-[#241812]/60">
            You are logged in as {user.role}.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <DashboardCard
            title="Shops"
            description="Manage KLICL shops and pickup locations."
            href="/admin/shops"
          />

          <DashboardCard
            title="Users"
            description="Manage staff, organizations and system users."
            href="/admin/users"
          />

          <DashboardCard
            title="Suppliers"
            description="View registered suppliers, their contact details and supply requests."
            href="/admin/suppliers"
          />

          <DashboardCard
            title="Products"
            description="Manage products, categories and stock."
            href="/admin/products"
          />

          <DashboardCard
            title="Orders"
            description="View and manage customer orders."
            href="/admin/orders"
          />

          <DashboardCard
            title="Payments"
            description="Monitor payments and order transactions."
            href="/admin/payments"
          />

          <DashboardCard
            title="Quotes"
            description="Manage customer quotation requests."
            href="/admin/quotes"
          />

          <DashboardCard
            title="Pickup & QR"
            description="Verify paid orders and customer pickup."
          />

          <DashboardCard
            title="Notifications"
            description="Monitor system notifications."
          />
        </div>

        <div className="mt-10 rounded-2xl border border-[#8a5a35]/20 bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold">
            Administrator Account
          </h3>

          <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <span className="font-semibold">Name:</span>{" "}
              {user.name || "-"}
            </div>

            <div>
              <span className="font-semibold">Email:</span>{" "}
              {user.email}
            </div>

            <div>
              <span className="font-semibold">Role:</span>{" "}
              {user.role}
            </div>

            <div>
              <span className="font-semibold">User ID:</span>{" "}
              {user.id}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function DashboardCard({
  title,
  description,
  href,
}: {
  title: string;
  description: string;
  href?: string;
}) {
  if (href) {
    return (
      <Link
        href={href}
        className="block rounded-2xl border border-[#8a5a35]/15 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
      >
        <h3 className="text-xl font-bold text-[#241812]">
          {title}
        </h3>

        <p className="mt-2 text-sm leading-6 text-[#241812]/60">
          {description}
        </p>

        <div className="mt-5 text-sm font-semibold text-[#8a5a35]">
          Manage →
        </div>
      </Link>
    );
  }

  return (
    <div className="rounded-2xl border border-[#8a5a35]/15 bg-white p-6 shadow-sm">
      <h3 className="text-xl font-bold text-[#241812]">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-[#241812]/60">
        {description}
      </p>

      <div className="mt-5 text-sm font-semibold text-[#8a5a35]">
        Coming soon →
      </div>
    </div>
  );
}
