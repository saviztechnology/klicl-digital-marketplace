
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "../../../src/lib/auth";
import { prisma } from "../../../src/lib/prisma";
import { Permission } from "../../../src/generated/prisma/client";

export const dynamic = "force-dynamic";

const modules = [
  {
    title: "Products",
    description: "Manage products, categories and stock.",
    href: "/admin/products",
    permission: Permission.MANAGE_PRODUCTS,
  },
  {
    title: "Orders",
    description: "View and manage customer orders.",
    href: "/admin/orders",
    permission: Permission.MANAGE_ORDERS,
  },
  {
    title: "Quotes",
    description: "Manage customer quotation requests.",
    href: "/admin/quotes",
    permission: Permission.MANAGE_QUOTES,
  },
  {
    title: "Shops",
    description: "Manage KLICL shops and pickup locations.",
    href: "/admin/shops",
    permission: Permission.MANAGE_SHOPS,
  },
  {
    title: "Shop Staff",
    description: "Assign and manage staff across KLICL shops.",
    href: "/admin/shop-staff",
    permission: Permission.MANAGE_SHOP_STAFF,
  },
];

export default async function HeadOfSalesDashboard() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (
    user.role !== "HEAD_OF_SALES" &&
    user.role !== "ADMIN"
  ) {
    redirect("/");
  }

  const accessibleModules = modules.filter(
    (item) =>
      user.role === "ADMIN" ||
      user.permissions.includes(item.permission)
  );

  // Count inquiries waiting for a response.
  const openInquiryCount = await prisma.inquiry.count({
    where: {
      status: "OPEN",
    },
  });

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      <header className="bg-[#241812] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
          <div>
            <h1 className="text-2xl font-bold">
              KLICL Sales Management
            </h1>

            <p className="mt-1 text-sm text-white/60">
              Head of Sales Dashboard
            </p>
          </div>

          <Link
            href="/"
            className="text-sm text-white/80 hover:text-white"
          >
            Back to Home
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#8a5a35]">
            Sales Management
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            Welcome,{" "}
            {user.role === "HEAD_OF_SALES"
              ? "Head of Sales"
              : user.name || "Administrator"}
          </h2>

          <p className="mt-2 text-[#241812]/60">
            Manage products, orders, quotations, customer inquiries and KLICL shops.
          </p>
        </div>

        {/* INQUIRY SUMMARY */}
        <Link
          href="/sales/inquiries"
          className="mb-8 flex flex-wrap items-center justify-between gap-4 border border-[#8a5a35]/30 bg-white p-6 transition hover:shadow-md"
        >
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#8a5a35]">
              Customer Inquiries
            </p>

            <h3 className="mt-2 text-2xl font-bold">
              {openInquiryCount} Awaiting Response
            </h3>

            <p className="mt-2 text-sm text-[#241812]/60">
              Customer inquiries that are still open and need attention.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {openInquiryCount > 0 && (
              <span className="flex h-12 min-w-12 items-center justify-center bg-amber-100 px-3 text-xl font-bold text-amber-800">
                {openInquiryCount}
              </span>
            )}

            <span className="text-sm font-semibold text-[#8a5a35]">
              View Inquiries →
            </span>
          </div>
        </Link>

        <div className="mb-6">
          <h3 className="text-xl font-bold">
            Management Modules
          </h3>

          <p className="mt-1 text-sm text-[#241812]/60">
            Access the modules assigned to your account.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {accessibleModules.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="block border border-[#8a5a35]/20 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <h4 className="text-xl font-bold">
                {item.title}
              </h4>

              <p className="mt-3 text-sm leading-6 text-[#241812]/60">
                {item.description}
              </p>

              <div className="mt-6 text-sm font-semibold text-[#8a5a35]">
                Open Module →
              </div>
            </Link>
          ))}

          <Link
            href="/sales/inquiries"
            className="block border border-[#8a5a35]/40 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-xl font-bold">
                Customer Inquiries
              </h4>

              <span className="text-2xl" aria-hidden="true">
                ✉
              </span>
            </div>

            <p className="mt-3 text-sm leading-6 text-[#241812]/60">
              View customer product inquiries, respond to questions and manage inquiry status.
            </p>

            <div className="mt-6 flex items-center justify-between text-sm font-semibold text-[#8a5a35]">
              <span>Manage Inquiries →</span>
              <span>{openInquiryCount} Open</span>
            </div>
          </Link>
        </div>

        {accessibleModules.length === 0 && (
          <div className="mt-5 border border-[#8a5a35]/20 bg-white p-6">
            <p>
              No other management permissions have been assigned to your account.
              Please contact the system administrator.
            </p>
          </div>
        )}

        <div className="mt-10 border border-[#8a5a35]/20 bg-white p-6">
          <h3 className="text-lg font-bold">
            Account Information
          </h3>

          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <p>
              <strong>Name:</strong> {user.name || "-"}
            </p>

            <p>
              <strong>Email:</strong> {user.email}
            </p>

            <p>
              <strong>Role:</strong> {user.role}
            </p>

            <p>
              <strong>User ID:</strong> {user.id}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
