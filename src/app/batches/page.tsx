
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    CalendarDays,
    MapPin,
    Package,
    Search,
    Sprout,
    SlidersHorizontal,
} from "lucide-react";
import axiosInstance from "@/lib/axios";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

interface Crop {
    _id: string;
    name: string;
    category: string;
    image: string;
}

interface Batch {
    _id: string;
    cropId: Crop;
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

const BatchesPage = () => {
    const [batches, setBatches] = useState<Batch[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");

    useEffect(() => {
        const fetchBatches = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await axiosInstance.get("/batches");
                setBatches(response.data.data || []);
            } catch {
                setError("We couldn't load the harvest right now. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchBatches();
    }, []);

    const categories = useMemo(() => {
        const unique = Array.from(
            new Set(batches.map((batch) => batch.cropId?.category).filter(Boolean))
        );

        return ["All", ...unique];
    }, [batches]);

    const filteredBatches = useMemo(() => {
        return batches.filter((batch) => {
            const cropName = batch.cropId?.name || "";
            const cropCategory = batch.cropId?.category || "";
            const location = batch.location || "";

            const matchesSearch = `${cropName} ${location}`
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchesCategory =
                category === "All" || cropCategory === category;

            return matchesSearch && matchesCategory;
        });
    }, [batches, search, category]);

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-BD", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });

    return (
        <>
            <Navbar />

            <main className="min-h-screen bg-[#f8faf7]">
                {/* Page intro */}
                <section className="border-b border-[#e8eee5] bg-[#f0f5ed]">
                    <div className="container-custom py-14 sm:py-16 lg:py-20">
                        <div className="max-w-2xl">
                            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#dce8d8] bg-white px-3 py-1.5 text-xs font-semibold text-[#287a3d]">
                                <Sprout size={14} />
                                HARVEST MARKETPLACE
                            </div>

                            <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#1d3523] sm:text-4xl lg:text-5xl">
                                Fresh harvest, <br className="hidden sm:block" />
                                <span className="text-[#287a3d]">straight from the source.</span>
                            </h1>

                            <p className="mt-5 max-w-xl text-sm leading-7 text-[#68766a] sm:text-base">
                                Discover upcoming harvests from verified farmer groups.
                                Choose what you need and reserve it before harvest day.
                            </p>
                        </div>

                        <div className="mt-10 grid max-w-xl grid-cols-2 gap-4 sm:gap-8">
                            <div>
                                <p className="text-2xl font-bold text-[#1d3523]">
                                    {loading ? "—" : batches.length}
                                </p>
                                <p className="mt-1 text-xs text-[#788779] sm:text-sm">
                                    Available harvests
                                </p>
                            </div>

                            <div>
                                <p className="text-2xl font-bold text-[#1d3523]">
                                    {loading
                                        ? "—"
                                        : new Set(batches.map((batch) => batch.cropId?.name)).size}
                                </p>
                                <p className="mt-1 text-xs text-[#788779] sm:text-sm">
                                    Crop varieties
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Harvest listing */}
                <section className="container-custom py-12 sm:py-16">
                    <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <p className="text-xs font-bold tracking-[2px] text-[#287a3d]">
                                THE MARKET
                            </p>
                            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#1d3523] sm:text-3xl">
                                Browse available harvest
                            </h2>
                            <p className="mt-2 text-sm text-[#788779]">
                                Find the right produce for your household.
                            </p>
                        </div>

                        <p className="text-sm text-[#68766a]">
                            Showing{" "}
                            <span className="font-bold text-[#1d3523]">
                                {filteredBatches.length}
                            </span>{" "}
                            harvests
                        </p>
                    </div>

                    {/* Search and filters */}
                    <div className="mb-8 flex flex-col gap-4 rounded-xl border border-[#e5ebe2] bg-white p-4 sm:p-5 lg:flex-row lg:items-center">
                        <div className="relative flex-1">
                            <Search
                                size={18}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#89968b]"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search crops or locations..."
                                className="h-12 w-full rounded-lg border border-[#e5ebe2] bg-[#fbfcfa] pl-11 pr-4 text-sm text-[#263b2a] outline-none transition focus:border-[#287a3d]"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <SlidersHorizontal size={17} className="shrink-0 text-[#68766a]" />
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="h-12 min-w-0 flex-1 rounded-lg border border-[#e5ebe2] bg-[#fbfcfa] px-3 text-sm text-[#354638] outline-none focus:border-[#287a3d] sm:min-w-[190px]"
                            >
                                {categories.map((item) => (
                                    <option key={item} value={item}>
                                        {item === "All" ? "All categories" : item}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Content */}
                    {loading ? (
                        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                            {Array.from({ length: 6 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="overflow-hidden rounded-xl border border-[#e5ebe2] bg-white"
                                >
                                    <div className="h-52 animate-pulse bg-[#e9eee6]" />
                                    <div className="space-y-4 p-5">
                                        <div className="h-5 w-2/3 animate-pulse rounded bg-[#e9eee6]" />
                                        <div className="h-4 w-1/2 animate-pulse rounded bg-[#e9eee6]" />
                                        <div className="h-10 animate-pulse rounded bg-[#e9eee6]" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : error ? (
                        <div className="rounded-xl border border-red-100 bg-white px-5 py-14 text-center">
                            <p className="text-sm text-red-600">{error}</p>
                            <button
                                onClick={() => window.location.reload()}
                                className="mt-4 rounded-lg bg-[#287a3d] px-5 py-2.5 text-sm font-semibold text-white"
                            >
                                Try again
                            </button>
                        </div>
                    ) : filteredBatches.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#dce5d9] bg-white px-5 py-16 text-center">
                            <Package size={32} className="mx-auto text-[#9aa99a]" />
                            <h3 className="mt-4 text-lg font-bold text-[#263b2a]">
                                No harvest found
                            </h3>
                            <p className="mt-2 text-sm text-[#788779]">
                                Try another search term or select a different category.
                            </p>
                            <button
                                onClick={() => {
                                    setSearch("");
                                    setCategory("All");
                                }}
                                className="mt-5 text-sm font-semibold text-[#287a3d] hover:underline"
                            >
                                Clear filters
                            </button>
                        </div>
                    ) : (
                        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                            {filteredBatches.map((batch) => (
                                <article
                                    key={batch._id}
                                    className="group flex flex-col overflow-hidden rounded-xl border border-[#e5ebe2] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#cbdcc8] hover:shadow-lg hover:shadow-[#1d3523]/5"
                                >
                                    <div className="relative h-52 overflow-hidden bg-[#edf2e9]">
                                        {batch.cropId?.image ? (
                                            <img
                                                src={batch.cropId.image}
                                                alt={batch.cropId.name}
                                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-[#91a38f]">
                                                <Sprout size={42} strokeWidth={1.2} />
                                            </div>
                                        )}

                                        <span className="absolute left-4 top-4 rounded-md bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#287a3d]">
                                            {batch.cropId?.category || "Fresh produce"}
                                        </span>

                                        <span className="absolute bottom-4 right-4 rounded-md bg-[#1d3523]/90 px-3 py-1.5 text-xs font-semibold text-white">
                                            {batch.availableKg} KG left
                                        </span>
                                    </div>

                                    <div className="flex flex-1 flex-col p-5">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="text-xl font-bold text-[#1d3523]">
                                                    {batch.cropId?.name || "Fresh produce"}
                                                </h3>
                                                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#788779]">
                                                    <MapPin size={13} />
                                                    {batch.location}
                                                </p>
                                            </div>

                                            <div className="shrink-0 text-right">
                                                <p className="text-lg font-bold text-[#287a3d]">
                                                    ৳{batch.pricePerKg}
                                                </p>
                                                <p className="text-[11px] text-[#89968b]">per KG</p>
                                            </div>
                                        </div>

                                        <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-5 text-[#68766a]">
                                            {batch.description}
                                        </p>

                                        <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#edf1eb] py-4">
                                            <div>
                                                <p className="flex items-center gap-1.5 text-xs text-[#89968b]">
                                                    <CalendarDays size={14} />
                                                    Harvest date
                                                </p>
                                                <p className="mt-1 text-sm font-semibold text-[#354638]">
                                                    {formatDate(batch.harvestDate)}
                                                </p>
                                            </div>

                                            <div>
                                                <p className="flex items-center gap-1.5 text-xs text-[#89968b]">
                                                    <Package size={14} />
                                                    Minimum order
                                                </p>
                                                <p className="mt-1 text-sm font-semibold text-[#354638]">
                                                    {batch.minOrderKg} KG
                                                </p>
                                            </div>
                                        </div>

                                        <Link
                                            href={`/batches/${batch._id}`}
                                            className="mt-5 flex h-11 items-center justify-center gap-2 rounded-lg bg-[#287a3d] text-sm font-semibold text-white transition hover:bg-[#1d5e2e]"
                                        >
                                            View harvest details
                                            <ArrowRight size={16} />
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </main>

            <Footer />
        </>
    );
};

export default BatchesPage;
