import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "../../../src/lib/auth";
import SuppliersTable from "./SuppliersTable";

export const dynamic = "force-dynamic";

type Supplier = {
  id: number;
  userId: number;
  fullName: string;
  businessName: string;
  phone: string;
  whatsapp: string;
  email: string;
  region: string;
  district: string;
  supplyTypes: string[];
  otherSupplyType: string;
  additionalInfo: string;
  supplyRequestCount: number;
  createdAt: string;
};

async function getSuppliers(): Promise<Supplier[]> {
  const { prisma } = await import("../../../src/lib/prisma");

  const suppliers = await prisma.supplierProfile.findMany({
    orderBy: {
      createdAt: "desc",
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
        },
      },
      _count: {
        select: {
          supplyRequests: true,
        },
      },
    },
  });

  return suppliers.map((supplier) => ({
    id: supplier.id,
    userId: supplier.user.id,
    fullName: supplier.fullName,
    businessName: supplier.businessName ?? "",
    phone: supplier.phone,
    whatsapp: supplier.whatsapp ?? "",
    email: supplier.user.email ?? "",
    region: supplier.region,
    district: supplier.district,
    supplyTypes: supplier.supplyTypes,
    otherSupplyType: supplier.otherSupplyType ?? "",
    additionalInfo: supplier.additionalInfo ?? "",
    supplyRequestCount: supplier._count.supplyRequests,
    createdAt: supplier.createdAt.toISOString(),
  }));
}

export default async function AdminSuppliersPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== "ADMIN") {
    redirect("/admin/login");
  }

  let suppliers: Supplier[] = [];
  let loadError = "";

  try {
    suppliers = await getSuppliers();
  } catch (error) {
    console.error("Admin suppliers page error:", error);
    loadError =
      "Imeshindikana kupakia suppliers. Tafadhali jaribu tena.";
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] p-4 text-[#241812] md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin"
              className="mb-3 inline-block text-sm text-[#8a5a35] hover:underline"
            >
              ← Rudi Admin Dashboard
            </Link>

            <h1 className="text-3xl font-bold">
              Supplier Management
            </h1>

            <p className="mt-2 text-sm text-gray-600">
              Simamia taarifa za suppliers waliosajiliwa kwenye marketplace.
            </p>
          </div>

          <div className="rounded-xl bg-white px-5 py-4 shadow-sm">
            <p className="text-sm text-gray-500">
              Jumla ya suppliers
            </p>
            <p className="text-3xl font-bold">
              {suppliers.length}
            </p>
          </div>
        </div>

        {loadError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {loadError}
          </div>
        ) : (
          <SuppliersTable suppliers={suppliers} />
        )}
      </div>
    </main>
  );
}
