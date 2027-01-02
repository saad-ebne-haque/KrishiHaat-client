
"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock } from "lucide-react";
import axiosInstance from "@/lib/axios";
import { useToastError } from "@/lib/use-toast-error";
import { toast } from "sonner";
import { BANGLADESH_DISTRICTS } from "@/lib/districts";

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
  useToastError(error);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    cropId: "",
    title: "",
    image: "",
    district: "",
    totalKg: "",
    pricePerKg: "",
    minOrderKg: "",
    deliveryCharge: "60",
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
    setSuccess(false);

    const totalKg = Number(form.totalKg);
    const pricePerKg = Number(form.pricePerKg);
    const minOrderKg = Number(form.minOrderKg);
    const deliveryCharge = Number(form.deliveryCharge);

    if (
      !Number.isInteger(totalKg) ||
      !Number.isInteger(minOrderKg) ||
      totalKg <= 0 ||
      minOrderKg <= 0 ||
      !Number.isFinite(pricePerKg) ||
      pricePerKg <= 0 ||
      !Number.isFinite(deliveryCharge) ||
      deliveryCharge < 0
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

    if (!form.location.trim() || !form.description.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setSubmitting(true);

      await axiosInstance.post("/batches", {
        cropId: form.cropId,
        title: form.title.trim(),
        image: form.image.trim(),
        district: form.district.trim(),
        totalKg,
        pricePerKg,
        minOrderKg,
        deliveryCharge,
        harvestDate: new Date(form.harvestDate).toISOString(),
        location: form.location.trim(),
        description: form.description.trim(),
      });

      setSuccess(true);
      toast.success("Batch created. It is pending admin approval.");

      setForm({
        cropId: "",
        title: "",
        image: "",
        district: "",
        totalKg: "",
        pricePerKg: "",
        minOrderKg: "",
        deliveryCharge: "60",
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

      {success ? (
        <div className="max-w-3xl border border-green-100 bg-white p-6 sm:p-8">
          <CheckCircle2 size={34} className="text-green-700" />

          <h2 className="mt-4 text-xl font-semibold text-[#17251b]">
            Batch submitted successfully
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-600">
            Your harvest batch has been created and submitted for admin
            review.
          </p>

          <div className="mt-5 flex items-start gap-3 border border-amber-100 bg-amber-50 p-4">
            <Clock size={19} className="mt-0.5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-semibold text-amber-800">
                Pending Admin Approval
              </p>
              <p className="mt-1 text-xs leading-5 text-amber-700">
                Your batch will remain hidden from buyers until an admin
                approves it. You can monitor its approval status from My
                Batches.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/dashboard/operator/my-batches"
              className="bg-[#287a3d] px-5 py-3 text-center text-sm font-medium text-white transition hover:bg-[#1d5e2e]"
            >
              View my batches
            </Link>

            <button
              onClick={() => setSuccess(false)}
              className="border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Add another batch
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="max-w-3xl border border-[#e5e9e2] bg-white p-5 sm:p-8"
        >
          {error && (
            <div className="mb-5 border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="mb-6 flex items-start gap-3 border border-amber-100 bg-amber-50/60 p-4">
            <Clock size={18} className="mt-0.5 shrink-0 text-amber-700" />
            <p className="text-xs leading-5 text-amber-800">
              Every new harvest batch requires admin approval before it becomes
              visible to buyers.
            </p>
          </div>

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
                htmlFor="title"
                className="mb-2 block text-sm font-medium text-[#17251b]"
              >
                Batch title
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Rajshahi Himsagar Mango, early harvest"
                className="w-full border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-700"
              />
            </div>

            <div>
              <label
                htmlFor="district"
                className="mb-2 block text-sm font-medium text-[#17251b]"
              >
                District
              </label>
              <select
                id="district"
                name="district"
                required
                value={form.district}
                onChange={handleChange}
                className="w-full border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-green-700"
              >
                <option value="">Select a district</option>
                {BANGLADESH_DISTRICTS.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="image"
                className="mb-2 block text-sm font-medium text-[#17251b]"
              >
                Batch image URL
              </label>
              <input
                id="image"
                name="image"
                type="url"
                value={form.image}
                onChange={handleChange}
                placeholder="https://example.com/harvest.jpg"
                className="w-full border border-gray-200 px-3 py-3 text-sm outline-none focus:border-green-700"
              />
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
                min="0.01"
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
                htmlFor="deliveryCharge"
                className="mb-2 block text-sm font-medium text-[#17251b]"
              >
                Delivery charge (৳)
              </label>
              <input
                id="deliveryCharge"
                name="deliveryCharge"
                type="number"
                min="0"
                step="1"
                required
                value={form.deliveryCharge}
                onChange={handleChange}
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
              {submitting ? "Creating batch..." : "Submit for approval"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
