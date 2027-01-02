"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Package,
  Phone,
  MapPin,
  UserRound,
} from "lucide-react";
import axiosInstance from "@/lib/axios";
import { useToastError } from "@/lib/use-toast-error";

interface BatchOrder {
  _id: string;
  quantityKg: number;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  buyer?: {
    name?: string;
    email?: string;
    phone?: string;
    district?: string;
    address?: string;
  };
}

interface BatchSummary {
  totalOrders: number;
  totalKgSold: number;
  kgLeft: number;
  revenue: number;
}

interface BatchDetails {
  _id: string;
  cropId?: {
    name?: string;
  };
  harvestDate: string;
  location: string;
  totalKg: number;
  availableKg: number;
  soldKg: number;
  pricePerKg: number;
  status: string;
}

const statusStyle = (status: string) => {
  if (["confirmed", "paid", "delivered"].includes(status)) {
    return "bg-green-50 text-green-700";
  }

  if (["pending", "unpaid", "refund_pending"].includes(status)) {
    return "bg-amber-50 text-amber-700";
  }

  if (["failed", "cancelled"].includes(status)) {
    return "bg-red-50 text-red-700";
  }

  if (status === "dispatched") {
    return "bg-blue-50 text-blue-700";
  }

  return "bg-gray-100 text-gray-600";
};

export default function OperatorBatchOrdersPage() {
  const params = useParams<{ id: string }>();
  const batchId = params.id;

  const [batch, setBatch] = useState<BatchDetails | null>(null);
  const [summary, setSummary] = useState<BatchSummary>({
    totalOrders: 0,
    totalKgSold: 0,
    kgLeft: 0,
    revenue: 0,
  });
  const [orders, setOrders] = useState<BatchOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useToastError(error);

  useEffect(() => {
    let active = true;

    const fetchBatchOrders = async () => {
      try {
        const response = await axiosInstance.get(
          `/orders/operator/batch/${batchId}`
        );
        const data = response.data.data;

        if (active) {
          setBatch(data.batch);
          setSummary(
            data.summary || {
              totalOrders: 0,
              totalKgSold: 0,
              kgLeft: data.batch?.availableKg || 0,
              revenue: 0,
            }
          );
          setOrders(Array.isArray(data.orders) ? data.orders : []);
        }
      } catch (err) {
        console.error("Batch orders loading error:", err);
        if (active) {
          setError("Could not load this batch and its buyer orders.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchBatchOrders();

    return () => {
      active = false;
    };
  }, [batchId]);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  if (loading) {
    return (
      <div className="h-72 animate-pulse border border-gray-100 bg-white" />
    );
  }

  if (error) {
    return (
      <div className="border border-red-100 bg-red-50 p-5 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <section className="min-w-0 space-y-7">
      <Link
        href="/dashboard/operator/my-batches"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-green-700"
      >
        <ArrowLeft size={16} />
        Back to my batches
      </Link>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-sm font-medium text-green-700">
            Batch buyer list
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#17251b] sm:text-3xl">
            {batch?.cropId?.name || "Harvest batch"}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-500">
            {batch?.harvestDate && (
              <span className="flex items-center gap-1.5">
                <CalendarDays size={15} />
                Harvest: {formatDate(batch.harvestDate)}
              </span>
            )}
            {batch?.location && (
              <span className="flex items-center gap-1.5">
                <MapPin size={15} />
                {batch.location}
              </span>
            )}
          </p>
        </div>

        <Link
          href="/dashboard/operator/my-batches"
          className="inline-flex items-center gap-2 border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-[#354638] hover:border-green-700"
        >
          Manage batch
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total orders", value: summary.totalOrders },
          { label: "Total KG sold", value: `${summary.totalKgSold} KG` },
          { label: "KG left", value: `${summary.kgLeft} KG` },
          { label: "Revenue", value: `৳${summary.revenue.toLocaleString("en-BD")}` },
        ].map((item) => (
          <div
            key={item.label}
            className="border border-[#e5e9e2] bg-white p-5"
          >
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className="mt-3 text-2xl font-semibold text-[#17251b]">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <section className="border border-[#e5e9e2] bg-white">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-[#17251b]">
              Buyer list
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {orders.length} order(s) found
            </p>
          </div>
          <Package size={20} className="text-green-700" />
        </div>

        {orders.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <UserRound size={34} className="mx-auto text-gray-300" />
            <h3 className="mt-3 font-semibold text-[#17251b]">
              No buyers yet
            </h3>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {orders.map((order) => (
              <article
                key={order._id}
                className="grid gap-4 p-5 sm:grid-cols-[1.4fr_1fr_auto]"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#17251b]">
                    {order.buyer?.name || "Unknown buyer"}
                  </p>
                  <p className="mt-1 break-all text-xs text-gray-500">
                    {order.buyer?.email || "Email unavailable"}
                  </p>
                  {order.buyer?.phone && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                      <Phone size={13} />
                      {order.buyer.phone}
                    </p>
                  )}
                  {order.buyer?.district && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                      <MapPin size={13} />
                      {order.buyer.district}
                    </p>
                  )}
                  {order.buyer?.address && (
                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      {order.buyer.address}
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-xs text-gray-500">Quantity</p>
                  <p className="mt-1 font-semibold text-[#17251b]">
                    {order.quantityKg} KG
                  </p>
                  <p className="mt-3 text-xs text-gray-500">Amount</p>
                  <p className="mt-1 font-semibold text-green-700">
                    ৳{order.totalAmount}
                  </p>
                </div>

                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <span
                    className={`px-2.5 py-1 text-[10px] font-semibold capitalize ${statusStyle(
                      order.orderStatus
                    )}`}
                  >
                    {order.orderStatus}
                  </span>
                  <span
                    className={`px-2.5 py-1 text-[10px] font-semibold capitalize ${statusStyle(
                      order.paymentStatus
                    )}`}
                  >
                    {order.paymentStatus}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
