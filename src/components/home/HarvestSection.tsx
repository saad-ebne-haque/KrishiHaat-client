"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  MapPin,
  PackageCheck,
  Sprout,
} from "lucide-react";
import axiosInstance from "@/lib/axios";
import Reveal from "@/components/home/Reveal";
import { useToastError } from "@/lib/use-toast-error";

interface Batch {
  _id: string;
  pricePerKg: number;
  availableKg: number;
  minOrderKg: number;
  harvestDate: string;
  location: string;
  cropId?: {
    name?: string;
    category?: string;
    image?: string;
  };
}

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const HarvestSection = () => {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useToastError(error);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchBatches = async () => {
      try {
        const response = await axiosInstance.get<{ data?: Batch[] }>("/batches");

        if (active) {
          setBatches(
            Array.isArray(response.data.data)
              ? response.data.data.slice(0, 6)
              : []
          );
          setError("");
        }
      } catch {
        if (active) {
          setBatches([]);
          setError("We couldn't load the harvest right now. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchBatches();

    return () => {
      active = false;
    };
  }, [retryCount]);

  const retry = () => {
    setLoading(true);
    setError("");
    setRetryCount((count) => count + 1);
  };

  return (
    <section className="border-t border-[#e9eee6] bg-white py-20">
      <div className="container-custom">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[2px] text-[#39834a]">
              WHAT&apos;S GROWING
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#203525] sm:text-4xl">
              Fresh from the fields
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-7 text-[#788579]">
              Explore upcoming harvests and reserve what you need before
              the crops leave the farm.
            </p>
          </div>

          <Link
            href="/batches"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#287a3d] hover:text-[#1d5e2e]"
          >
            View all harvests
            <ArrowUpRight size={17} />
          </Link>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-80 animate-pulse bg-[#f0f4ed]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-10 border border-red-100 bg-[#f8faf7] px-6 py-12 text-center">
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
            <button
              type="button"
              onClick={retry}
              className="mt-4 rounded-lg bg-[#287a3d] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1d5e2e]"
            >
              Try again
            </button>
          </div>
        ) : batches.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch, index) => (
              <Reveal key={batch._id} className="h-full" delay={index * 0.06}>
                <article className="group h-full overflow-hidden border border-[#e8ede5] bg-white transition-shadow hover:shadow-[0_12px_35px_rgba(30,55,35,0.08)]">
                  <div className="relative h-52 overflow-hidden bg-[#edf3e9]">
                    {batch.cropId?.image ? (
                      <img
                        src={batch.cropId.image}
                        alt={batch.cropId.name || "Fresh crop"}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Sprout size={48} className="text-[#9bb69a]" />
                      </div>
                    )}

                    <span className="absolute top-4 left-4 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#287a3d]">
                      OPEN FOR PRE-ORDER
                    </span>
                  </div>

                  <div className="p-5">
                    <p className="text-xs font-medium text-[#849185]">
                      {batch.cropId?.category || "Fresh harvest"}
                    </p>

                    <div className="mt-2 flex items-start justify-between gap-3">
                      <h3 className="text-xl font-semibold text-[#263b2a]">
                        {batch.cropId?.name || "Fresh crop"}
                      </h3>
                      <p className="shrink-0 text-right">
                        <span className="text-lg font-bold text-[#287a3d]">
                          ৳{batch.pricePerKg}
                        </span>
                        <span className="text-xs text-[#899489]"> / kg</span>
                      </p>
                    </div>

                    <div className="mt-5 space-y-3 border-t border-[#edf0eb] pt-4">
                      <p className="flex items-center gap-2 text-xs text-[#718073]">
                        <MapPin size={15} />
                        {batch.location}
                      </p>
                      <p className="flex items-center gap-2 text-xs text-[#718073]">
                        <CalendarDays size={15} />
                        Harvest: {formatDate(batch.harvestDate)}
                      </p>
                      <p className="flex items-center gap-2 text-xs text-[#718073]">
                        <PackageCheck size={15} />
                        {batch.availableKg} kg available · Min.{" "}
                        {batch.minOrderKg} kg
                      </p>
                    </div>

                    <Link
                      href={`/batches/${batch._id}`}
                      className="mt-6 flex items-center justify-between border-t border-[#edf0eb] pt-4 text-sm font-semibold text-[#287a3d]"
                    >
                      View harvest details
                      <ArrowUpRight
                        size={17}
                        className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-10 border border-dashed border-[#dce6d8] bg-[#f8faf7] px-6 py-16 text-center">
            <Sprout className="mx-auto text-[#86a585]" size={34} />
            <h3 className="mt-4 text-lg font-semibold text-[#263b2a]">
              New harvests are on their way
            </h3>
            <p className="mt-2 text-sm text-[#788579]">
              There are no available harvests right now. Please check back soon.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default HarvestSection;
