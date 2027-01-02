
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
  ClipboardCheck,
} from "lucide-react";
import {
  Bar,
  BarChart,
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

interface DashboardStats {
  users: {
    total: number;
    operators: number;
  };
  crops: {
    total: number;
  };
  batches: {
    total: number;
    open: number;
    pendingApproval: number;
  };
  orders: {
    total: number;
    pending: number;
    paid: number;
  };
  payments: {
    total: number;
    successful: number;
    failed: number;
  };
  totalRevenue: number;
  monthlyOrders: Array<{
    month: number;
    orders: number;
  }>;
  hourlyOrders: Array<{
    hour: string;
    orders: number;
  }>;
  revenueByCategory: Array<{
    category: string;
    revenue: number;
    orders: number;
  }>;
}

const getAdminStats = async () => {
  const response = await axiosInstance.get("/admin/stats");
  return (response.data.data as DashboardStats) || null;
};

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
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useToastError(error);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.get("/admin/stats");

      setStats(response.data.data);
    } catch (err) {
      console.error("Admin dashboard error:", err);
      setError("Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getAdminStats()
      .then((result) => {
        if (active) setStats(result);
      })
      .catch((err) => {
        console.error("Admin dashboard error:", err);
        if (active) setError("Unable to load dashboard statistics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const statCards = [
    {
      label: "Registered Crops",
      value: stats?.crops.total ?? 0,
      description: "Crop records on the platform",
      icon: Sprout,
    },
    {
      label: "Harvest Batches",
      value: stats?.batches.total ?? 0,
      description: "Total batches across all statuses",
      icon: Package,
    },
    {
      label: "Registered Users",
      value: stats?.users.total ?? 0,
      description: `${stats?.users.operators ?? 0} operators`,
      icon: Users,
    },
    {
      label: "Total Orders",
      value: stats?.orders.total ?? 0,
      description: `${stats?.orders.paid ?? 0} paid orders`,
      icon: ReceiptText,
    },
  ];

  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const monthlyOrderData = monthNames.map((month, index) => ({
    month,
    orders:
      stats?.monthlyOrders.find((item) => item.month === index + 1)?.orders ??
      0,
  }));

  const hourlyOrderData = stats?.hourlyOrders ?? [];
  const hourlyOrderAverage = hourlyOrderData.length
    ? hourlyOrderData.reduce((total, item) => total + item.orders, 0) /
      hourlyOrderData.length
    : 0;
  const hourlyOrderChartData = hourlyOrderData.map((item) => ({
    time: new Date(item.hour).toLocaleTimeString("en-BD", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }),
    orders: item.orders,
    average: hourlyOrderAverage,
  }));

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
        <p
          role="alert"
          className="border border-red-200 bg-white px-4 py-3 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      <section className="border border-[#e5ebe2] bg-white p-5 sm:p-6">
        <div className="mb-3">
          <h2 className="font-bold text-[#263b2a]">
            Orders in the last 24 hours
          </h2>
          <p className="mt-1 text-xs text-[#879287]">
            Hourly order volume and average across the platform
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={hourlyOrderChartData}
              margin={{ top: 4, right: 12, bottom: 0, left: -18 }}
            >
              <CartesianGrid
                vertical={false}
                stroke="#e5ebe2"
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey="time"
                interval={3}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#879287", fontSize: 10 }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#879287", fontSize: 10 }}
              />
              <Tooltip
                cursor={{ stroke: "#dce7d9" }}
                contentStyle={{
                  borderColor: "#e5ebe2",
                  borderRadius: 0,
                  fontSize: 12,
                }}
                formatter={(value, name) => [
                  name === "Hourly average"
                    ? Number(value).toFixed(1)
                    : Number(value).toLocaleString("en-BD"),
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
                dataKey="orders"
                name="Orders"
                stroke="#1b9cf0"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="average"
                name="Hourly average"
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

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="border border-[#e5ebe2] bg-white p-5 sm:p-6"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#788779]">{item.label}</p>
                <Icon size={21} className="text-[#287a3d]" />
              </div>
              <p className="mt-4 text-3xl font-bold text-[#1d3523]">
                {loading ? "—" : item.value}
              </p>
              <p className="mt-2 text-xs text-[#879287]">
                {item.description}
              </p>
            </div>
          );
        })}
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-[#263b2a]">
            Batch Approval Overview
          </h2>
          <p className="mt-1 text-sm text-[#879287]">
            Monitor submitted harvest batches and review pending requests.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="border border-[#e5ebe2] bg-white p-5">
            <p className="text-sm text-[#788779]">Open Batches</p>
            <p className="mt-3 text-2xl font-bold text-[#1d3523]">
              {loading ? "—" : stats?.batches.open ?? 0}
            </p>
          </div>

          <div className="border border-amber-200 bg-white p-5">
            <p className="text-sm text-amber-700">Pending Approval</p>
            <p className="mt-3 text-2xl font-bold text-amber-700">
              {loading ? "—" : stats?.batches.pendingApproval ?? 0}
            </p>
          </div>

          <div className="border border-[#e5ebe2] bg-white p-5">
            <p className="text-sm text-[#788779]">Successful Payments</p>
            <p className="mt-3 text-2xl font-bold text-[#1d3523]">
              {loading ? "—" : stats?.payments.successful ?? 0}
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/admin/batches"
          className="mt-4 inline-flex items-center gap-2 bg-[#287a3d] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1d5e2e]"
        >
          <ClipboardCheck size={17} />
          Review batches
          <ArrowUpRight size={16} />
        </Link>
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

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="border border-[#e5ebe2] bg-white p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="font-bold text-[#263b2a]">
              Orders by Month
            </h2>
            <p className="mt-1 text-xs text-[#879287]">
              Current year order volume
            </p>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyOrderData}
                margin={{ top: 4, right: 4, bottom: 0, left: -20 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#e5ebe2"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#879287", fontSize: 10 }}
                  interval={0}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#879287", fontSize: 10 }}
                />
                <Tooltip
                  cursor={{ fill: "#f4f7f2" }}
                  contentStyle={{
                    borderColor: "#e5ebe2",
                    borderRadius: 0,
                    fontSize: 12,
                  }}
                  formatter={(value) => [
                    `${Number(value).toLocaleString("en-BD")} orders`,
                    "Orders",
                  ]}
                />
                <Bar
                  dataKey="orders"
                  fill="#287a3d"
                  maxBarSize={24}
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-[#e5ebe2] bg-white p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="font-bold text-[#263b2a]">
              Revenue by Crop Category
            </h2>
            <p className="mt-1 text-xs text-[#879287]">
              Successful paid orders
            </p>
          </div>

          {stats?.revenueByCategory.length ? (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.revenueByCategory}
                  layout="vertical"
                  margin={{ top: 4, right: 12, bottom: 0, left: 0 }}
                >
                  <CartesianGrid
                    horizontal={false}
                    stroke="#e5ebe2"
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#879287", fontSize: 10 }}
                    tickFormatter={(value: number) =>
                      `৳${value.toLocaleString("en-BD")}`
                    }
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={92}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#263b2a", fontSize: 11 }}
                  />
                  <Tooltip
                    cursor={{ fill: "#f4f7f2" }}
                    contentStyle={{
                      borderColor: "#e5ebe2",
                      borderRadius: 0,
                      fontSize: 12,
                    }}
                    formatter={(value) => [
                      `৳${Number(value).toLocaleString("en-BD")}`,
                      "Revenue",
                    ]}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="#287a3d"
                    maxBarSize={22}
                    radius={[0, 3, 3, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-[#879287]">
              No revenue data available.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
