"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import axiosInstance from "@/lib/axios";

interface Crop {
  _id: string;
  name: string;
  category: string;
  isActive: boolean;
}

export default function AddBatchPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loadingCrops, setLoadingCrops] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    cropId: "",
    totalKg: "",
    pricePerKg: "",
    minOrderKg: "",
    harvestDate: "",
    location: "",
    description: "",
  });

  useEffect(() => {
    const fetchCrops = async () => {
      try {
        const response = await axiosInstance.get("/crops");
        const activeCrops = (response.data.data || []).filter(
          (crop: Crop) => crop.isActive
        );
        setCrops(activeCrops);
      } catch (err) {
        console.error(err);
        setError("Could not load available crops.");
      } finally {
        setLoadingCrops(false);
      }
    };

    fetchCrops();
  }, []);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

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

      await axiosInstance.post("/batches", {
        cropId: form.cropId,
        totalKg,
        pricePerKg,
        minOrderKg,
        harvestDate: new Date(form.harvestDate).toISOString(),
        location: form.location.trim(),
        description: form.description.trim(),
      });

      setSuccess("Your harvest batch has been created successfully.");
      setForm({
        cropId: "",
        totalKg: "",
        pricePerKg: "",
        minOrderKg: "",
        harvestDate: "",
        location: "",
        description: "",
      });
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

      setError(message || "Could not create batch. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="min-w-0">
      <Link
        href="/dashboard/operator/my-batches"
        className="mb-6 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-green-700"
      >
        <ArrowLeft size={16} />
        Back to my batches
      </Link>

      <div className="mb-8">
        <p className="mb-2 text-sm font-medium text-green-700">
          Harvest management
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-[#17251b] sm:text-3xl">
          Add harvest batch
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Share your upcoming harvest with buyers on KrishiHaat.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-3xl border border-[#e5e9e2] bg-white p-5 sm:p-8"
      >
        {error && (
          <div className="mb-5 border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-start gap-2 border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-800">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            {success}
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="cropId"
              className="mb-2 block text-sm font-medium text-[#17251b]"
            >
              Crop
            </label>
            <select
              id="cropId"
              name="cropId"
              required
              value={form.cropId}
              onChange={handleChange}
              disabled={loadingCrops || crops.length === 0}
              className="w-full border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-green-700 disabled:bg-gray-50"
            >
              <option value="">
                {loadingCrops ? "Loading crops..." : "Select a crop"}
              </option>
              {crops.map((crop) => (
                <option key={crop._id} value={crop._id}>
                  {crop.name} — {crop.category}
                </option>
              ))}
            </select>

            {!loadingCrops && crops.length === 0 && (
              <p className="mt-2 text-xs text-amber-700">
                No active crops are available. Please contact an admin.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="totalKg"
              className="mb-2 block text-sm font-medium text-[#17251b]"
            >
              Total harvest (KG)
            </label>
            <input
              id="totalKg"
              name="totalKg"
              type="number"
              min="1"
              step="1"
              required
              value={form.totalKg}
              onChange={handleChange}
              placeholder="e.g. 100"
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
              name="pricePerKg"
              type="number"
              min="1"
              step="0.01"
              required
              value={form.pricePerKg}
              onChange={handleChange}
              placeholder="e.g. 50"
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
              name="minOrderKg"
              type="number"
              min="1"
              step="1"
              required
              value={form.minOrderKg}
              onChange={handleChange}
              placeholder="e.g. 5"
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
              name="harvestDate"
              type="date"
              min={new Date().toISOString().split("T")[0]}
              required
              value={form.harvestDate}
              onChange={handleChange}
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
              name="location"
              type="text"
              required
              value={form.location}
              onChange={handleChange}
              placeholder="e.g. Barishal, Bangladesh"
              className="w-full border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-700"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-medium text-[#17251b]"
            >
              Batch description
            </label>
            <textarea
              id="description"
              name="description"
              required
              rows={4}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe your harvest, farming method, and other useful details..."
              className="w-full resize-y border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-700"
            />
          </div>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
          <Link
            href="/dashboard/operator/my-batches"
            className="border border-gray-200 px-5 py-3 text-center text-sm font-medium text-gray-600 transition hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting || loadingCrops || crops.length === 0}
            className="bg-[#287a3d] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#1d5e2e] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Creating batch..." : "Create batch"}
          </button>
        </div>
      </form>
    </section>
  );
}