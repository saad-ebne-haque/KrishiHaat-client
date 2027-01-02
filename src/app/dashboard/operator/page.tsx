
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  ClipboardList,
  PackageCheck,
  Plus,
  UserRound,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import axiosInstance from "@/lib/axios";
import { useToastError } from "@/lib/use-toast-error";

interface Batch {
  _id: string;
  totalKg: number;
  availableKg: number;
  soldKg: number;
  status: string;
  cropId?: {
    name: string;
  };
}

interface Order {
  _id: string;
  quantityKg: number;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  buyer?: {
    name: string;
    email: string;
  };
  batchId?: {
    cropId?: {
      name: string;
    };
  };
}

interface OperatorStats {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
  paidOrders: number;
  monthlyRevenue?: Array<{
    month: string;
    revenue: number;
  }>;
}

const getOperatorDashboardData = async () => {
  const [batchResponse, orderResponse, statsResponse] = await Promise.all([
    axiosInstance.get("/batches/operator/my-batches"),
    axiosInstance.get("/orders/operator/buyers"),
    axiosInstance.get("/batches/operator/dashboard/stats"),
  ]);

  return {
    batches: Array.isArray(batchResponse.data.data)
      ? batchResponse.data.data
      : [],
    orders: Array.isArray(orderResponse.data.data)
      ? orderResponse.data.data
      : [],
    stats:
      (statsResponse.data?.data as OperatorStats) || null,
  };
};

