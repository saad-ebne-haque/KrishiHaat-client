

"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Package, CalendarDays, MapPin } from "lucide-react";
import axiosInstance from "@/lib/axios";

interface Batch {
  _id: string;
  cropId?: {
    name?: string;
  };
  operatorId: string;
  totalKg: number;
  availableKg: number;
  soldKg: number;
  pricePerKg: number;
  harvestDate: string;
  location: string;
  status: "open" | "dispatched" | "delivered" | "cancelled";
}

const statusStyles: Record<Batch["status"], string> = {
  open: "bg-green-50 text-green-700",
  dispatched: "bg-blue-50 text-blue-700",
  delivered: "bg-gray-100 text-gray-700",
  cancelled: "bg-red-50 text-red-700",
};

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBatches = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.get("/batches/admin/all");
      setBatches(response.data.data || []);
    } catch (err) {
      console.error("Admin batches error:", err);
      setError("Unable to load batches. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  return (
    <div className="min-w-0 space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-bold tracking-[2px] text-[#287a3d]">
            ADMINISTRATION
          </p>
          <h1 className="text-2xl font-bold text-[#1d3523] sm:text-3xl">
            All Harvest Batches
          </h1>
          <p className="mt-2 text-sm text-[#788779]">
            Monitor every harvest batch listed on KrishiHaat.
          </p>
        </div>

        <button
          onClick={fetchBatches}
          disabled={loading}
          className="flex w-fit items-center gap-2 border border-[#dce7d9] bg-white px-4 py-2.5 text-sm font-semibold text-[#426148] hover:border-[#287a3d] disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="border border-[#e5ebe2] bg-white">
        <div className="flex items-center justify-between border-b border-[#e5ebe2] px-5 py-4">
          <div>
            <h2 className="font-bold text-[#263b2a]">Batch Records</h2>
            <p className="mt-1 text-xs text-[#879287]">
              {batches.length} batch(es) found
            </p>
          </div>
          <Package size={21} className="text-[#287a3d]" />
        </div>

        {loading ? (
          <div className="space-y-4 p-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse bg-[#f1f4ef]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="px-5 py-14 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={fetchBatches}
              className="mt-3 text-sm font-semibold text-[#287a3d] underline"
            >
              Try again
            </button>
          </div>
        ) : batches.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Package
              size={35}
              className="mx-auto text-[#a5b2a4]"
              strokeWidth={1.4}
            />
            <h3 className="mt-4 font-semibold text-[#263b2a]">
              No batches found
            </h3>
            <p className="mt-2 text-sm text-[#879287]">
              Harvest batches will appear here when operators create them.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#edf0eb]">
            {batches.map((batch) => (
              <div
                key={batch._id}
                className="space-y-4 p-5 transition-colors hover:bg-[#fbfcfa] sm:p-6"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="font-semibold text-[#263b2a]">
                      {batch.cropId?.name || "Unknown crop"}
                    </h3>
                    <p className="mt-1 break-all text-xs text-[#879287]">
                      Batch ID: {batch._id}
                    </p>
                  </div>

                  <span
                    className={`w-fit px-3 py-1.5 text-[11px] font-bold uppercase ${statusStyles[batch.status]}`}
                  >
                    {batch.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-[#879287]">Total quantity</p>
                    <p className="mt-1 font-semibold text-[#263b2a]">
                      {batch.totalKg} KG
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#879287]">Available</p>
                    <p className="mt-1 font-semibold text-[#287a3d]">
                      {batch.availableKg} KG
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#879287]">Sold</p>
                    <p className="mt-1 font-semibold text-[#263b2a]">
                      {batch.soldKg} KG
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#879287]">Price per KG</p>
                    <p className="mt-1 font-semibold text-[#263b2a]">
                      ৳{batch.pricePerKg.toLocaleString("en-BD")}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-[#edf0eb] pt-3 text-xs text-[#788779]">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={14} />
                    Harvest:{" "}
                    {new Date(batch.harvestDate).toLocaleDateString("en-BD")}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} />
                    {batch.location}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
