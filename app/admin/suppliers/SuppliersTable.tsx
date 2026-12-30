
"use client";

import { useMemo, useState } from "react";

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

export default function SuppliersTable({
  suppliers,
}: {
  suppliers: Supplier[];
}) {
  const [search, setSearch] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("");
  const [selectedSupplyType, setSelectedSupplyType] = useState("");

  const regions = useMemo(
    () =>
      Array.from(
        new Set(suppliers.map((supplier) => supplier.region).filter(Boolean)),
      ).sort((a, b) => a.localeCompare(b)),
    [suppliers],
  );

  const supplyTypes = useMemo(
    () =>
      Array.from(
        new Set(suppliers.flatMap((supplier) => supplier.supplyTypes)),
      ).sort((a, b) => a.localeCompare(b)),
    [suppliers],
  );

  const filteredSuppliers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return suppliers.filter((supplier) => {
      const matchesSearch =
        !query ||
        [
          supplier.fullName,
          supplier.businessName,
          supplier.phone,
          supplier.whatsapp,
          supplier.email,
          supplier.region,
          supplier.district,
          supplier.otherSupplyType,
          ...supplier.supplyTypes,
        ].some((value) => value.toLowerCase().includes(query));

      const matchesRegion =
        !selectedRegion || supplier.region === selectedRegion;

      const matchesSupplyType =
        !selectedSupplyType ||
        supplier.supplyTypes.includes(selectedSupplyType);

      return matchesSearch && matchesRegion && matchesSupplyType;
    });
  }, [suppliers, search, selectedRegion, selectedSupplyType]);

  function clearFilters() {
    setSearch("");
    setSelectedRegion("");
    setSelectedSupplyType("");
  }

  const hasFilters = Boolean(
    search || selectedRegion || selectedSupplyType,
  );

  return (
    <section>
      <div className="mb-5 rounded-xl border border-[#8a5a35]/15 bg-white p-4 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <label
              htmlFor="supplier-search"
              className="mb-2 block text-sm font-semibold"
            >
              Tafuta supplier
            </label>
            <input
              id="supplier-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Jina, biashara, simu, email..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
            />
          </div>

          <div>
            <label
              htmlFor="supplier-region"
              className="mb-2 block text-sm font-semibold"
            >
              Chuja kwa mkoa
            </label>
            <select
              id="supplier-region"
              value={selectedRegion}
              onChange={(event) => setSelectedRegion(event.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 outline-none focus:border-[#8a5a35]"
            >
              <option value="">Mikoa yote</option>
              {regions.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="supplier-type"
              className="mb-2 block text-sm font-semibold"
            >
              Aina ya bidhaa
            </label>
            <select
              id="supplier-type"
              value={selectedSupplyType}
              onChange={(event) => setSelectedSupplyType(event.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 outline-none focus:border-[#8a5a35]"
            >
              <option value="">Aina zote</option>
              {supplyTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-600">
            Inaonyesha{" "}
            <span className="font-bold text-[#241812]">
              {filteredSuppliers.length}
            </span>{" "}
            kati ya {suppliers.length} suppliers
          </p>

          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasFilters}
            className="rounded-lg border border-[#8a5a35]/30 px-4 py-2 text-sm font-semibold text-[#8a5a35] transition hover:bg-[#f5f1eb] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Futa filters
          </button>
        </div>
      </div>

      {filteredSuppliers.length === 0 ? (
        <div className="rounded-xl bg-white p-8 text-center shadow-sm">
          <h2 className="text-lg font-semibold">
            Hakuna supplier aliyepatikana
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Jaribu kubadilisha maneno ya utafutaji au filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 rounded-lg bg-[#8a5a35] px-4 py-2 text-sm font-semibold text-white hover:bg-[#704729]"
          >
            Onyesha suppliers wote
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-[#241812] text-white">
                <tr>
                  <th className="px-4 py-4">Supplier</th>
                  <th className="px-4 py-4">Mawasiliano</th>
                  <th className="px-4 py-4">Eneo</th>
                  <th className="px-4 py-4">Aina za bidhaa</th>
                  <th className="px-4 py-4">Supply requests</th>
                  <th className="px-4 py-4">Tarehe ya usajili</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id} className="hover:bg-[#faf8f5]">
                    <td className="px-4 py-4">
  <div>
    <a
      href={`/admin/suppliers/${supplier.id}`}
      className="font-semibold text-[#8a5a35] hover:underline"
    >
      {supplier.fullName}
    </a>

    <p className="mt-1 text-gray-500">
      {supplier.businessName || "Biashara haijawekwa"}
    </p>

    <p className="mt-1 text-xs text-gray-400">
      Supplier ID: {supplier.id}
    </p>

    <a
      href={`/admin/suppliers/${supplier.id}`}
      className="mt-2 inline-block text-xs font-semibold text-[#8a5a35] hover:underline"
    >
      Angalia maelezo →
    </a>
  </div>
</td>

                    <td className="px-4 py-4">
                      <p>{supplier.phone}</p>
                      <p className="mt-1 text-gray-500">
                        {supplier.email || "Hakuna email"}
                      </p>
                      {supplier.whatsapp && (
                        <p className="mt-1 text-green-700">
                          WhatsApp: {supplier.whatsapp}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <p>{supplier.region}</p>
                      <p className="mt-1 text-gray-500">{supplier.district}</p>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex max-w-xs flex-wrap gap-1">
                        {supplier.supplyTypes.map((type) => (
                          <span
                            key={type}
                            className="rounded-full bg-[#f5f1eb] px-2 py-1 text-xs"
                          >
                            {type === "Other" && supplier.otherSupplyType
                              ? supplier.otherSupplyType
                              : type}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1 font-semibold text-blue-700">
                        {supplier.supplyRequestCount}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      {new Date(supplier.createdAt).toLocaleDateString("en-GB")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
