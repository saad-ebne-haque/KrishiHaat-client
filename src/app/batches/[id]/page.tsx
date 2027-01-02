
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Package,
  ShoppingBag,
  Sprout,
  ShieldCheck,
  Truck,
} from "lucide-react";
import axiosInstance from "@/lib/axios";
import { authClient } from "@/lib/auth-client";
import { useToastError } from "@/lib/use-toast-error";
import { toast } from "sonner";

interface Crop {
  _id: string;
  name: string;
  category: string;
  image: string;
}

interface Batch {
  _id: string;
  cropId: Crop;
  title?: string;
  district?: string;
  image?: string;
  deliveryCharge?: number;
  operatorName?: string;
  operatorEmail?: string;
  farmName?: string;
  totalKg: number;
  availableKg: number;
  soldKg: number;
  pricePerKg: number;
  minOrderKg: number;
  harvestDate: string;
  location: string;
  description: string;
  status: string;
}

const districts = [
  "Bagerhat","Bandarban","Barguna","Barishal","Bhola","Bogura",
  "Brahmanbaria","Chandpur","Chattogram","Chuadanga","Cumilla",
  "Cox's Bazar","Dhaka","Dinajpur","Faridpur","Feni","Gaibandha",
  "Gazipur","Gopalganj","Habiganj","Jamalpur","Jashore","Jhalokathi",
  "Jhenaidah","Joypurhat","Khagrachhari","Khulna","Kishoreganj",
  "Kurigram","Kushtia","Lakshmipur","Lalmonirhat","Madaripur","Magura",
  "Manikganj","Meherpur","Moulvibazar","Munshiganj","Mymensingh",
  "Naogaon","Narail","Narayanganj","Narsingdi","Natore","Nawabganj",
  "Netrakona","Nilphamari","Noakhali","Pabna","Panchagarh",
  "Patuakhali","Pirojpur","Rajbari","Rajshahi","Rangamati","Rangpur",
  "Satkhira","Shariatpur","Sherpur","Sirajganj","Sunamganj","Sylhet",
  "Tangail","Thakurgaon",
];