export default function OperatorDashboardPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [statsData, setStatsData] = useState<OperatorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useToastError(error);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [batchResponse, orderResponse, statsResponse] = await Promise.all([
        axiosInstance.get("/batches/operator/my-batches"),
        axiosInstance.get("/orders/operator/buyers"),
        axiosInstance.get("/batches/operator/dashboard/stats"),
      ]);

      setBatches(
        Array.isArray(batchResponse.data.data)
          ? batchResponse.data.data
          : []
      );

      setOrders(
        Array.isArray(orderResponse.data.data)
          ? orderResponse.data.data
          : []
      );
      setStatsData(statsResponse.data?.data || null);
    } catch (err) {
      console.error("Operator dashboard error:", err);
      setError("Could not load dashboard information.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getOperatorDashboardData()
      .then((result) => {
        if (active) {
          setBatches(result.batches);
          setOrders(result.orders);
          setStatsData(result.stats);
        }
      })
      .catch((err) => {
        console.error("Operator dashboard error:", err);
        if (active) setError("Could not load dashboard information.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = [
    {
      label: "Total batches",
      value: statsData?.totalBatches || 0,
      icon: Boxes,
    },
    {
      label: "Active batches",
      value: statsData?.openBatches || 0,
      icon: PackageCheck,
    },
    {
      label: "Sold harvest",
      value: `${statsData?.totalKgSold || 0} KG`,
      icon: ClipboardList,
    },
    {
      label: "Total Revenue",
      value: `৳${statsData?.totalRevenue || 0}`,
      icon: PackageCheck,
    },
  ];

  const monthlyRevenue = statsData?.monthlyRevenue ?? [];
  const averageMonthlyRevenue = monthlyRevenue.length
    ? monthlyRevenue.reduce((total, item) => total + item.revenue, 0) /
      monthlyRevenue.length
    : 0;
  const monthlyRevenueChartData = monthlyRevenue.map((item) => ({
    month: new Date(item.month).toLocaleDateString("en-BD", {
      month: "short",
      timeZone: "UTC",
    }),
    revenue: item.revenue,
    average: averageMonthlyRevenue,
  }));

  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
      case "delivered":
      case "confirmed":
        return "bg-green-50 text-green-700";

      case "pending":
      case "unpaid":
        return "bg-amber-50 text-amber-700";

      case "failed":
      case "cancelled":
        return "bg-red-50 text-red-700";

      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <section className="min-w-0">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-medium text-green-700">
            Operator workspace
          </p>

          <h1 className="text-2xl font-semibold tracking-tight text-[#17251b] sm:text-3xl">
            Dashboard overview
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your harvest batches and keep track of buyer orders.
          </p>
        </div>

        <Link
          href="/dashboard/operator/add-batch"
          className="inline-flex items-center justify-center gap-2 bg-[#287a3d] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1d5e2e]"
        >
          <Plus size={17} />
          Add new batch
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse border border-gray-100 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <div className="border border-red-100 bg-red-50 p-5 text-sm text-red-700">
          {error}
          <button
            onClick={fetchDashboard}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          {/* Statistics */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="border border-[#e5e9e2] bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">
                      {stat.label}
                    </p>
                    <Icon size={19} className="text-green-700" />
                  </div>

                  <p className="mt-4 text-2xl font-semibold text-[#17251b]">
                    {stat.value}
                  </p>
                </div>
              );
            })}
          </div>

          <section className="mt-8 border border-[#e5e9e2] bg-white p-5 sm:p-6">
            <div className="mb-3">
              <h2 className="font-semibold text-[#17251b]">
                Monthly sales revenue
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Paid orders · last 6 months
              </p>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={monthlyRevenueChartData}
                  margin={{ top: 4, right: 12, bottom: 0, left: 4 }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="#e5e9e2"
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#788779", fontSize: 10 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#788779", fontSize: 10 }}
                    tickFormatter={(value: number) =>
                      `৳${value.toLocaleString("en-BD")}`
                    }
                  />
                  <Tooltip
                    cursor={{ stroke: "#dce7d9" }}
                    contentStyle={{
                      borderColor: "#e5e9e2",
                      borderRadius: 0,
                      fontSize: 12,
                    }}
                    formatter={(value, name) => [
                      `৳${Number(value).toLocaleString("en-BD", {
                        maximumFractionDigits: 1,
                      })}`,
                      name,
                    ]}
                  />
                  <Legend
                    align="right"
                    verticalAlign="top"
                    height={28}
                    iconType="plainline"
                    wrapperStyle={{ fontSize: 11 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#287a3d"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="average"
                    name="Monthly average"
                    stroke="#9aa7ad"
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                    dot={false}
                    activeDot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Recent Batches */}
          <div className="mt-8 grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
            <div className="min-w-0 border border-[#e5e9e2] bg-white">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                <h2 className="font-semibold text-[#17251b]">
                  Recent batches
                </h2>

                <Link
                  href="/dashboard/operator/my-batches"
                  className="inline-flex items-center gap-1 text-sm font-medium text-green-700 hover:text-green-800"
                >
                  View all <ArrowRight size={15} />
                </Link>
              </div>

              {batches.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-gray-500">
                  You have not created any batches yet.
                </p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {batches.slice(0, 5).map((batch) => (
                    <div
                      key={batch._id}
                      className="flex items-center justify-between gap-4 px-5 py-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#17251b]">
                          {batch.cropId?.name || "Crop"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {batch.soldKg} KG sold · {batch.availableKg} KG
                          available
                        </p>
                      </div>

                      <span className="shrink-0 bg-green-50 px-2.5 py-1 text-xs font-medium capitalize text-green-700">
                        {batch.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Buyer Orders */}
            <div className="min-w-0 border border-[#e5e9e2] bg-white">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                <h2 className="font-semibold text-[#17251b]">
                  Recent buyer orders
                </h2>

                <span className="text-xs text-gray-500">
                  {orders.length} orders
                </span>
              </div>

              {orders.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <UserRound
                    size={28}
                    className="mx-auto text-gray-300"
                  />
                  <p className="mt-3 text-sm text-gray-500">
                    No buyer orders yet.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {orders.slice(0, 5).map((order) => (
                    <div key={order._id} className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#edf5eb] text-[#287a3d]">
                          <UserRound size={17} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#17251b]">
                            {order.buyer?.name || "Unknown buyer"}
                          </p>

                          <p className="mt-1 truncate text-xs text-gray-500">
                            {order.buyer?.email || "Email unavailable"}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 border-t border-gray-100 pt-3">
                        <p className="text-sm font-medium text-[#17251b]">
                          {order.batchId?.cropId?.name || "Crop order"}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs text-gray-500">
                            {order.quantityKg} KG
                          </span>

                          <span className="text-sm font-semibold text-[#287a3d]">
                            ৳{order.totalAmount}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <span
                            className={`px-2 py-1 text-[10px] font-semibold capitalize ${getStatusStyle(
                              order.orderStatus
                            )}`}
                          >
                            {order.orderStatus}
                          </span>

                          <span
                            className={`px-2 py-1 text-[10px] font-semibold capitalize ${getStatusStyle(
                              order.paymentStatus
                            )}`}
                          >
                            {order.paymentStatus}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
