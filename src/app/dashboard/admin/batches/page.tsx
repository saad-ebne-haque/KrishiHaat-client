
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  RefreshCw,
  Package,
  CalendarDays,
  MapPin,
  Check,
  X,
  Clock,
} from "lucide-react";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import { useToastError } from "@/lib/use-toast-error";

type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";
type ApprovalStatus = "pending" | "approved" | "rejected";
type ApprovalAction = "approve" | "reject";

interface ApprovalConfirmation {
  batchId: string;
  action: ApprovalAction;
}

interface Batch {
  _id: string;
  cropId?: {
    name?: string;
  };
  operatorId: string;
  totalKg: number;
  availableKg: number;
  soldKg: number;
  pricePerKg: number;
  minOrderKg: number;
  harvestDate: string;
  location: string;
  description?: string;
  status: BatchStatus;
  approvalStatus?: ApprovalStatus;
}

const statusStyles: Record<BatchStatus, string> = {
  open: "bg-green-50 text-green-700",
  dispatched: "bg-blue-50 text-blue-700",
  delivered: "bg-gray-100 text-gray-700",
  cancelled: "bg-red-50 text-red-700",
};

const approvalStyles: Record<ApprovalStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
};

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState("");
  const [approvalConfirmation, setApprovalConfirmation] =
    useState<ApprovalConfirmation | null>(null);
  const [error, setError] = useState("");
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  useToastError(error);

  const fetchBatches = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.get("/batches/admin/all");
      setBatches(response.data.data || []);
    } catch (err) {
      console.error("Admin batches error:", err);
      setError("Unable to load batches. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  useEffect(() => {
    if (!approvalConfirmation) {
      returnFocusRef.current?.focus();
      return;
    }

    if (processingId) {
      dialogRef.current?.focus();
    } else {
      confirmButtonRef.current?.focus();
    }
  }, [approvalConfirmation, processingId]);

  const requestApproval = (
    batchId: string,
    action: ApprovalAction
  ) => {
    returnFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setApprovalConfirmation({ batchId, action });
  };

  const handleApproval = async () => {
    if (!approvalConfirmation) return;

    const { batchId, action } = approvalConfirmation;

    try {
      setProcessingId(batchId);

      await axiosInstance.patch(
        `/admin/batches/${batchId}/${action}`
      );

      toast.success(
        action === "approve"
          ? "Batch approved successfully."
          : "Batch rejected successfully."
      );

      await fetchBatches();
      setApprovalConfirmation(null);
    } catch (err) {
      console.error("Batch approval error:", err);

      toast.error(
        action === "approve"
          ? "Unable to approve this batch."
          : "Unable to reject this batch."
      );
    } finally {
      setProcessingId("");
    }
  };

  const isPending = (batch: Batch) =>
    !batch.approvalStatus || batch.approvalStatus === "pending";

  const pendingCount = batches.filter(isPending).length;

  const approvedCount = batches.filter(
    (batch) => batch.approvalStatus === "approved"
  ).length;
  const confirmationBatch = approvalConfirmation
    ? batches.find((batch) => batch._id === approvalConfirmation.batchId)
    : undefined;

  return (
    <div className="min-w-0 space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-bold tracking-[2px] text-[#287a3d]">
            ADMINISTRATION
          </p>

          <h1 className="text-2xl font-bold text-[#1d3523] sm:text-3xl">
            All Harvest Batches
          </h1>

          <p className="mt-2 text-sm text-[#788779]">
            Review operator submissions and manage harvest batches.
          </p>
        </div>

        <button
          onClick={fetchBatches}
          disabled={loading}
          className="flex w-fit items-center gap-2 border border-[#dce7d9] bg-white px-4 py-2.5 text-sm font-semibold text-[#426148] hover:border-[#287a3d] disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-[#e5ebe2] bg-white p-5">
          <p className="text-sm text-[#788779]">Total batches</p>
          <p className="mt-2 text-2xl font-bold text-[#263b2a]">
            {batches.length}
          </p>
        </div>

        <div className="border border-amber-200 bg-amber-50/50 p-5">
          <p className="text-sm text-amber-700">Pending approval</p>
          <p className="mt-2 text-2xl font-bold text-amber-700">
            {pendingCount}
          </p>
        </div>

        <div className="border border-[#e5ebe2] bg-white p-5">
          <p className="text-sm text-[#788779]">Approved batches</p>
          <p className="mt-2 text-2xl font-bold text-[#287a3d]">
            {approvedCount}
          </p>
        </div>
      </div>

      <div className="border border-[#e5ebe2] bg-white">
        <div className="flex items-center justify-between border-b border-[#e5ebe2] px-5 py-4">
          <div>
            <h2 className="font-bold text-[#263b2a]">Batch Records</h2>
            <p className="mt-1 text-xs text-[#879287]">
              {batches.length} batch(es) found
            </p>
          </div>

          <Package size={21} className="text-[#287a3d]" />
        </div>

        {loading ? (
          <div className="space-y-4 p-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse bg-[#f1f4ef]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="px-5 py-14 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              onClick={fetchBatches}
              className="mt-3 text-sm font-semibold text-[#287a3d] underline"
            >
              Try again
            </button>
          </div>
        ) : batches.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Package
              size={35}
              className="mx-auto text-[#a5b2a4]"
              strokeWidth={1.4}
            />

            <h3 className="mt-4 font-semibold text-[#263b2a]">
              No batches found
            </h3>

            <p className="mt-2 text-sm text-[#879287]">
              Harvest batches will appear here when operators create them.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#edf0eb]">
            {batches.map((batch) => (
              <div
                key={batch._id}
                className="space-y-4 p-5 transition-colors hover:bg-[#fbfcfa] sm:p-6"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="font-semibold text-[#263b2a]">
                      {batch.cropId?.name || "Unknown crop"}
                    </h3>

                    <p className="mt-1 break-all text-xs text-[#879287]">
                      Batch ID: {batch._id}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`w-fit px-3 py-1.5 text-[11px] font-bold uppercase ${
                        approvalStyles[batch.approvalStatus || "pending"]
                      }`}
                    >
                      {batch.approvalStatus || "pending"} approval
                    </span>

                    <span
                      className={`w-fit px-3 py-1.5 text-[11px] font-bold uppercase ${
                        statusStyles[batch.status]
                      }`}
                    >
                      {batch.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-[#879287]">Total quantity</p>
                    <p className="mt-1 font-semibold text-[#263b2a]">
                      {batch.totalKg} KG
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#879287]">Available</p>
                    <p className="mt-1 font-semibold text-[#287a3d]">
                      {batch.availableKg} KG
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#879287]">Sold</p>
                    <p className="mt-1 font-semibold text-[#263b2a]">
                      {batch.soldKg} KG
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-[#879287]">Price per KG</p>
                    <p className="mt-1 font-semibold text-[#263b2a]">
                      ৳{batch.pricePerKg.toLocaleString("en-BD")}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-[#edf0eb] pt-3 text-xs text-[#788779]">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={14} />
                    Harvest:{" "}
                    {new Date(batch.harvestDate).toLocaleDateString("en-BD")}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} />
                    {batch.location}
                  </span>

                  <span>
                    Minimum order: {batch.minOrderKg ?? "—"} KG
                  </span>
                </div>

                {batch.description && (
                  <p className="text-sm leading-6 text-[#788779]">
                    {batch.description}
                  </p>
                )}

                {isPending(batch) && (
                  <>
                    <div className="flex flex-col gap-2 border-t border-[#edf0eb] pt-4 sm:flex-row sm:justify-end">
                      <button
                        onClick={() => requestApproval(batch._id, "reject")}
                        disabled={processingId === batch._id}
                        className="flex items-center justify-center gap-2 border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50"
                      >
                        <X size={15} />
                        Reject
                      </button>

                      <button
                        onClick={() => requestApproval(batch._id, "approve")}
                        disabled={processingId === batch._id}
                        className="flex items-center justify-center gap-2 bg-[#287a3d] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1d5e2e] disabled:opacity-50"
                      >
                        {processingId === batch._id ? (
                          <RefreshCw
                            size={15}
                            className="animate-spin"
                          />
                        ) : (
                          <Check size={15} />
                        )}

                        Approve Batch
                      </button>
                    </div>

                    <p className="flex items-center gap-2 text-xs text-amber-700">
                      <Clock size={14} />
                      This batch is hidden from buyers until approved.
                    </p>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {approvalConfirmation && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !processingId
            ) {
              setApprovalConfirmation(null);
            }
          }}
        >
          <section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="batch-confirmation-title"
            aria-describedby="batch-confirmation-description"
            tabIndex={-1}
            onKeyDown={(event) => {
              if (event.key === "Escape" && !processingId) {
                setApprovalConfirmation(null);
                return;
              }

              if (event.key !== "Tab") return;

              const focusableButtons =
                event.currentTarget.querySelectorAll<HTMLButtonElement>(
                  "button:not(:disabled)"
                );
              const firstButton = focusableButtons[0];
              const lastButton =
                focusableButtons[focusableButtons.length - 1];

              if (!firstButton || !lastButton) return;

              if (
                event.shiftKey &&
                document.activeElement === firstButton
              ) {
                event.preventDefault();
                lastButton.focus();
              } else if (
                !event.shiftKey &&
                document.activeElement === lastButton
              ) {
                event.preventDefault();
                firstButton.focus();
              }
            }}
            className="w-full max-w-md border border-[#e5ebe2] bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="flex h-11 w-11 items-center justify-center bg-[#edf5e9] text-[#287a3d]">
              {approvalConfirmation.action === "approve" ? (
                <Check size={20} />
              ) : (
                <X size={20} />
              )}
            </div>

            <h2
              id="batch-confirmation-title"
              className="mt-5 text-lg font-bold text-[#263b2a]"
            >
              {approvalConfirmation.action === "approve"
                ? `Approve ${confirmationBatch?.cropId?.name || "this"} batch?`
                : `Reject ${confirmationBatch?.cropId?.name || "this"} batch?`}
            </h2>

            <p
              id="batch-confirmation-description"
              className="mt-2 text-sm leading-6 text-[#68766a]"
            >
              {approvalConfirmation.action === "approve" ? (
                <>
                  Approving this harvest will make it visible to buyers. Batch
                  ID: {approvalConfirmation.batchId}
                </>
              ) : (
                <>
                  This submission will be rejected and remain hidden from
                  buyers. The operator can update and resubmit it. Batch ID:{" "}
                  {approvalConfirmation.batchId}
                </>
              )}
            </p>

            <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setApprovalConfirmation(null)}
                disabled={Boolean(processingId)}
                className="border border-[#dce7d9] px-4 py-2.5 text-sm font-semibold text-[#526253] transition hover:bg-[#f6f8f4] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                ref={confirmButtonRef}
                type="button"
                onClick={() => void handleApproval()}
                disabled={Boolean(processingId)}
                className={`px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  approvalConfirmation.action === "approve"
                    ? "bg-[#287a3d] hover:bg-[#1d5e2e]"
                    : "bg-red-700 hover:bg-red-800"
                }`}
              >
                {processingId
                  ? "Processing..."
                  : approvalConfirmation.action === "approve"
                    ? "Approve batch"
                    : "Reject batch"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