export default function BatchDetailsPage() {
  const params = useParams<{ id: string }>();
  const { data: session } = authClient.useSession();

  const [batch, setBatch] = useState<Batch | null>(null);
  const [quantity, setQuantity] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [deliveryDistrict, setDeliveryDistrict] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  useToastError(error);
  const [successMessage, setSuccessMessage] = useState("");
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setNow(Date.now());
    });

    const fetchBatch = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axiosInstance.get(`/batches/${params.id}`);
        setBatch(response.data.data);
      } catch (err) {
        console.error("Batch loading error:", err);
        setError("Unable to load harvest details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) fetchBatch();

    return () => window.cancelAnimationFrame(frame);
  }, [params.id]);

  useEffect(() => {
    const user = session?.user as
      | {
          phone?: string;
          district?: string;
          address?: string;
        }
      | undefined;

    if (!user) return;

    const frame = window.requestAnimationFrame(() => {
      setBuyerPhone(user.phone || "");
      setDeliveryDistrict(user.district || "");
      setDeliveryAddress(user.address || "");
    });

    return () => window.cancelAnimationFrame(frame);
  }, [session]);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const numericQuantity = Number(quantity);

  const isValidQuantity =
    batch !== null &&
    Number.isInteger(numericQuantity) &&
    numericQuantity >= batch.minOrderKg &&
    numericQuantity <= batch.availableKg;

  const deliveryCharge =
    typeof batch?.deliveryCharge === "number"
      ? batch.deliveryCharge
      : 60;

  const estimatedTotal =
    batch && isValidQuantity
      ? numericQuantity * batch.pricePerKg + deliveryCharge
      : 0;

  const isAvailable =
    now !== null &&
    batch?.status === "open" &&
    batch.availableKg > 0 &&
    new Date(batch.harvestDate).getTime() > now;

  const handleOrder = async () => {
    if (!batch || !isAvailable || !isValidQuantity) return;

    if (!buyerPhone.trim()) {
      setError("Phone number is required.");
      return;
    }

    if (!deliveryDistrict.trim()) {
      setError("Delivery district is required.");
      return;
    }

    if (!deliveryAddress.trim()) {
      setError("Delivery address is required.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccessMessage("");

      // Create buyer order
      const orderResponse = await axiosInstance.post("/orders", {
        batchId: batch._id,
        quantityKg: numericQuantity,
        buyerPhone: buyerPhone.trim(),
        deliveryDistrict: deliveryDistrict.trim(),
        deliveryAddress: deliveryAddress.trim(),
      });

      const orderId = orderResponse.data?.data?._id;

      if (!orderId) {
        throw new Error("Order could not be created. Please try again.");
      }

      setSuccessMessage("Order created. Redirecting to secure payment...");
      toast.success("Order created. Redirecting to secure payment...");

      // Initiate SSLCommerz payment
      const paymentResponse = await axiosInstance.post(
        "/payments/initiate",
        { orderId }
      );

      const paymentUrl = paymentResponse.data?.data?.paymentUrl;

      if (!paymentUrl) {
        throw new Error(
          "Payment could not be initialized. Please check your orders."
        );
      }

      window.location.assign(paymentUrl);
    } catch (err: unknown) {
      console.error("Order/payment error:", err);

      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "data" in err.response &&
        typeof err.response.data === "object" &&
        err.response.data !== null &&
        "message" in err.response.data &&
        typeof err.response.data.message === "string"
          ? err.response.data.message
          : err instanceof Error
            ? err.message
            : "Unable to process your order. Please try again.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const loggedInUser = session?.user as
    | { role?: "user" | "operator" | "admin" }
    | undefined;

  const roleNote =
    loggedInUser?.role === "operator"
      ? "Only buyers can place orders."
      : loggedInUser?.role === "admin"
        ? "Only buyers can place orders."
        : "";

  const orderFormComplete =
    buyerPhone.trim() &&
    deliveryDistrict.trim() &&
    deliveryAddress.trim();

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f8faf7]">
        <div className="container-custom py-12">
          <div className="grid animate-pulse gap-8 lg:grid-cols-2">
            <div className="h-[350px] bg-[#e9eee6] sm:h-[480px]" />
            <div className="space-y-5">
              <div className="h-8 w-2/3 bg-[#e9eee6]" />
              <div className="h-5 w-1/2 bg-[#e9eee6]" />
              <div className="h-32 bg-[#e9eee6]" />
              <div className="h-12 bg-[#e9eee6]" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error && !batch) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#f8faf7] px-4">
        <div className="max-w-md text-center">
          <Package size={40} className="mx-auto text-[#9aa99a]" />
          <h1 className="mt-4 text-xl font-bold text-[#1d3523]">
            Harvest unavailable
          </h1>
          <p className="mt-2 text-sm text-[#788779]">{error}</p>
          <Link
            href="/batches"
            className="mt-6 inline-flex items-center gap-2 bg-[#287a3d] px-5 py-3 text-sm font-semibold text-white"
          >
            <ArrowLeft size={16} />
            Browse harvests
          </Link>
        </div>
      </main>
    );
  }

  if (!batch) return null;

  return (
    <main className="min-h-screen bg-[#f8faf7]">
      <section className="border-b border-[#e5ebe2] bg-[#f0f5ed]">
        <div className="container-custom py-8 sm:py-10">
          <Link
            href="/batches"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#68766a] hover:text-[#287a3d]"
          >
            <ArrowLeft size={16} />
            Back to harvests
          </Link>

          <p className="mt-7 text-xs font-bold tracking-[2px] text-[#287a3d]">
            HARVEST DETAILS
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#1d3523] sm:text-4xl">
            {batch.title || batch.cropId?.name || "Fresh Produce"}
          </h1>
          <p className="mt-2 text-sm text-[#788779]">
            {batch.cropId?.category || "Fresh produce"} · {batch.district || batch.location}
          </p>
        </div>
      </section>

      <section className="container-custom py-10 sm:py-14">
        <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
          <div>
            <div className="relative overflow-hidden border border-[#e5ebe2] bg-[#edf2e9]">
              {batch.image || batch.cropId?.image ? (
                <img
                  src={batch.image || batch.cropId.image}
                  alt={batch.cropId.name}
                  className="h-[300px] w-full object-cover sm:h-[460px]"
                />
              ) : (
                <div className="flex h-[300px] items-center justify-center sm:h-[460px]">
                  <Sprout size={64} className="text-[#91a38f]" />
                </div>
              )}

              <span className="absolute left-4 top-4 bg-white px-4 py-2 text-xs font-bold text-[#287a3d]">
                {batch.cropId?.category || "Fresh produce"}
              </span>
            </div>

            <div className="mt-8">
              <h2 className="text-xl font-bold text-[#1d3523]">
                About this harvest
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#68766a]">
                {batch.description}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="border border-[#e5ebe2] bg-white p-4">
                <Package size={19} className="text-[#287a3d]" />
                <p className="mt-3 text-xs text-[#89968b]">Total harvest</p>
                <p className="mt-1 font-bold text-[#263b2a]">
                  {batch.totalKg} KG
                </p>
              </div>

              <div className="border border-[#e5ebe2] bg-white p-4">
                <ShoppingBag size={19} className="text-[#287a3d]" />
                <p className="mt-3 text-xs text-[#89968b]">Already sold</p>
                <p className="mt-1 font-bold text-[#263b2a]">
                  {batch.soldKg} KG
                </p>
              </div>

              <div className="col-span-2 border border-[#e5ebe2] bg-white p-4 sm:col-span-1">
                <ShieldCheck size={19} className="text-[#287a3d]" />
                <p className="mt-3 text-xs text-[#89968b]">Minimum order</p>
                <p className="mt-1 font-bold text-[#263b2a]">
                  {batch.minOrderKg} KG
                </p>
              </div>
            </div>

            {(batch.farmName || batch.operatorName || batch.operatorEmail) && (
              <div className="mt-8 border border-[#e5ebe2] bg-white p-5">
                <p className="text-xs font-bold tracking-[2px] text-[#287a3d]">
                  OPERATOR
                </p>
                <h3 className="mt-3 font-bold text-[#263b2a]">
                  {batch.farmName || batch.operatorName || "Verified operator"}
                </h3>
                {batch.operatorName && (
                  <p className="mt-2 text-sm text-[#68766a]">
                    Operator: {batch.operatorName}
                  </p>
                )}
                {batch.operatorEmail && (
                  <p className="mt-1 text-sm text-[#68766a]">
                    {batch.operatorEmail}
                  </p>
                )}
                {batch.district && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-[#788779]">
                    <MapPin size={14} />
                    {batch.district}
                  </p>
                )}
              </div>
            )}
          </div>

          <aside className="border border-[#e5ebe2] bg-white p-5 sm:p-7 lg:sticky lg:top-24">
            <div className="flex items-start justify-between gap-4 border-b border-[#edf1eb] pb-5">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#89968b]">
                  PRICE PER KILOGRAM
                </p>
                <p className="mt-2 text-3xl font-bold text-[#287a3d]">
                  ৳{batch.pricePerKg}
                  <span className="ml-1 text-sm font-medium text-[#89968b]">
                    / KG
                  </span>
                </p>
              </div>

              <span
                className={`px-3 py-1.5 text-[11px] font-bold uppercase ${
                  isAvailable
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {isAvailable ? "Available" : "Unavailable"}
              </span>
            </div>

            <div className="space-y-5 border-b border-[#edf1eb] py-5">
              <div className="flex items-start gap-3">
                <CalendarDays size={19} className="mt-0.5 text-[#287a3d]" />
                <div>
                  <p className="text-xs text-[#89968b]">Harvest date</p>
                  <p className="mt-1 text-sm font-semibold text-[#354638]">
                    {formatDate(batch.harvestDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={19} className="mt-0.5 text-[#287a3d]" />
                <div>
                  <p className="text-xs text-[#89968b]">Farm location</p>
                  <p className="mt-1 text-sm font-semibold text-[#354638]">
                    {batch.location}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Package size={19} className="mt-0.5 text-[#287a3d]" />
                <div>
                  <p className="text-xs text-[#89968b]">Available quantity</p>
                  <p className="mt-1 text-sm font-semibold text-[#354638]">
                    {batch.availableKg} KG
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-5">
              <label
                htmlFor="quantity"
                className="text-sm font-semibold text-[#263b2a]"
              >
                Order quantity (KG)
              </label>

              <input
                id="quantity"
                type="number"
                min={batch.minOrderKg}
                max={batch.availableKg}
                step={1}
                value={quantity}
                onChange={(event) => {
                  setQuantity(event.target.value);
                  setError("");
                  setSuccessMessage("");
                }}
                disabled={!isAvailable || submitting}
                placeholder={`Minimum ${batch.minOrderKg} KG`}
                className="mt-2 h-12 w-full border border-[#dce7d9] bg-[#fbfcfa] px-4 text-sm text-[#263b2a] outline-none focus:border-[#287a3d] disabled:opacity-50"
              />

              <p className="mt-2 text-xs text-[#89968b]">
                Minimum {batch.minOrderKg} KG · Maximum {batch.availableKg} KG
              </p>

              {quantity && !isValidQuantity && (
                <p className="mt-2 text-xs text-red-600">
                  Enter a whole number between {batch.minOrderKg} and{" "}
                  {batch.availableKg} KG.
                </p>
              )}
            </div>

            <div className="mt-5 border-t border-[#edf1eb] pt-5">
              <p className="mb-4 text-sm font-semibold text-[#263b2a]">
                Delivery information
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#68766a]">
                    Buyer name
                  </label>
                  <input
                    value={session?.user?.name || ""}
                    readOnly
                    className="h-11 w-full border border-[#dce7d9] bg-[#f4f6f2] px-3 text-sm text-[#68766a]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#68766a]">
                    Email
                  </label>
                  <input
                    value={session?.user?.email || ""}
                    readOnly
                    className="h-11 w-full border border-[#dce7d9] bg-[#f4f6f2] px-3 text-sm text-[#68766a]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="buyerPhone"
                    className="mb-1.5 block text-xs font-medium text-[#68766a]"
                  >
                    Phone
                  </label>
                  <input
                    id="buyerPhone"
                    type="tel"
                    value={buyerPhone}
                    onChange={(event) => setBuyerPhone(event.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    className="h-11 w-full border border-[#dce7d9] px-3 text-sm outline-none focus:border-[#287a3d]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="deliveryDistrict"
                    className="mb-1.5 block text-xs font-medium text-[#68766a]"
                  >
                    Delivery district
                  </label>
                  <select
                    id="deliveryDistrict"
                    value={deliveryDistrict}
                    onChange={(event) =>
                      setDeliveryDistrict(event.target.value)
                    }
                    className="h-11 w-full border border-[#dce7d9] bg-white px-3 text-sm outline-none focus:border-[#287a3d]"
                  >
                    <option value="">Select district</option>
                    {districts.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="deliveryAddress"
                    className="mb-1.5 block text-xs font-medium text-[#68766a]"
                  >
                    Delivery address
                  </label>
                  <textarea
                    id="deliveryAddress"
                    rows={3}
                    value={deliveryAddress}
                    onChange={(event) =>
                      setDeliveryAddress(event.target.value)
                    }
                    placeholder="House, road, area and city"
                    className="w-full resize-y border border-[#dce7d9] px-3 py-3 text-sm outline-none focus:border-[#287a3d]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-[#edf1eb] pt-5">
              <div className="flex justify-between text-sm text-[#68766a]">
                <span>Product subtotal</span>
                <span>
                  ৳
                  {isValidQuantity
                    ? numericQuantity * batch.pricePerKg
                    : 0}
                </span>
              </div>

              <div className="flex justify-between text-sm text-[#68766a]">
                <span className="flex items-center gap-2">
                  <Truck size={15} />
                  Delivery charge
                </span>
                <span>৳{deliveryCharge}</span>
              </div>

              <div className="flex justify-between border-t border-[#edf1eb] pt-4 text-base font-bold text-[#1d3523]">
                <span>Estimated total</span>
                <span className="text-[#287a3d]">
                  ৳{estimatedTotal}
                </span>
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-4 border border-red-100 bg-red-50 p-3 text-xs leading-5 text-red-700">
                {error}
              </p>
            )}

            {successMessage && (
              <p role="status" className="mt-4 border border-green-100 bg-green-50 p-3 text-xs text-green-700">
                {successMessage}
              </p>
            )}

            <button
              onClick={handleOrder}
              disabled={
                !isAvailable ||
                !isValidQuantity ||
                !orderFormComplete ||
                Boolean(roleNote) ||
                submitting
              }
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 bg-[#287a3d] px-4 text-sm font-semibold text-white transition hover:bg-[#1d5e2e] disabled:cursor-not-allowed disabled:bg-[#a9b8a8]"
            >
              <ShoppingBag size={17} />
              {submitting ? "Processing order..." : "Order & Pay Now"}
            </button>

            <p className="mt-3 text-center text-[11px] leading-5 text-[#89968b]">
              Secure payment powered by SSLCommerz Sandbox.
              Final amount is calculated and verified by the server.
            </p>

            {roleNote && (
              <p className="mt-3 text-center text-xs font-medium text-amber-700">
                {roleNote}
              </p>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}
