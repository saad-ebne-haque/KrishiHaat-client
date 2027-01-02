"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  PackageSearch,
  ShoppingBag,
  Sprout,
} from "lucide-react";
import Image from "next/image";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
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
  cropName?: string;
  harvestDate?: string;
  batchId?: {
    cropName?: string;
    title?: string;
    harvestDate?: string;
    location?: string;
    cropId?: {
      name?: string;
      image?: string;
      category?: string;
    };
  };
}

interface BuyerStats {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
}

const categoryColors = ["#ad6a2e", "#e5a500", "#1685b9", "#8460af", "#4b8246"];

const formatCurrency = (amount: number) =>
  `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;

const getCropName = (order: Order) =>
  order.cropName ||
  order.batchId?.cropName ||
  order.batchId?.cropId?.name ||
  order.batchId?.title ||
  "Harvest batch";

const getHarvestDate = (order: Order) =>
  order.batchId?.harvestDate || order.harvestDate;

const BuyerDashboard = () => {
  const { data: session } = authClient.useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [statsData, setStatsData] = useState<BuyerStats | null>(null);
  const [currentTime, setCurrentTime] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useToastError(error);

  useEffect(() => {
    let active = true;

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [ordersResponse, statsResponse] = await Promise.all([
          axiosInstance.get("/orders/my-orders"),
          axiosInstance.get("/orders/dashboard/stats"),
        ]);

        if (!active) return;
        setCurrentTime(Date.now());
        setOrders(
          Array.isArray(ordersResponse.data?.data)
            ? ordersResponse.data.data
            : []
        );
        setStatsData(statsResponse.data?.data || null);
      } catch {
        if (active) setError("Could not load your orders. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDashboard();
    return () => {
      active = false;
    };
  }, []);

  const monthlySpending = useMemo(() => {
    const now = new Date();
    const monthKeys: string[] = [];
    const spendingByMonth = new Map<string, number>();

    for (let offset = 5; offset >= 0; offset -= 1) {
      const month = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const key = `${month.getFullYear()}-${month.getMonth()}`;
      monthKeys.push(key);
      spendingByMonth.set(key, 0);
    }

    for (const order of orders) {
      if (order.paymentStatus !== "paid") continue;
      const createdAt = new Date(order.createdAt);
      const key = `${createdAt.getFullYear()}-${createdAt.getMonth()}`;
      if (spendingByMonth.has(key)) {
        spendingByMonth.set(
          key,
          (spendingByMonth.get(key) || 0) + order.totalAmount
        );
      }
    }

    return monthKeys.map((key) => {
      const [year, month] = key.split("-").map(Number);
      return {
        month: new Date(year, month).toLocaleDateString("en-BD", {
          month: "short",
        }),
        amount: spendingByMonth.get(key) || 0,
      };
    });
  }, [orders]);

  const categorySpending = useMemo(() => {
    const totals = new Map<string, number>();
    for (const order of orders) {
      if (order.paymentStatus !== "paid") continue;
      const category = order.batchId?.cropId?.category || "Other";
      totals.set(category, (totals.get(category) || 0) + order.totalAmount);
    }

    return [...totals.entries()]
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [orders]);

  const ordersByStatus = useMemo(() => {
    const statuses = [
      { key: "pending", label: "Pending", color: "#e3a000" },
      { key: "confirmed", label: "Confirmed", color: "#2388b5" },
      { key: "dispatched", label: "Dispatched", color: "#397746" },
      { key: "delivered", label: "Delivered", color: "#929b8d" },
      { key: "cancelled", label: "Cancelled", color: "#bf4538" },
      { key: "failed", label: "Failed", color: "#8d62aa" },
    ];

    return statuses.map((status) => ({
      ...status,
      count: orders.filter((order) => order.orderStatus === status.key).length,
    }));
  }, [orders]);

  const nextHarvest = useMemo(() => {
    if (currentTime === null) return undefined;
    return orders
      .filter(
        (order) =>
          order.paymentStatus === "paid" &&
          !["cancelled", "failed"].includes(order.orderStatus) &&
          getHarvestDate(order) &&
          new Date(getHarvestDate(order) as string).getTime() > currentTime
      )
      .sort(
        (a, b) =>
          new Date(getHarvestDate(a) as string).getTime() -
          new Date(getHarvestDate(b) as string).getTime()
      )[0];
  }, [orders, currentTime]);

  const activeOrders = orders
    .filter((order) =>
      ["confirmed", "dispatched"].includes(order.orderStatus)
    )
    .slice(0, 3);
  const totalStatusOrders = ordersByStatus.reduce(
    (total, status) => total + status.count,
    0
  );

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const firstName = session?.user?.name?.split(" ")[0] || "there";

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <main className="mx-auto max-w-[920px]">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[1.8px] text-[#3d7040]">
            Your harvest overview
          </p>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#203525] sm:text-[34px]">
            {greeting}, {firstName}
          </h1>
          <p className="mt-1.5 text-sm text-[#737d70]">
            Your pre-orders, spending and upcoming harvests.
          </p>
        </div>
        <Link
          href="/batches"
          className="inline-flex w-fit items-center gap-2 rounded-full bg-[#2c6031] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#214c27]"
        >
          Browse harvests <ArrowRight size={15} />
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-[104px] animate-pulse rounded-[20px] border border-[#dfe4d7] bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        >
          {error}
        </div>
      ) : (
        <>
          <section
            aria-label="Order summary"
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            {[
              {
                label: "Total orders",
                value: statsData?.totalOrders || 0,
              },
              {
                label: "Active orders",
                value: statsData?.activeOrders || 0,
                note: "Confirmed or dispatched",
              },
              {
                label: "Total kg purchased",
                value: `${statsData?.totalKgPurchased || 0} kg`,
              },
            ].map((stat) => (
              <article
                key={stat.label}
                className="min-h-[104px] rounded-[20px] border border-[#dfe4d7] bg-white px-5 py-4"
              >
                <p className="text-[11px] text-[#778174]">{stat.label}</p>
                <p className="mt-1.5 font-serif text-[26px] font-semibold leading-none text-[#1e3321]">
                  {stat.value}
                </p>
                {stat.note && (
                  <p className="mt-2 text-[9px] text-[#829080]">{stat.note}</p>
                )}
              </article>
            ))}
            <article className="min-h-[104px] rounded-[20px] bg-[#2c6031] px-5 py-4 text-white">
              <p className="text-[11px] text-white/75">Total spent</p>
              <p className="mt-1.5 font-serif text-[26px] font-semibold leading-none text-[#f4b400]">
                {formatCurrency(statsData?.totalSpent || 0)}
              </p>
              <p className="mt-2 text-[9px] text-white/65">Paid orders</p>
            </article>
          </section>

          <section className="mt-4 flex min-h-[78px] items-center gap-4 rounded-[20px] border border-[#dfe4d7] bg-white px-4 py-3 sm:px-5">
            <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#faedc8] text-[#8a5b2a]">
              {nextHarvest?.batchId?.cropId?.image ? (
                <Image
                  src={nextHarvest.batchId.cropId.image}
                  alt=""
                  width={64}
                  height={56}
                  unoptimized
                  className="h-full w-full rounded-2xl object-cover"
                />
              ) : (
                <Sprout size={27} strokeWidth={1.6} />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold text-[#3d7040]">
                Next harvest
              </p>
              <h2 className="truncate font-serif text-base font-semibold text-[#263827]">
                {nextHarvest ? getCropName(nextHarvest) : "Your next harvest"}
              </h2>
              <p className="truncate text-[10px] text-[#788174]">
                {nextHarvest
                  ? `${nextHarvest.quantityKg} kg${
                      nextHarvest.batchId?.location
                        ? ` · ${nextHarvest.batchId.location}`
                        : ""
                    } · harvest on ${formatDate(getHarvestDate(nextHarvest) as string)}`
                  : "A paid upcoming order will appear here."}
              </p>
            </div>
            {nextHarvest && (
              <div className="hidden min-w-[58px] rounded-2xl border border-[#f4e7c1] bg-[#fff9e9] px-2 py-1.5 text-center sm:block">
                <p className="font-serif text-xl font-semibold leading-none text-[#946700]">
                  {Math.max(
                    0,
                    Math.ceil(
                      (new Date(getHarvestDate(nextHarvest) as string).getTime() -
                        (currentTime ?? 0)) /
                        86_400_000
                    )
                  )}
                </p>
                <p className="mt-1 text-[8px] text-[#8b8066]">days to go</p>
              </div>
            )}
          </section>

          <section className="mt-4 grid gap-4 lg:grid-cols-[1.45fr_1fr]">
            <article className="min-h-[230px] rounded-[20px] border border-[#dfe4d7] bg-white p-4 sm:p-5">
              <h2 className="font-serif text-lg font-semibold text-[#263827]">
                Monthly spending
              </h2>
              <p className="mt-0.5 text-[10px] text-[#7d877a]">
                Paid pre-orders · last 6 months
              </p>
              <div className="mt-3 h-[165px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlySpending}
                    margin={{ top: 4, right: 8, bottom: 0, left: -18 }}
                  >
                    <CartesianGrid
                      vertical={false}
                      stroke="#e9ede4"
                      strokeDasharray="3 3"
                    />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#7d877a", fontSize: 9 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#7d877a", fontSize: 9 }}
                      tickFormatter={(value: number) =>
                        value >= 1000 ? `৳${Math.round(value / 1000)}k` : `৳${value}`
                      }
                    />
                    <Tooltip
                      cursor={{ fill: "#f5f7f1" }}
                      contentStyle={{
                        borderColor: "#e5e9df",
                        borderRadius: 12,
                        fontSize: 11,
                      }}
                      formatter={(value) => [formatCurrency(Number(value)), "Spent"]}
                    />
                    <Bar
                      dataKey="amount"
                      fill="#397b3c"
                      maxBarSize={26}
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="min-h-[230px] rounded-[20px] border border-[#dfe4d7] bg-white p-4 sm:p-5">
              <h2 className="font-serif text-lg font-semibold text-[#263827]">
                Spending by category
              </h2>
              <p className="mt-0.5 text-[10px] text-[#7d877a]">
                Paid orders · tap a slice to see amount
              </p>
              {categorySpending.length ? (
                <div className="mt-2 grid grid-cols-[minmax(125px,0.9fr)_1fr] items-center gap-1">
                  <div className="relative h-[155px] min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categorySpending}
                          dataKey="amount"
                          nameKey="category"
                          innerRadius={43}
                          outerRadius={67}
                          paddingAngle={2}
                          stroke="none"
                        >
                          {categorySpending.map((entry, index) => (
                            <Cell
                              key={entry.category}
                              fill={categoryColors[index % categoryColors.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => formatCurrency(Number(value))}
                          contentStyle={{
                            borderColor: "#e5e9df",
                            borderRadius: 12,
                            fontSize: 11,
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-serif text-sm font-semibold text-[#263827]">
                        {formatCurrency(statsData?.totalSpent || 0)}
                      </span>
                      <span className="text-[8px] text-[#7d877a]">total spent</span>
                    </div>
                  </div>
                  <ul className="space-y-2">
                    {categorySpending.slice(0, 5).map((entry, index) => (
                      <li
                        key={entry.category}
                        className="flex min-w-0 items-center gap-1.5 text-[9px]"
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-sm"
                          style={{
                            backgroundColor:
                              categoryColors[index % categoryColors.length],
                          }}
                        />
                        <span className="min-w-0 flex-1 truncate text-[#566254]">
                          {entry.category}
                        </span>
                        <span className="shrink-0 font-semibold text-[#354335]">
                          {formatCurrency(entry.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="flex h-[165px] items-center justify-center text-center text-xs text-[#7d877a]">
                  Paid order categories will appear here.
                </div>
              )}
            </article>
          </section>

          <section className="mt-4 grid gap-4 lg:grid-cols-2">
            <article className="rounded-[20px] border border-[#dfe4d7] bg-white p-4 sm:p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[#263827]">
                    Orders by status
                  </h2>
                  <p className="mt-0.5 text-[10px] text-[#7d877a]">
                    {totalStatusOrders} orders in total
                  </p>
                </div>
                <Link
                  href="/dashboard/user/orders"
                  className="text-[10px] font-semibold text-[#397b3c] hover:underline"
                >
                  All orders
                </Link>
              </div>
              <div
                className="mt-4 flex h-3 overflow-hidden rounded-full bg-[#edf0e8]"
                role="img"
                aria-label="Order status distribution"
              >
                {ordersByStatus
                  .filter((status) => status.count > 0)
                  .map((status) => (
                    <span
                      key={status.key}
                      title={`${status.label}: ${status.count}`}
                      style={{
                        width: `${(status.count / Math.max(totalStatusOrders, 1)) * 100}%`,
                        backgroundColor: status.color,
                      }}
                    />
                  ))}
              </div>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2">
                {ordersByStatus
                  .filter((status) => status.count > 0)
                  .map((status) => (
                    <li
                      key={status.key}
                      className="flex items-center gap-2 text-[10px] text-[#586456]"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: status.color }}
                      />
                      <span className="flex-1">{status.label}</span>
                      <span className="font-semibold">{status.count}</span>
                    </li>
                  ))}
                {totalStatusOrders === 0 && (
                  <li className="col-span-2 py-2 text-center text-xs text-[#7d877a]">
                    Place an order to see its progress here.
                  </li>
                )}
              </ul>
            </article>

            <article className="rounded-[20px] border border-[#dfe4d7] bg-white p-4 sm:p-5">
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[#263827]">
                    On the way to you
                  </h2>
                  <p className="mt-0.5 text-[10px] text-[#7d877a]">
                    Confirmed and dispatched harvests
                  </p>
                </div>
                <Link
                  href="/dashboard/user/orders"
                  className="text-[10px] font-semibold text-[#397b3c] hover:underline"
                >
                  All orders
                </Link>
              </div>
              {activeOrders.length ? (
                <ul className="divide-y divide-[#edf0e8]">
                  {activeOrders.map((order) => (
                    <li
                      key={order._id}
                      className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eff4e9] text-[#46764a]">
                        {order.orderStatus === "dispatched" ? (
                          <Check size={17} />
                        ) : (
                          <Clock3 size={17} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#354335]">
                          {getCropName(order)}
                        </p>
                        <p className="mt-0.5 text-[9px] capitalize text-[#7d877a]">
                          {order.quantityKg} kg · {order.orderStatus}
                        </p>
                      </div>
                      <CalendarDays size={14} className="shrink-0 text-[#98a18f]" />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex min-h-[94px] flex-col items-center justify-center text-center">
                  <PackageSearch size={22} className="mb-1.5 text-[#98a18f]" />
                  <p className="text-[11px] text-[#7d877a]">
                    No harvest is on the way just yet.
                  </p>
                </div>
              )}
            </article>
          </section>

          {orders.length === 0 && (
            <Link
              href="/batches"
              className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[#cdd8c9] bg-white/70 px-5 py-4 text-xs font-semibold text-[#397b3c] hover:bg-white"
            >
              <ShoppingBag size={15} />
              Find your first harvest
              <ArrowRight size={14} />
            </Link>
          )}

        </>
      )}
    </main>
  );
};

export default BuyerDashboard;
