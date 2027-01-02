
"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  RefreshCw,
  CalendarDays,
  Package,
  ArrowUpRight,
} from "lucide-react";
import axiosInstance from "@/lib/axios";
import { useToastError } from "@/lib/use-toast-error";

interface Payment {
  _id: string;
  orderId?: {
    _id: string;
    quantityKg: number;
    batchId?: {
      cropId?: {
        name?: string;
      };
    };
  };
  tranId: string;
  amount: number;
  currency: string;
  status: "PENDING" | "VALID" | "FAILED" | "CANCELLED";
  createdAt: string;
}

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const statusStyle: Record<Payment["status"], string> = {
  PENDING: "bg-amber-50 text-amber-700",
  VALID: "bg-green-50 text-green-700",
  FAILED: "bg-red-50 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-600",
};

export default function BuyerPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useToastError(error);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.get("/payments/my-payments");

      setPayments(response.data.data || []);
    } catch (err) {
      console.error("Payment history error:", err);
      setError("Unable to load payment history. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const totalPaid = payments
    .filter((payment) => payment.status === "VALID")
    .reduce((total, payment) => total + payment.amount, 0);

  return (
    <div className="min-w-0 space-y-7">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-bold tracking-[2px] text-[#287a3d]">
            YOUR ACCOUNT
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#1d3523] sm:text-3xl">
            Payment History
          </h1>
          <p className="mt-2 text-sm text-[#788779]">
            Review your transactions and payment status.
          </p>
        </div>

        <button
          onClick={fetchPayments}
          disabled={loading}
          className="flex w-fit items-center gap-2 border border-[#dce7d9] bg-white px-4 py-2.5 text-sm font-semibold text-[#426148] transition hover:border-[#287a3d] hover:text-[#287a3d] disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="border border-[#e5ebe2] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center bg-[#edf6ed] text-[#287a3d]">
            <CreditCard size={23} />
          </div>

          <div>
            <p className="text-sm text-[#788779]">
              Total Successful Payments
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#1d3523]">
              ৳{totalPaid.toLocaleString("en-BD")}
            </h2>
          </div>
        </div>
      </div>

      {/* Payment list */}
      <section className="border border-[#e5ebe2] bg-white">
        <div className="flex items-center justify-between border-b border-[#e5ebe2] px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-bold text-[#263b2a]">
              All Transactions
            </h2>
            <p className="mt-1 text-xs text-[#879287]">
              {payments.length} transaction(s) found
            </p>
          </div>
          <CreditCard size={20} className="text-[#287a3d]" />
        </div>

        {loading ? (
          <div className="space-y-4 p-5 sm:p-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse border-b border-[#edf0eb] pb-4 last:border-0"
              >
                <div className="h-4 w-1/3 bg-[#edf0eb]" />
                <div className="mt-3 h-3 w-2/3 bg-[#f1f3ef]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="px-5 py-14 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={fetchPayments}
              className="mt-4 text-sm font-semibold text-[#287a3d] underline"
            >
              Try again
            </button>
          </div>
        ) : payments.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <CreditCard
              size={35}
              className="mx-auto text-[#a5b2a4]"
              strokeWidth={1.4}
            />
            <h3 className="mt-4 font-semibold text-[#263b2a]">
              No payments yet
            </h3>
            <p className="mt-2 text-sm text-[#879287]">
              Your payment transactions will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#edf0eb]">
            {payments.map((payment) => {
              const cropName =
                payment.orderId?.batchId?.cropId?.name || "Harvest order";

              return (
                <div
                  key={payment._id}
                  className="space-y-4 px-5 py-5 transition-colors hover:bg-[#fbfcfa] sm:px-6"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Package
                          size={17}
                          className="shrink-0 text-[#287a3d]"
                        />
                        <h3 className="font-semibold text-[#263b2a]">
                          {cropName}
                        </h3>
                      </div>

                      <p className="mt-2 break-all text-xs text-[#879287]">
                        Transaction ID: {payment.tranId}
                      </p>
                    </div>

                    <span
                      className={`w-fit px-3 py-1.5 text-[11px] font-bold tracking-wide ${statusStyle[payment.status]}`}
                    >
                      {payment.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[#788779]">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={14} />
                      {formatDate(payment.createdAt)}
                    </span>

                    {payment.orderId && (
                      <span>
                        Quantity: {payment.orderId.quantityKg} KG
                      </span>
                    )}

                    <span>
                      Order: #{payment.orderId?._id?.slice(-8) || "N/A"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#edf0eb] pt-3">
                    <span className="text-xs font-medium text-[#879287]">
                      Transaction Amount
                    </span>

                    <span className="flex items-center gap-1 text-lg font-bold text-[#1d3523]">
                      {payment.currency === "BDT" ? "৳" : `${payment.currency} `}
                      {payment.amount.toLocaleString("en-BD")}
                      <ArrowUpRight size={15} className="text-[#287a3d]" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
