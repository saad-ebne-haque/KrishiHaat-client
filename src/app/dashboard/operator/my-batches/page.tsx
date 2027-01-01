"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  MapPin,
  Package,
  Plus,
  RefreshCw,
} from "lucide-react";
import axiosInstance from "@/lib/axios";

interface Batch {
  _id: string;
  totalKg: number;
  availableKg: number;
  soldKg: number;
  pricePerKg: number;
  minOrderKg: number;
  harvestDate: string;
  location: string;
  description: string;
  status: "open" | "dispatched" | "delivered" | "cancelled";
  cropId?: {
    name: string;
  };
}

const statusStyle: Record<string, string> = {
  open: "bg-green-50 text-green-700",
  dispatched: "bg-blue-50 text-blue-700",
  delivered: "bg-gray-100 text-gray-700",
  cancelled: "bg-red-50 text-red-700",
};

const getBatches = async (): Promise<Batch[]> => {
  const response = await axiosInstance.get("/batches/operator/my-batches");
  return Array.isArray(response.data.data) ? response.data.data : [];
};

export default function MyBatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState("");
  const [deleteId, setDeleteId] = useState("");

  const fetchBatches = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      setBatches(await getBatches());
    } catch (err) {
      console.error(err);
      setError("Could not load your batches.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getBatches()
      .then((result) => {
        if (active) setBatches(result);
      })
      .catch((err) => {
        console.error("Batch loading error:", err);
        if (active) setError("Could not load your batches.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateStatus = async (
    batchId: string,
    status: "dispatched" | "delivered" | "cancelled"
  ) => {
    try {
      setActionId(batchId);
      setError("");

      await axiosInstance.patch(`/batches/${batchId}/status`, {
        status,
      });

      await fetchBatches();
    } catch (err) {
      console.error(err);
      setError("Could not update batch status. Please try again.");
    } finally {
      setActionId("");
    }
  };

  const deleteBatch = async (batchId: string) => {
    try {
      setActionId(batchId);
      setError("");

      await axiosInstance.delete(`/batches/${batchId}`);

      setBatches((previous) =>
        previous.filter((batch) => batch._id !== batchId)
      );
      setDeleteId("");
    } catch (err) {
      console.error(err);
      setError("Could not delete this batch. It may have confirmed orders.");
    } finally {
      setActionId("");
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <section className="min-w-0">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-medium text-green-700">
            Harvest management
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#17251b] sm:text-3xl">
            My batches
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your harvest listings and update their progress.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={fetchBatches}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>

          <Link
            href="/dashboard/operator/add-batch"
            className="inline-flex items-center justify-center gap-2 bg-[#287a3d] px-4 py-3 text-sm font-medium text-white hover:bg-[#1d5e2e]"
          >
            <Plus size={16} />
            Add batch
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-5 border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-64 animate-pulse border border-gray-100 bg-white"
            />
          ))}
        </div>
      ) : batches.length === 0 ? (
        <div className="border border-gray-200 bg-white px-5 py-14 text-center">
          <Package size={32} className="mx-auto mb-3 text-gray-400" />
          <h2 className="font-semibold text-[#17251b]">
            No harvest batches yet
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Create your first batch to make your harvest available to buyers.
          </p>
          <Link
            href="/dashboard/operator/add-batch"
            className="mt-5 inline-flex items-center gap-2 bg-[#287a3d] px-5 py-3 text-sm font-medium text-white hover:bg-[#1d5e2e]"
          >
            <Plus size={16} />
            Create batch
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {batches.map((batch) => (
            <article
              key={batch._id}
              className="min-w-0 border border-[#e5e9e2] bg-white p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold text-[#17251b]">
                    {batch.cropId?.name || "Crop"}
                  </h2>
                  <p className="mt-1 text-xs text-gray-400">
                    Batch ID: {batch._id}
                  </p>
                </div>

                <span
                  className={`shrink-0 px-2.5 py-1 text-xs font-medium capitalize ${
                    statusStyle[batch.status]
                  }`}
                >
                  {batch.status}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2 border-y border-gray-100 py-4 text-center">
                <div>
                  <p className="text-xs text-gray-500">Total</p>
                  <p className="mt-1 font-semibold text-[#17251b]">
                    {batch.totalKg} KG
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Available</p>
                  <p className="mt-1 font-semibold text-green-700">
                    {batch.availableKg} KG
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Sold</p>
                  <p className="mt-1 font-semibold text-[#17251b]">
                    {batch.soldKg} KG
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 py-4 text-sm text-gray-600">
                <p className="flex items-center gap-2">
                  <CalendarDays size={16} className="shrink-0 text-green-700" />
                  Harvest: {formatDate(batch.harvestDate)}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin size={16} className="shrink-0 text-green-700" />
                  <span className="truncate">{batch.location}</span>
                </p>
                <p>
                  Price:{" "}
                  <span className="font-semibold text-[#17251b]">
                    ৳{batch.pricePerKg}/KG
                  </span>
                  <span className="ml-3 text-gray-400">
                    Minimum: {batch.minOrderKg} KG
                  </span>
                </p>
              </div>

              {batch.status === "open" && (
                <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                  <Link
                    href={`/dashboard/operator/my-batches/${batch._id}`}
                    className="border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Edit batch
                  </Link>

                  <button
                    onClick={() =>
                      updateStatus(batch._id, "dispatched")
                    }
                    disabled={actionId === batch._id}
                    className="bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                  >
                    Mark dispatched
                  </button>

                  <button
                    onClick={() => setDeleteId(batch._id)}
                    disabled={actionId === batch._id}
                    className="border border-red-100 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    Delete
                  </button>

                  <button
                    onClick={() => updateStatus(batch._id, "cancelled")}
                    disabled={actionId === batch._id}
                    className="border border-red-100 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    Cancel batch
                  </button>
                </div>
              )}

              {batch.status === "dispatched" && (
                <div className="border-t border-gray-100 pt-4">
                  <button
                    onClick={() => updateStatus(batch._id, "delivered")}
                    disabled={actionId === batch._id}
                    className="bg-green-700 px-4 py-2.5 text-xs font-medium text-white hover:bg-green-800 disabled:opacity-50"
                  >
                    Mark as delivered
                  </button>
                </div>
              )}

              {deleteId === batch._id && (
                <div className="mt-4 border border-red-100 bg-red-50 p-4">
                  <p className="text-sm font-medium text-red-800">
                    Are you sure you want to delete this batch?
                  </p>
                  <p className="mt-1 text-xs text-red-700">
                    This action cannot be undone.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => deleteBatch(batch._id)}
                      disabled={actionId === batch._id}
                      className="bg-red-700 px-3 py-2 text-xs font-medium text-white disabled:opacity-50"
                    >
                      {actionId === batch._id ? "Deleting..." : "Confirm delete"}
                    </button>
                    <button
                      onClick={() => setDeleteId("")}
                      className="border border-red-200 px-3 py-2 text-xs text-red-700"
                    >
                      Keep batch
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}