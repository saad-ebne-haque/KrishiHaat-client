
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CreditCard,
  PackageSearch,
  RefreshCw,
} from "lucide-react";
import axiosInstance from "@/lib/axios";
import { useToastError } from "@/lib/use-toast-error";

interface Order {
  _id: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
  batchId?: {
    cropId?: {
      name?: string;
      image?: string;
    };
    location?: string;
    harvestDate?: string;
  };
}

const getBuyerOrders = async (status: string) => {
  const response = await axiosInstance.get("/orders/my-orders", {
    params: {
      status: status === "all" ? undefined : status,
    },
  });

  return Array.isArray(response.data?.data)
    ? response.data.data
    : [];
};

const BuyerOrdersPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useToastError(error);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [status, setStatus] = useState(
    searchParams.get("status") || "all"
  );

  const statusOptions = [
    { value: "all", label: "All" },
    { value: "confirmed", label: "Confirmed" },
    { value: "dispatched", label: "Dispatched" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
    { value: "failed", label: "Failed" },
  ];

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.get("/orders/my-orders", {
        params: {
          status: status === "all" ? undefined : status,
        },
      });
      setOrders(response.data?.data || []);
    } catch {
      setError("Could not load your orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    getBuyerOrders(status)
      .then((result) => {
        if (active) setOrders(result);
      })
      .catch(() => {
        if (active) setError("Could not load your orders. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [status]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (status !== "all") params.set("status", status);

    const query = params.toString();
    router.replace(
      query
        ? `/dashboard/user/orders?${query}`
        : "/dashboard/user/orders",
      { scroll: false }
    );
  }, [status, router]);

  const handlePayment = async (orderId: string) => {
    try {
      setPayingId(orderId);

      const response = await axiosInstance.post("/payments/initiate", {
        orderId,
      });

      const paymentUrl = response.data?.data?.paymentUrl;

      if (!paymentUrl) {
        throw new Error("Payment gateway URL was not received.");
      }

      window.location.assign(paymentUrl);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not initialize payment. Please try again.";

      setError(message);
      setPayingId(null);
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const statusStyle = (status: string) => {
    switch (status) {
      case "confirmed":
      case "delivered":
      case "paid":
        return "bg-[#edf6ed] text-[#287a3d]";
      case "pending":
      case "unpaid":
        return "bg-amber-50 text-amber-700";
      case "failed":
      case "cancelled":
        return "bg-red-50 text-red-700";
      case "dispatched":
        return "bg-blue-50 text-blue-700";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <main className="min-h-[70vh] bg-[#f8faf7] py-10 sm:py-14">
      <div className="container-custom">
        <Link
          href="/dashboard/user"
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-[#68766a] hover:text-[#287a3d]"
        >
          <ArrowLeft size={16} /> Dashboard
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-sm font-semibold text-[#287a3d]">
              YOUR ACCOUNT
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-[#1d3523] sm:text-3xl">
              Order History
            </h1>
            <p className="mt-2 text-sm text-[#68766a]">
              View your orders, payment status and harvest details.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="inline-flex w-fit items-center gap-2 border border-[#dce5d9] bg-white px-4 py-2.5 text-sm font-semibold text-[#354638] hover:border-[#287a3d] disabled:opacity-50"
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {statusOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setStatus(option.value)}
              className={`border px-3 py-2 text-xs font-semibold transition ${
                status === option.value
                  ? "border-[#287a3d] bg-[#287a3d] text-white"
                  : "border-[#dce5d9] bg-white text-[#68766a] hover:border-[#287a3d]"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-6 flex flex-col justify-between gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center">
            <p>{error}</p>
            <button
              onClick={fetchOrders}
              className="font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-44 animate-pulse border border-[#e5ebe2] bg-white"
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="border border-[#e5ebe2] bg-white px-5 py-14 text-center">
            <PackageSearch
              size={38}
              className="mx-auto mb-4 text-[#8b9a8c]"
            />
            <h2 className="text-lg font-bold text-[#263b2a]">
              No orders found
            </h2>
            <p className="mt-2 text-sm text-[#68766a]">
              You have not placed any harvest orders yet.
            </p>
            <Link
              href="/batches"
              className="mt-6 inline-flex items-center gap-2 bg-[#287a3d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1d5e2e]"
            >
              Browse Harvest <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <article
                key={order._id}
                className="border border-[#e5ebe2] bg-white p-5 sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-[#edf1eb] pb-4 sm:flex-row sm:items-start">
                  <div>
                    <p className="text-xs font-medium text-[#788779]">
                      ORDER ID
                    </p>
                    <p className="mt-1 break-all text-sm font-semibold text-[#263b2a]">
                      {order._id}
                    </p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-[#788779]">
                      <CalendarDays size={14} />
                      Placed on {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(order.orderStatus)}`}
                    >
                      {order.orderStatus}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(order.paymentStatus)}`}
                    >
                      Payment: {order.paymentStatus}
                    </span>
                  </div>
                </div>

                <div className="grid gap-5 py-5 sm:grid-cols-[1fr_auto] sm:items-center">
                  <div>
                    <h2 className="text-lg font-bold text-[#263b2a]">
                      {order.batchId?.cropId?.name || "Harvest"}
                    </h2>
                    <p className="mt-1 text-sm text-[#68766a]">
                      {order.batchId?.location || "Location unavailable"}
                    </p>
                    {order.batchId?.harvestDate && (
                      <p className="mt-2 text-xs text-[#788779]">
                        Harvest date: {formatDate(order.batchId.harvestDate)}
                      </p>
                    )}
                  </div>

                  <div className="sm:text-right">
                    <p className="text-xs text-[#788779]">Order quantity</p>
                    <p className="mt-1 text-xl font-bold text-[#1d3523]">
                      {order.quantityKg} KG
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4 border-t border-[#edf1eb] pt-4 sm:flex-row sm:items-center">
                  <div className="space-y-1 text-sm">
                    <p className="text-[#68766a]">
                      ৳{order.pricePerKg} × {order.quantityKg} KG
                      <span className="float-right ml-8 font-medium text-[#354638]">
                        ৳{order.pricePerKg * order.quantityKg}
                      </span>
                    </p>
                    <p className="text-[#68766a]">
                      Delivery charge
                      <span className="float-right ml-8 font-medium text-[#354638]">
                        ৳{order.deliveryCharge}
                      </span>
                    </p>
                    <p className="pt-1 font-bold text-[#1d3523]">
                      Total
                      <span className="float-right ml-8 text-base">
                        ৳{order.totalAmount}
                      </span>
                    </p>
                  </div>

                  {order.orderStatus === "pending" &&
                    order.paymentStatus === "unpaid" && (
                      <button
                        onClick={() => handlePayment(order._id)}
                        disabled={payingId === order._id}
                        className="inline-flex items-center justify-center gap-2 bg-[#287a3d] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1d5e2e] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <CreditCard size={16} />
                        {payingId === order._id
                          ? "Connecting..."
                          : "Pay Now"}
                      </button>
                    )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default BuyerOrdersPage;
