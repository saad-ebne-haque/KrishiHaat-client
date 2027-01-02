
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ShoppingBag,
  Clock3,
  CheckCircle2,
  CreditCard,
  PackageSearch,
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
import { authClient } from "@/lib/auth-client";
import { useToastError } from "@/lib/use-toast-error";

interface Order {
  _id: string;
  quantityKg: number;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
  batchId?: {
    cropId?: {
      name?: string;
      image?: string;
    };
  };
}

interface BuyerStats {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
  monthlyOrders?: Array<{
    month: string;
    orders: number;
  }>;
}

const BuyerDashboard = () => {
  const { data: session } = authClient.useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [statsData, setStatsData] = useState<BuyerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useToastError(error);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const [ordersResponse, statsResponse] = await Promise.all([
          axiosInstance.get("/orders/my-orders"),
          axiosInstance.get("/orders/dashboard/stats"),
        ]);

        setOrders(ordersResponse.data?.data || []);
        setStatsData(statsResponse.data?.data || null);
      } catch {
        setError("Could not load your orders. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const stats = [
    {
      label: "Total Orders",
      value: statsData?.totalOrders || 0,
      icon: ShoppingBag,
    },
    {
      label: "Active Orders",
      value: statsData?.activeOrders || 0,
      icon: Clock3,
    },
    {
      label: "Total KG Purchased",
      value: `${statsData?.totalKgPurchased || 0} KG`,
      icon: CheckCircle2,
    },
    {
      label: "Total Spent",
      icon: CreditCard,
    },
  ];

  const monthlyOrders = statsData?.monthlyOrders ?? [];
  const averageMonthlyOrders = monthlyOrders.length
    ? monthlyOrders.reduce((total, item) => total + item.orders, 0) /
      monthlyOrders.length
    : 0;
  const monthlyOrderChartData = monthlyOrders.map((item) => ({
    month: new Date(item.month).toLocaleDateString("en-BD", {
      month: "short",
      timeZone: "UTC",
    }),
    orders: item.orders,
    average: averageMonthlyOrders,
  }));

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <main className="min-h-[70vh] bg-[#f8faf7] py-10 sm:py-14">
      <div className="container-custom">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-semibold text-[#287a3d]">
              BUYER DASHBOARD
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-[#1d3523] sm:text-3xl">
              Welcome back, {session?.user?.name?.split(" ")[0] || "Buyer"}
            </h1>
            <p className="mt-2 text-sm text-[#68766a]">
              Keep track of your harvest orders and payments.
            </p>
          </div>

          <Link
            href="/batches"
            className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#287a3d] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1d5e2e]"
          >
            Browse Harvest <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="h-28 animate-pulse rounded-xl border border-[#e5ebe2] bg-white"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="border border-[#e5ebe2] bg-white p-5"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <p className="text-sm text-[#68766a]">{stat.label}</p>
                      <Icon size={19} className="text-[#287a3d]" />
                    </div>
                    <p className="text-2xl font-bold text-[#1d3523]">
                      {stat.value}
                    </p>
                  </div>
                );
              })}
            </div>

            <section className="mt-8 border border-[#e5ebe2] bg-white p-5 sm:p-6">
              <div className="mb-3">
                <h2 className="font-bold text-[#1d3523]">
                  Your order activity
                </h2>
                <p className="mt-1 text-xs text-[#879287]">
                  Orders placed per month · last 6 months
                </p>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={monthlyOrderChartData}
                    margin={{ top: 4, right: 12, bottom: 0, left: -18 }}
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
                        name === "Monthly average"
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

            <section className="mt-10">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#1d3523]">
                    Recent Orders
                  </h2>
                  <p className="mt-1 text-sm text-[#68766a]">
                    Your latest harvest purchases.
                  </p>
                </div>

                <Link
                  href="/dashboard/user/orders"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#287a3d] hover:text-[#1d5e2e]"
                >
                  View all <ArrowRight size={15} />
                </Link>
              </div>

              {orders.length === 0 ? (
                <div className="border border-[#e5ebe2] bg-white px-5 py-12 text-center">
                  <PackageSearch
                    size={34}
                    className="mx-auto mb-3 text-[#8b9a8c]"
                  />
                  <h3 className="font-semibold text-[#263b2a]">
                    No orders yet
                  </h3>
                  <p className="mt-2 text-sm text-[#68766a]">
                    Explore available harvest and place your first order.
                  </p>
                  <Link
                    href="/batches"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#287a3d]"
                  >
                    Explore harvest <ArrowRight size={15} />
                  </Link>
                </div>
              ) : (
                <div className="overflow-hidden border border-[#e5ebe2] bg-white">
                  <div className="divide-y divide-[#edf1eb]">
                    {orders.slice(0, 5).map((order) => (
                      <div
                        key={order._id}
                        className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="font-semibold text-[#263b2a]">
                            {order.batchId?.cropId?.name || "Harvest Order"}
                          </p>
                          <p className="mt-1 text-xs text-[#788779]">
                            {order.quantityKg} KG · {formatDate(order.createdAt)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-sm font-bold text-[#263b2a]">
                            ৳{order.totalAmount.toLocaleString()}
                          </span>
                          <span className="rounded-full bg-[#f0f5ed] px-3 py-1 text-xs font-semibold capitalize text-[#287a3d]">
                            {order.orderStatus}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
};

export default BuyerDashboard;
