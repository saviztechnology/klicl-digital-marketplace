
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, logout } from "../../../src/lib/auth";

export default async function OrganizationDashboardPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== "ORGANIZATION") {
    redirect("/organizations/login");
  }

  const organization = user.organizationProfile;

  if (!organization) {
    redirect("/organizations/login");
  }

  async function handleLogout() {
    "use server";
    await logout();
    redirect("/organizations/login");
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb]">
      {/* HEADER */}
      <section className="bg-[#241812] px-6 py-8 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <img
                src="/klicl-logo.png"
                alt="KLICL Logo"
                className="h-16 w-auto object-contain"
              />

              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-[#c9a27e]">
                Organization Portal
              </p>

              <h1 className="mt-2 text-3xl font-bold md:text-4xl">
                Organization Dashboard
              </h1>

              <p className="mt-2 text-sm text-white/60">
                Manage your organization and requests with KLICL.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/organizations/profile"
                className="inline-flex items-center justify-center rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold transition hover:bg-white/10"
              >
                My Profile
              </Link>

              <form action={handleLogout}>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center rounded-xl bg-red-500/90 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-600"
                >
                  Logout
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* CONTENT */}
      <section className="px-6 py-12">
        <div className="mx-auto max-w-7xl">
          {/* WELCOME */}
          <div className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                  Welcome
                </p>

                <h2 className="mt-2 text-2xl font-bold text-[#241812] md:text-3xl">
                  {organization.organizationName}
                </h2>

                <p className="mt-2 text-sm text-[#6b5548]">
                  {organization.organizationType} • {organization.region},{" "}
                  {organization.district}
                </p>
              </div>

              <div className="rounded-2xl bg-[#f5f1eb] px-5 py-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#8a5a35]">
                  Organization ID
                </p>

                <p className="mt-1 text-sm font-bold text-[#241812]">
                  {organization.id}
                </p>
              </div>
            </div>
          </div>

          {/* PROFILE SUMMARY */}
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a5a35]">
                Contact Person
              </p>

              <p className="mt-3 text-lg font-bold text-[#241812]">
                {organization.contactPerson || "N/A"}
              </p>

              <p className="mt-1 text-sm text-[#6b5548]">
                {organization.phone || "No phone provided"}
              </p>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a5a35]">
                Location
              </p>

              <p className="mt-3 text-lg font-bold text-[#241812]">
                {organization.district || "N/A"}
              </p>

              <p className="mt-1 text-sm text-[#6b5548]">
                {organization.region || "N/A"}
              </p>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a5a35]">
                Current Requirement
              </p>

              <p className="mt-3 text-lg font-bold text-[#241812]">
                {organization.requirement || "Not specified"}
              </p>

              <p className="mt-1 text-sm text-[#6b5548]">
                Quantity: {organization.quantity ?? "Not specified"}
              </p>
            </div>
          </div>

          {/* DASHBOARD MENU */}
          <div className="mt-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                Organization Portal
              </p>

              <h2 className="mt-2 text-2xl font-bold text-[#241812]">
                What would you like to do?
              </h2>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              <Link
                href="/organizations/profile"
                className="group rounded-3xl bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="text-3xl">🏢</div>
                <h3 className="mt-5 font-bold text-[#241812]">
                  My Organization
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#6b5548]">
                  View and update your organization profile.
                </p>
              </Link>

              <Link
                href="/organizations/requests"
                className="group rounded-3xl bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="text-3xl">📦</div>
                <h3 className="mt-5 font-bold text-[#241812]">
                  My Requests
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#6b5548]">
                  View and track requests submitted to KLICL.
                </p>
              </Link>

              <Link
                href="/organizations/quote"
                className="group rounded-3xl bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="text-3xl">📝</div>
                <h3 className="mt-5 font-bold text-[#241812]">
                  Request a Quote
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#6b5548]">
                  Submit a new product or bulk supply request.
                </p>
              </Link>

              <Link
                href="/"
                className="group rounded-3xl bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="text-3xl">🛍️</div>
                <h3 className="mt-5 font-bold text-[#241812]">
                  KLICL Products
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#6b5548]">
                  Browse KLICL products and services.
                </p>
              </Link>

              <Link
                href="/organizations/quote"
                className="group rounded-3xl bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="text-3xl">📞</div>
                <h3 className="mt-5 font-bold text-[#241812]">
                  Contact KLICL
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#6b5548]">
                  Contact KLICL about your organization needs.
                </p>
              </Link>
            </div>
          </div>

          {/* PARTNERSHIP MESSAGE */}
          <div className="mt-10 rounded-3xl bg-[#8a5a35] p-7 text-white md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/60">
              KLICL Partnership
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Let&apos;s work together.
            </h2>

            <p className="mt-3 max-w-3xl text-sm leading-7 text-white/75">
              KLICL works with schools, institutions, companies, NGOs,
              government organizations and other partners across Tanzania.
              Submit your requirements and our team will get in touch.
            </p>

            <Link
              href="/organizations/quote"
              className="mt-6 inline-flex rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#241812] transition hover:bg-[#f5f1eb]"
            >
              Submit a Request →
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#241812]/10 bg-white px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm text-[#6b5548] md:flex-row md:items-center">
          <p>KLICL Organization Portal</p>

          <form action={handleLogout}>
            <button
              type="submit"
              className="font-semibold text-red-600 transition hover:text-red-800"
            >
              Logout
            </button>
          </form>
        </div>
      </footer>
    </main>
  );
}
