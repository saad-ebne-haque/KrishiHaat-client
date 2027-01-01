"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import axiosInstance from "@/lib/axios";

interface Batch {
  _id: string;
  cropId: {
    _id: string;
    name: string;
  };
  totalKg: number;
  pricePerKg: number;
  minOrderKg: number;
  harvestDate: string;
  location: string;
  description: string;
  status: string;
}

export default function EditBatchPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const batchId = params.id;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    totalKg: "",
    pricePerKg: "",
    minOrderKg: "",
    harvestDate: "",
    location: "",
    description: "",
  });

  useEffect(() => {
    const fetchBatch = async () => {
      try {
        const response = await axiosInstance.get(
  `/batches/operator/my-batches/${batchId}`
);
        const batch: Batch = response.data.data;

        if (batch.status !== "open") {
          setError("Only open batches can be edited.");
          return;
        }

        setForm({
          totalKg: String(batch.totalKg),
          pricePerKg: String(batch.pricePerKg),
          minOrderKg: String(batch.minOrderKg),
          harvestDate: new Date(batch.harvestDate)
            .toISOString()
            .split("T")[0],
          location: batch.location,
          description: batch.description,
        });
      } catch (err) {
        console.error(err);
        setError("Could not load batch information.");
      } finally {
        setLoading(false);
      }
    };

    fetchBatch();
  }, [batchId]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const totalKg = Number(form.totalKg);
    const pricePerKg = Number(form.pricePerKg);
    const minOrderKg = Number(form.minOrderKg);

    if (
      !Number.isInteger(totalKg) ||
      !Number.isInteger(minOrderKg) ||
      totalKg <= 0 ||
      minOrderKg <= 0 ||
      pricePerKg <= 0
    ) {
      setError("Enter valid positive quantities and price.");
      return;
    }

    if (minOrderKg > totalKg) {
      setError("Minimum order cannot exceed total harvest quantity.");
      return;
    }

    if (new Date(form.harvestDate) <= new Date()) {
      setError("Harvest date must be in the future.");
      return;
    }

    try {
      setSubmitting(true);

      await axiosInstance.patch(`/batches/${batchId}`, {
        totalKg,
        pricePerKg,
        minOrderKg,
        harvestDate: new Date(form.harvestDate).toISOString(),
        location: form.location.trim(),
        description: form.description.trim(),
      });

      router.push("/dashboard/operator/my-batches");
      router.refresh();
    } catch (err: unknown) {
      console.error(err);

      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err
          ? (
              err as {
                response?: { data?: { message?: string } };
              }
            ).response?.data?.message
          : undefined;

      setError(message || "Could not update batch. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="h-72 animate-pulse border border-gray-100 bg-white" />
    );
  }

  return (
    <section className="min-w-0">
      <Link
        href="/dashboard/operator/my-batches"
        className="mb-6 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-green-700"
      >
        <ArrowLeft size={16} />
        Back to my batches
      </Link>

      <div className="mb-8">
        <p className="mb-2 text-sm font-medium text-green-700">
          Harvest management
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-[#17251b] sm:text-3xl">
          Edit batch
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Update the details of your harvest listing.
        </p>
      </div>

      {error && (
        <div className="mb-5 max-w-3xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!error && (
        <form
          onSubmit={handleSubmit}
          className="max-w-3xl border border-[#e5e9e2] bg-white p-5 sm:p-8"
        >
          <div className="mb-6 border-b border-gray-100 pb-5">
            <p className="text-xs text-gray-500">Selected crop</p>
            <p className="mt-1 font-semibold text-[#17251b]">
              Batch details
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="totalKg"
                className="mb-2 block text-sm font-medium text-[#17251b]"
              >
                Total harvest (KG)
              </label>
              <input
                id="totalKg"
                type="number"
                min="1"
                step="1"
                required
                value={form.totalKg}
                onChange={(event) =>
                  setForm({ ...form, totalKg: event.target.value })
                }
                className="w-full border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-700"
              />
            </div>

            <div>
              <label
                htmlFor="pricePerKg"
                className="mb-2 block text-sm font-medium text-[#17251b]"
              >
                Price per KG (৳)
              </label>
              <input
                id="pricePerKg"
                type="number"
                min="1"
                step="0.01"
                required
                value={form.pricePerKg}
                onChange={(event) =>
                  setForm({ ...form, pricePerKg: event.target.value })
                }
                className="w-full border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-700"
              />
            </div>

            <div>
              <label
                htmlFor="minOrderKg"
                className="mb-2 block text-sm font-medium text-[#17251b]"
              >
                Minimum order (KG)
              </label>
              <input
                id="minOrderKg"
                type="number"
                min="1"
                step="1"
                required
                value={form.minOrderKg}
                onChange={(event) =>
                  setForm({ ...form, minOrderKg: event.target.value })
                }
                className="w-full border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-700"
              />
            </div>

            <div>
              <label
                htmlFor="harvestDate"
                className="mb-2 block text-sm font-medium text-[#17251b]"
              >
                Expected harvest date
              </label>
              <input
                id="harvestDate"
                type="date"
                required
                min={new Date().toISOString().split("T")[0]}
                value={form.harvestDate}
                onChange={(event) =>
                  setForm({ ...form, harvestDate: event.target.value })
                }
                className="w-full border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-700"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="location"
                className="mb-2 block text-sm font-medium text-[#17251b]"
              >
                Farm location
              </label>
              <input
                id="location"
                type="text"
                required
                value={form.location}
                onChange={(event) =>
                  setForm({ ...form, location: event.target.value })
                }
                className="w-full border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-700"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium text-[#17251b]"
              >
                Description
              </label>
              <textarea
                id="description"
                rows={4}
                required
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                className="w-full resize-y border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-700"
              />
            </div>
          </div>

          <div className="mt-7 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
            <Link
              href="/dashboard/operator/my-batches"
              className="border border-gray-200 px-5 py-3 text-center text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="bg-[#287a3d] px-6 py-3 text-sm font-medium text-white hover:bg-[#1d5e2e] disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}