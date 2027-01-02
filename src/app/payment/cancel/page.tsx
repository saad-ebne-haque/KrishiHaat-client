
import Link from "next/link";
import { Ban, RefreshCw, ShoppingBag } from "lucide-react";
import ToastOnMount from "@/components/shared/ToastOnMount";

export default function PaymentCancelPage() {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#f8faf7] px-4 py-12">
      <ToastOnMount kind="warning" message="You cancelled the payment." />
      <section className="w-full max-w-lg border border-[#e5ebe2] bg-white p-7 text-center sm:p-10">
        <Ban size={58} className="mx-auto text-[#b7791f]" />

        <p className="mt-6 text-xs font-bold tracking-[2px] text-[#b7791f]">
          PAYMENT CANCELLED
        </p>

        <h1 className="mt-3 text-2xl font-bold text-[#1d3523] sm:text-3xl">
          Payment Cancelled
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#788779]">
          You cancelled the payment process. Your order has not been paid.
          You can return to your orders and try again whenever you are ready.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard/user/orders"
            className="flex items-center justify-center gap-2 bg-[#287a3d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1d5e2e]"
          >
            <RefreshCw size={17} />
            Return to Orders
          </Link>

          <Link
            href="/batches"
            className="flex items-center justify-center gap-2 border border-[#dce7d9] px-5 py-3 text-sm font-semibold text-[#426148] hover:bg-[#f5f8f3]"
          >
            <ShoppingBag size={17} />
            Browse Harvest
          </Link>
        </div>
      </section>
    </main>
  );
}
