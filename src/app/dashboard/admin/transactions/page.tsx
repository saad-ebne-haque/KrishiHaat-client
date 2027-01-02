
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CreditCard,
  RefreshCw,
  Search,
  CalendarDays,
} from "lucide-react";
import axiosInstance from "@/lib/axios";
import { useToastError } from "@/lib/use-toast-error";

type PaymentStatus = "PENDING" | "VALID" | "FAILED" | "CANCELLED";

interface Payment {
  _id: string;
  tranId: string;
  buyerId: string | {
    _id?: string;
    name?: string;
    email?: string;
  };
  orderId: {
    _id: string;
    quantityKg: number;
    totalAmount: number;
    batchId?: {
      cropId?: {
        name: string;
      };
    };
  } | null;
  amount: number;
  currency: string;
  status: PaymentStatus;
  createdAt: string;
}

const statusStyle: Record<PaymentStatus, string> = {
  VALID: "bg-green-50 text-green-700",
  PENDING: "bg-amber-50 text-amber-700",
  FAILED: "bg-red-50 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-600",
};

const getPayments = async (): Promise<Payment[]> => {
  const response = await axiosInstance.get("/payments/admin/all");
  return Array.isArray(response.data.data) ? response.data.data : [];
};

const getBuyerInfo = (buyer: Payment["buyerId"]) => {
  if (typeof buyer === "string") {
    return {
      name: "Buyer information unavailable",
      email: buyer,
    };
  }

  return {
    name: buyer?.name || "Buyer information unavailable",
    email: buyer?.email || buyer?._id || "",
  };
};

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useToastError(error);
  const [search, setSearch] = useState("");

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      setPayments(await getPayments());
    } catch (err) {
      console.error("Transaction loading error:", err);
      setError("Could not load transactions. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return payments;

    return payments.filter((payment) => {
      const buyer = getBuyerInfo(payment.buyerId);

      return [
        payment.tranId,
        buyer.name,
        buyer.email,
        typeof payment.buyerId === "string"
          ? payment.buyerId
          : payment.buyerId?._id || "",
        payment.orderId?._id || "",
        payment.orderId?.batchId?.cropId?.name || "",
        payment.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [payments, search]);

  const successfulPayments = payments.filter(
    (payment) => payment.status === "VALID"
  );

  const totalAmount = successfulPayments.reduce(
    (total, payment) => total + payment.amount,
    0
  );

  const pendingCount = payments.filter(
    (payment) => payment.status === "PENDING"
  ).length;

  const failedCount = payments.filter(
    (payment) =>
      payment.status === "FAILED" || payment.status === "CANCELLED"
  ).length;

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";

    return parsedDate.toLocaleDateString("en-BD", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <section className="min-w-0 space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-bold tracking-[2px] text-[#287a3d]">
            ADMINISTRATION
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-[#1d3523] sm:text-3xl">
            Transactions
          </h1>

          <p className="mt-2 text-sm text-[#788779]">
            Monitor payment activity across KrishiHaat.
          </p>
        </div>

        <button
          onClick={fetchPayments}
          disabled={loading}
          className="inline-flex w-fit items-center justify-center gap-2 border border-[#dce7d9] bg-white px-4 py-2.5 text-sm font-semibold text-[#426148] transition hover:border-[#287a3d] disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-[#e5ebe2] bg-white p-5">
          <div className="flex items-center gap-2 text-sm text-[#788779]">
            <CreditCard size={17} />
            Total transactions
          </div>

          <p className="mt-3 text-2xl font-bold text-[#263b2a]">
            {payments.length}
          </p>
        </div>

        <div className="border border-green-100 bg-green-50/50 p-5">
          <p className="text-sm text-green-700">Successful payments</p>

          <p className="mt-3 text-2xl font-bold text-green-700">
            ৳{totalAmount.toLocaleString("en-BD")}
          </p>

          <p className="mt-1 text-xs text-green-700">
            {successfulPayments.length} successful transaction(s)
          </p>
        </div>

        <div className="border border-amber-100 bg-amber-50/50 p-5">
          <p className="text-sm text-amber-700">Pending payments</p>

          <p className="mt-3 text-2xl font-bold text-amber-700">
            {pendingCount}
          </p>
        </div>

        <div className="border border-red-100 bg-red-50/50 p-5">
          <p className="text-sm text-red-700">Failed / Cancelled</p>

          <p className="mt-3 text-2xl font-bold text-red-700">
            {failedCount}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#263b2a]">
            Payment Records
          </h2>

          <p className="mt-1 text-xs text-[#879287]">
            Showing {filteredPayments.length} of {payments.length} transactions
          </p>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search transaction, buyer or order..."
            className="w-full border border-[#dce7d9] bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-[#287a3d]"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse border border-gray-100 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <div className="border border-red-100 bg-red-50 p-5 text-sm text-red-700">
          {error}

          <button
            onClick={fetchPayments}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="border border-[#e5ebe2] bg-white px-5 py-14 text-center">
          <CreditCard
            className="mx-auto mb-3 text-gray-400"
            size={30}
          />

          <h3 className="font-semibold text-[#263b2a]">
            {search ? "No matching transactions" : "No transactions found"}
          </h3>

          <p className="mt-1 text-sm text-[#879287]">
            {search
              ? "Try another transaction ID, buyer or order."
              : "Payment records will appear here when available."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden border border-[#e5ebe2] bg-white">
          <div className="divide-y divide-[#edf0eb]">
            {filteredPayments.map((payment) => {
              const buyer = getBuyerInfo(payment.buyerId);

              return (
                <article
                  key={payment._id}
                  className="p-4 transition-colors hover:bg-[#fbfcfa] sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="break-all text-sm font-semibold text-[#263b2a]">
                          {payment.tranId}
                        </h3>

                        <span
                          className={`px-2.5 py-1 text-xs font-bold ${
                            statusStyle[payment.status] ||
                            "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {payment.status}
                        </span>
                      </div>

                      <p className="mt-2 text-sm font-medium text-[#426148]">
                        {buyer.name}
                      </p>

                      {buyer.email && (
                        <p className="mt-1 break-all text-xs text-[#879287]">
                          {buyer.email}
                        </p>
                      )}

                      <p className="mt-2 text-sm text-[#788779]">
                        {payment.orderId?.batchId?.cropId?.name ||
                          "Crop information unavailable"}

                        {payment.orderId?.quantityKg
                          ? ` · ${payment.orderId.quantityKg} KG`
                          : ""}
                      </p>

                      <p className="mt-1 break-all text-xs text-[#879287]">
                        Order: {payment.orderId?._id || "Unavailable"}
                      </p>

                      <p className="mt-2 flex items-center gap-1.5 text-xs text-[#879287]">
                        <CalendarDays size={13} />
                        {formatDate(payment.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-[#edf0eb] pt-3 sm:block sm:border-0 sm:pt-0 sm:text-right">
                      <div>
                        <p className="text-xs text-[#879287]">
                          Payment amount
                        </p>

                        <p className="mt-1 text-lg font-bold text-[#263b2a]">
                          {payment.currency === "BDT" || !payment.currency
                            ? "৳"
                            : `${payment.currency} `}
                          {payment.amount.toLocaleString("en-BD")}
                        </p>
                      </div>

                      <p className="mt-1 text-xs text-[#879287]">
                        {payment.currency || "BDT"}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
