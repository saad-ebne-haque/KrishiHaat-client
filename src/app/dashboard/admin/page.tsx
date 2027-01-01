
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Sprout,
  Package,
  Users,
  ReceiptText,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import axiosInstance from "@/lib/axios";

interface DashboardStats {
  crops: number;
  batches: number;
}

const adminLinks = [
  {
    title: "Manage Crops",
    description: "Add crops and manage their availability.",
    href: "/dashboard/admin/crops",
    icon: Sprout,
  },
  {
    title: "All Batches",
    description: "Review harvest batches across the platform.",
    href: "/dashboard/admin/batches",
    icon: Package,
  },
  {
    title: "Manage Users",
    description: "Review users and verify operators.",
    href: "/dashboard/admin/users",
    icon: Users,
  },
  {
    title: "Transactions",
    description: "Monitor payment transactions.",
    href: "/dashboard/admin/transactions",
    icon: ReceiptText,
  },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    crops: 0,
    batches: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [cropResponse, batchResponse] = await Promise.all([
        axiosInstance.get("/crops"),
        axiosInstance.get("/batches/admin/all"),
      ]);

      setStats({
        crops: cropResponse.data.data?.length || 0,
        batches: batchResponse.data.data?.length || 0,
      });
    } catch (err) {
      console.error("Admin dashboard error:", err);
      setError("Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <div className="min-w-0 space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-bold tracking-[2px] text-[#287a3d]">
            ADMIN WORKSPACE
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#1d3523] sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-2 text-sm text-[#788779]">
            Manage the KrishiHaat platform from one place.
          </p>
        </div>

        <button
          onClick={fetchStats}
          disabled={loading}
          className="flex w-fit items-center gap-2 border border-[#dce7d9] bg-white px-4 py-2.5 text-sm font-semibold text-[#426148] hover:border-[#287a3d] disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="border border-red-200 bg-white px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="border border-[#e5ebe2] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#788779]">Registered Crops</p>
            <Sprout size={21} className="text-[#287a3d]" />
          </div>
          <p className="mt-4 text-3xl font-bold text-[#1d3523]">
            {loading ? "—" : stats.crops}
          </p>
          <p className="mt-2 text-xs text-[#879287]">
            Crop records on the platform
          </p>
        </div>

        <div className="border border-[#e5ebe2] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#788779]">Harvest Batches</p>
            <Package size={21} className="text-[#287a3d]" />
          </div>
          <p className="mt-4 text-3xl font-bold text-[#1d3523]">
            {loading ? "—" : stats.batches}
          </p>
          <p className="mt-2 text-xs text-[#879287]">
            Total batches across all statuses
          </p>
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-[#263b2a]">
            Platform Management
          </h2>
          <p className="mt-1 text-sm text-[#879287]">
            Choose an area to manage.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {adminLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="group border border-[#e5ebe2] bg-white p-5 transition-colors hover:border-[#a9c8a9]"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-11 w-11 items-center justify-center bg-[#edf6ed] text-[#287a3d]">
                    <Icon size={21} strokeWidth={1.8} />
                  </div>
                  <ArrowUpRight
                    size={18}
                    className="text-[#9aa69b] transition-colors group-hover:text-[#287a3d]"
                  />
                </div>

                <h3 className="mt-5 font-bold text-[#263b2a]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#788779]">
                  {item.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
