import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "../../../../src/lib/auth";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function SupplierDetailsPage({
  params,
}: PageProps) {
  const user = await getCurrentUser();

  if (!user || user.role !== "ADMIN") {
    redirect("/admin/login");
  }

  const { id } = await params;
  const supplierId = Number(id);

  if (!Number.isInteger(supplierId) || supplierId <= 0) {
    notFound();
  }

  const { prisma } = await import("../../../../src/lib/prisma");

  const supplier = await prisma.supplierProfile.findUnique({
    where: {
      id: supplierId,
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
        },
      },
      supplyRequests: {
        orderBy: {
          createdAt: "desc",
        },
      },
      _count: {
        select: {
          supplyRequests: true,
        },
      },
    },
  });

  if (!supplier) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#f5f1eb] p-4 text-[#241812] md:p-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/admin/suppliers"
          className="mb-6 inline-block text-sm text-[#8a5a35] hover:underline"
        >
          ← Rudi kwenye Suppliers
        </Link>

        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              Supplier Details
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Taarifa za supplier na historia ya maombi ya bidhaa.
            </p>
          </div>

          <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-sm">
            Supplier ID: {supplier.id}
          </span>
        </div>

        <section className="mb-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold">
            Taarifa za Supplier
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-sm text-gray-500">Jina kamili</p>
              <p className="mt-1 font-semibold">{supplier.fullName}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Jina la biashara</p>
              <p className="mt-1 font-semibold">
                {supplier.businessName || "Haijawekwa"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Namba ya simu</p>
              <p className="mt-1 font-semibold">{supplier.phone}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">WhatsApp</p>
              <p className="mt-1 font-semibold">
                {supplier.whatsapp || "Haijawekwa"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="mt-1 break-all font-semibold">
                {supplier.user.email || "Haijawekwa"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Eneo</p>
              <p className="mt-1 font-semibold">
                {supplier.district}, {supplier.region}
              </p>
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <p className="text-sm text-gray-500">
                Aina za bidhaa anazosambaza
              </p>

              <div className="mt-2 flex flex-wrap gap-2">
                {supplier.supplyTypes.map((type) => (
                  <span
                    key={type}
                    className="rounded-full bg-[#f5f1eb] px-3 py-1 text-sm"
                  >
                    {type === "Other" && supplier.otherSupplyType
                      ? supplier.otherSupplyType
                      : type}
                  </span>
                ))}
              </div>
            </div>

            {supplier.additionalInfo && (
              <div className="sm:col-span-2 lg:col-span-3">
                <p className="text-sm text-gray-500">
                  Maelezo ya ziada
                </p>
                <p className="mt-1 whitespace-pre-wrap">
                  {supplier.additionalInfo}
                </p>
              </div>
            )}

            <div>
              <p className="text-sm text-gray-500">Tarehe ya usajili</p>
              <p className="mt-1 font-semibold">
                {supplier.createdAt.toLocaleDateString("en-GB")}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Supply Requests</h2>
              <p className="mt-1 text-sm text-gray-600">
                Historia ya maombi ya supplier huyu.
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-4 py-2 font-semibold text-blue-700">
              Jumla: {supplier._count.supplyRequests}
            </span>
          </div>

          {supplier.supplyRequests.length === 0 ? (
            <div className="rounded-lg bg-[#f5f1eb] p-5 text-center">
              <p className="font-semibold">
                Hakuna supply requests bado
              </p>
              <p className="mt-1 text-sm text-gray-600">
                Maombi yatakapoonekana kwenye mfumo, yataorodheshwa hapa.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="bg-[#241812] text-white">
                  <tr>
                    <th className="px-4 py-3">Request ID</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Tarehe</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {supplier.supplyRequests.map((request) => (
                    <tr key={request.id}>
                      <td className="px-4 py-3">{request.id}</td>
                      <td className="px-4 py-3">
                        {request.status}
                      </td>
                      <td className="px-4 py-3">
                        {request.createdAt.toLocaleDateString("en-GB")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}