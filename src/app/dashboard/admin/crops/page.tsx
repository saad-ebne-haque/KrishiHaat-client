
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  RefreshCw,
  Sprout,
  X,
  Image as ImageIcon,
} from "lucide-react";
import axiosInstance from "@/lib/axios";
import { useToastError } from "@/lib/use-toast-error";
import { toast } from "sonner";

interface Crop {
  _id: string;
  name: string;
  category: string;
  season: string;
  description: string;
  image: string;
  isActive: boolean;
}

const getCrops = async (): Promise<Crop[]> => {
  const response = await axiosInstance.get("/crops");
  return Array.isArray(response.data.data) ? response.data.data : [];
};

const emptyForm = {
  name: "",
  category: "",
  season: "",
  description: "",
  image: "",
};

export default function AdminCropsPage() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useToastError(error);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");

  const fetchCrops = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.get("/crops");
      setCrops(response.data.data || []);
    } catch (err) {
      console.error("Crop loading error:", err);
      setError("Unable to load crops. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getCrops()
      .then((result) => {
        if (active) setCrops(result);
      })
      .catch((err) => {
        console.error("Crop loading error:", err);
        if (active) setError("Unable to load crops. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCreateCrop = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSaving(true);
      setMessage("");

      await axiosInstance.post("/crops", {
        name: form.name.trim(),
        category: form.category.trim(),
        season: form.season.trim(),
        description: form.description.trim(),
        image: form.image.trim(),
      });

      setForm(emptyForm);
      setShowForm(false);
      setMessage("Crop created successfully.");
      toast.success("Crop created successfully.");
      await fetchCrops();
    } catch (err) {
      console.error("Crop creation error:", err);
      setMessage("Could not create crop. Please check the information.");
      toast.error("Could not create crop. Please check the information.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (crop: Crop) => {
    try {
      setUpdatingId(crop._id);
      setMessage("");

      await axiosInstance.patch(`/crops/${crop._id}`, {
        isActive: !crop.isActive,
      });

      setCrops((previous) =>
        previous.map((item) =>
          item._id === crop._id
            ? { ...item, isActive: !item.isActive }
            : item
        )
      );

      setMessage(`${crop.name} ${crop.isActive ? "deactivated" : "activated"} successfully.`);
      toast.success(
        `${crop.name} ${crop.isActive ? "deactivated" : "activated"} successfully.`
      );
    } catch (err) {
      console.error("Crop status update error:", err);
      setMessage("Could not update crop status.");
      toast.error("Could not update crop status.");
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <div className="min-w-0 space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-bold tracking-[2px] text-[#287a3d]">
            ADMINISTRATION
          </p>
          <h1 className="text-2xl font-bold text-[#1d3523] sm:text-3xl">
            Crop Management
          </h1>
          <p className="mt-2 text-sm text-[#788779]">
            Manage the crops available on KrishiHaat.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={fetchCrops}
            disabled={loading}
            className="flex items-center gap-2 border border-[#dce7d9] bg-white px-4 py-2.5 text-sm font-semibold text-[#426148] hover:border-[#287a3d] disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-[#287a3d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d5e2e]"
          >
            <Plus size={16} />
            Add Crop
          </button>
        </div>
      </div>

      {message && (
        <p
          role="status"
          className="border border-[#e5ebe2] bg-white px-4 py-3 text-sm text-[#426148]"
        >
          {message}
        </p>
      )}

      {showForm && (
        <div className="border border-[#dce7d9] bg-white p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-[#263b2a]">Add New Crop</h2>
              <p className="mt-1 text-xs text-[#879287]">
                Enter the crop details below.
              </p>
            </div>

            <button
              onClick={() => {
                setShowForm(false);
                setForm(emptyForm);
              }}
              aria-label="Close form"
              className="p-1 text-[#788779] hover:text-[#263b2a]"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleCreateCrop} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-medium text-[#426148]">
                Crop name
                <input
                  required
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="e.g. Tomato"
                  className="w-full border border-[#dce7d9] bg-[#fbfcfa] px-3 py-2.5 text-sm outline-none focus:border-[#287a3d]"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium text-[#426148]">
                Category
                <input
                  required
                  value={form.category}
                  onChange={(event) =>
                    setForm({ ...form, category: event.target.value })
                  }
                  placeholder="e.g. Vegetable"
                  className="w-full border border-[#dce7d9] bg-[#fbfcfa] px-3 py-2.5 text-sm outline-none focus:border-[#287a3d]"
                />
              </label>

              <label className="space-y-1.5 text-sm font-medium text-[#426148]">
                Season
                <input
                  required
                  value={form.season}
                  onChange={(event) =>
                    setForm({ ...form, season: event.target.value })
                  }
                  placeholder="e.g. May to July"
                  className="w-full border border-[#dce7d9] bg-[#fbfcfa] px-3 py-2.5 text-sm outline-none focus:border-[#287a3d]"
                />
              </label>
            </div>

            <label className="block space-y-1.5 text-sm font-medium text-[#426148]">
              Image URL
              <input
                required
                type="url"
                value={form.image}
                onChange={(event) =>
                  setForm({ ...form, image: event.target.value })
                }
                placeholder="https://example.com/crop.jpg"
                className="w-full border border-[#dce7d9] bg-[#fbfcfa] px-3 py-2.5 text-sm outline-none focus:border-[#287a3d]"
              />
            </label>

            <label className="block space-y-1.5 text-sm font-medium text-[#426148]">
              Description
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                placeholder="Describe this crop..."
                className="w-full resize-y border border-[#dce7d9] bg-[#fbfcfa] px-3 py-2.5 text-sm outline-none focus:border-[#287a3d]"
              />
            </label>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="bg-[#287a3d] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1d5e2e] disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Crop"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setForm(emptyForm);
                }}
                className="border border-[#dce7d9] px-5 py-2.5 text-sm font-semibold text-[#426148]"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <section className="border border-[#e5ebe2] bg-white">
        <div className="flex items-center justify-between border-b border-[#e5ebe2] px-5 py-4">
          <div>
            <h2 className="font-bold text-[#263b2a]">Crop Directory</h2>
            <p className="mt-1 text-xs text-[#879287]">
              {crops.length} crop(s) registered
            </p>
          </div>
          <Sprout size={21} className="text-[#287a3d]" />
        </div>

        {loading ? (
          <div className="space-y-4 p-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-24 animate-pulse bg-[#f1f4ef]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="px-5 py-14 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={fetchCrops}
              className="mt-3 text-sm font-semibold text-[#287a3d] underline"
            >
              Try again
            </button>
          </div>
        ) : crops.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <ImageIcon size={32} className="mx-auto text-[#a5b2a4]" />
            <h3 className="mt-3 font-semibold text-[#263b2a]">
              No crops available
            </h3>
            <p className="mt-1 text-sm text-[#879287]">
              Add a crop to get started.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#edf0eb]">
            {crops.map((crop) => (
              <div
                key={crop._id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#edf6ed] text-[#287a3d]">
                    <Sprout size={22} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-semibold text-[#263b2a]">
                      {crop.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#879287]">
                      {crop.category}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-[#788779]">
                      {crop.description}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`px-3 py-1.5 text-[11px] font-bold ${
                      crop.isActive
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {crop.isActive ? "ACTIVE" : "INACTIVE"}
                  </span>

                  <button
                    onClick={() => handleToggleStatus(crop)}
                    disabled={updatingId === crop._id}
                    className="border border-[#dce7d9] px-3 py-2 text-xs font-semibold text-[#426148] hover:border-[#287a3d] hover:text-[#287a3d] disabled:opacity-50"
                  >
                    {updatingId === crop._id
                      ? "Updating..."
                      : crop.isActive
                        ? "Deactivate"
                        : "Activate"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
