"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CreditCard,
  RefreshCw,
  Search,
} from "lucide-react";
import axiosInstance from "@/lib/axios";

interface Payment {
  _id: string;
  tranId: string;
  buyerId: string;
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
  status: "PENDING" | "VALID" | "FAILED" | "CANCELLED";
  createdAt: string;
}

const statusStyle: Record<string, string> = {
  VALID: "bg-green-50 text-green-700",
  PENDING: "bg-amber-50 text-amber-700",
  FAILED: "bg-red-50 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-600",
};

const getPayments = async (): Promise<Payment[]> => {
  const response = await axiosInstance.get("/payments/admin/all");
  return Array.isArray(response.data.data) ? response.data.data : [];
};

export default function AdminTransactionsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      setPayments(await getPayments());
    } catch (err) {
      console.error(err);
      setError("Could not load transactions. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getPayments()
      .then((result) => {
        if (active) setPayments(result);
      })
      .catch((err) => {
        console.error("Transaction loading error:", err);
        if (active) setError("Could not load transactions. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredPayments = payments.filter((payment) =>
    `${payment.tranId} ${payment.buyerId} ${payment.orderId?._id || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalAmount = payments
    .filter((payment) => payment.status === "VALID")
    .reduce((total, payment) => total + payment.amount, 0);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <section className="min-w-0">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-sm font-medium text-green-700">
            Administration
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[#17251b] sm:text-3xl">
            Transactions
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Monitor payment activity across KrishiHaat.
          </p>
        </div>

        <button
          onClick={fetchPayments}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="border border-[#e5e9e2] bg-white p-5">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <CreditCard size={17} />
            Total transactions
          </div>
          <p className="mt-3 text-3xl font-semibold text-[#17251b]">
            {payments.length}
          </p>
        </div>

        <div className="border border-[#e5e9e2] bg-white p-5">
          <p className="text-sm text-gray-500">Successful payments</p>
          <p className="mt-3 text-3xl font-semibold text-green-700">
            ৳{totalAmount.toLocaleString("en-BD")}
          </p>
        </div>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-[#17251b]">
          Payment records
        </h2>

        <div className="relative w-full sm:max-w-xs">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search transaction or order..."
            className="w-full border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-green-700"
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
        <div className="border border-gray-200 bg-white px-5 py-14 text-center">
          <CreditCard className="mx-auto mb-3 text-gray-400" size={30} />
          <h3 className="font-medium text-[#17251b]">
            No transactions found
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Payment records will appear here when available.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden border border-[#e5e9e2] bg-white">
          <div className="divide-y divide-gray-100">
            {filteredPayments.map((payment) => (
              <article
                key={payment._id}
                className="p-4 sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="break-all text-sm font-semibold text-[#17251b]">
                        {payment.tranId}
                      </h3>
                      <span
                        className={`px-2.5 py-1 text-xs font-medium ${
                          statusStyle[payment.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {payment.status}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-gray-500">
                      {payment.orderId?.batchId?.cropId?.name ||
                        "Crop information unavailable"}
                      {payment.orderId?.quantityKg
                        ? ` · ${payment.orderId.quantityKg} KG`
                        : ""}
                    </p>

                    <p className="mt-1 break-all text-xs text-gray-400">
                      Order: {payment.orderId?._id || "Unavailable"}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {formatDate(payment.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-3 sm:block sm:border-0 sm:pt-0 sm:text-right">
                    <div>
                      <p className="text-xs text-gray-400">Payment amount</p>
                      <p className="mt-1 text-lg font-semibold text-[#17251b]">
                        ৳{payment.amount.toLocaleString("en-BD")}
                      </p>
                    </div>

                    <p className="mt-1 text-xs text-gray-400">
                      {payment.currency || "BDT"}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}