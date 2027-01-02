
import Link from "next/link";
import { XCircle, RefreshCw, ShoppingBag } from "lucide-react";
import ToastOnMount from "@/components/shared/ToastOnMount";

export default function PaymentFailPage() {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#f8faf7] px-4 py-12">
      <ToastOnMount kind="error" message="Payment was unsuccessful." />
      <section className="w-full max-w-lg border border-[#e5ebe2] bg-white p-7 text-center sm:p-10">
        <XCircle size={58} className="mx-auto text-[#b94b40]" />

        <p className="mt-6 text-xs font-bold tracking-[2px] text-[#b94b40]">
          PAYMENT FAILED
        </p>

        <h1 className="mt-3 text-2xl font-bold text-[#1d3523] sm:text-3xl">
          Payment Unsuccessful
        </h1>

        <p className="mt-3 text-sm leading-6 text-[#788779]">
          Your payment could not be completed. No successful payment has been
          recorded. Please check your order and try again.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard/user/orders"
            className="flex items-center justify-center gap-2 bg-[#287a3d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1d5e2e]"
          >
            <RefreshCw size={17} />
            Try Again
          </Link>

          <Link
            href="/dashboard/user/orders"
            className="flex items-center justify-center gap-2 border border-[#dce7d9] px-5 py-3 text-sm font-semibold text-[#426148] hover:bg-[#f5f8f3]"
          >
            <ShoppingBag size={17} />
            My Orders
          </Link>
        </div>
      </section>
    </main>
  );
}
