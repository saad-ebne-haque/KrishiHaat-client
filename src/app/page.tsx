
import Link from "next/link";
import { Suspense } from "react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  MapPin,
  PackageCheck,
  Sprout,
} from "lucide-react";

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

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function getBatches(): Promise<Batch[]> {
  try {
    const response = await fetch(`${API_URL}/batches`, {
      cache: "no-store",
    });

    if (!response.ok) return [];

    const result = await response.json();

    return Array.isArray(result.data) ? result.data.slice(0, 6) : [];
  } catch {
    return [];
  }
}

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function Home() {
  return (
    <>
      <Navbar />

      <main>
        {/* Hero */}
        <section className="overflow-hidden">
          <div className="container-custom grid min-h-[590px] items-center gap-12 py-16 lg:grid-cols-[1fr_0.95fr] lg:py-20">
            <div className="max-w-xl">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#dce8d7] bg-[#eff6eb] px-3.5 py-2 text-xs font-semibold tracking-wide text-[#287a3d]">
                <Sprout size={15} />
                A BETTER WAY TO BUY FRESH
              </div>

              <h1 className="text-5xl leading-[1.12] font-semibold tracking-[-2.5px] text-[#203525] sm:text-6xl lg:text-[68px]">
                Good food
                <br />
                starts with
                <br />
                <span className="font-serif font-normal italic text-[#39834a]">
                  good roots.
                </span>
              </h1>

              <p className="mt-7 max-w-md text-base leading-8 text-[#68766a]">
                Get closer to where your food grows. Pre-order fresh harvest
                directly from verified farmers and bring the best of the farm
                to your table.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  href="/batches"
                  className="inline-flex items-center gap-3 rounded-lg bg-[#287a3d] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#1d5e2e]"
                >
                  Explore harvest
                  <ArrowUpRight size={17} />
                </Link>

                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 px-3 py-3 text-sm font-semibold text-[#354638] transition-colors hover:text-[#287a3d]"
                >
                  How it works
                  <ArrowRight size={16} />
                </Link>
              </div>

              <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[#e5ebe2] pt-6">
                <div>
                  <p className="text-xl font-semibold text-[#203525]">Direct</p>
                  <p className="mt-1 text-xs text-[#829084]">From local farms</p>
                </div>
                <div className="h-9 w-px bg-[#dfe7dc]" />
                <div>
                  <p className="text-xl font-semibold text-[#203525]">Fresh</p>
                  <p className="mt-1 text-xs text-[#829084]">Harvest-led sourcing</p>
                </div>
                <div className="h-9 w-px bg-[#dfe7dc]" />
                <div>
                  <p className="text-xl font-semibold text-[#203525]">Fair</p>
                  <p className="mt-1 text-xs text-[#829084]">A closer connection</p>
                </div>
              </div>
            </div>

            {/* Hero image */}
            <div className="relative mx-auto w-full max-w-[570px]">
              <div className="absolute -top-5 -right-5 h-36 w-36 rounded-full bg-[#e8f0df]" />

              <div className="relative overflow-hidden rounded-[4px]">
                <img
                  src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1100&q=85"
                  alt="Green agricultural fields in the countryside"
                  className="h-[460px] w-full object-cover sm:h-[530px]"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#102c1a]/50 via-transparent to-transparent" />

                <div className="absolute right-5 bottom-5 left-5 flex items-end justify-between text-white">
                  <div>
                    <p className="text-xs tracking-[2px] text-white/75">
                      FROM THE LAND
                    </p>
                    <p className="mt-2 font-serif text-2xl italic">
                      Grown with care.
                    </p>
                  </div>
                  <div className="rounded-full border border-white/40 p-3">
                    <Sprout size={23} />
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-7 -left-5 hidden max-w-[220px] border border-[#e4eade] bg-white p-5 shadow-[0_12px_35px_rgba(30,55,35,0.08)] sm:block">
                <p className="text-xs font-medium tracking-wide text-[#849185]">
                  THE KRISHIHAAT PROMISE
                </p>
                <p className="mt-2 text-sm leading-6 font-semibold text-[#263b2a]">
                  Know your farmer. Know your harvest.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Harvest showcase */}
        <Suspense fallback={<HarvestSkeleton />}>
          <HarvestSection />
        </Suspense>

        {/* How it works */}
        <section className="bg-[#eff5ec] py-20">
          <div className="container-custom">
            <div className="max-w-xl">
              <p className="text-xs font-bold tracking-[2px] text-[#39834a]">
                SIMPLE BY NATURE
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#203525] sm:text-4xl">
                From the field to your family.
              </h2>
              <p className="mt-4 text-sm leading-7 text-[#718073]">
                A straightforward way to plan your fresh produce while
                supporting the people who grow it.
              </p>
            </div>

            <div className="mt-12 grid gap-8 border-t border-[#dce6d8] pt-8 md:grid-cols-3">
              {[
                {
                  number: "01",
                  title: "Find your harvest",
                  description:
                    "Browse upcoming harvests from verified farming groups and find the produce you need.",
                },
                {
                  number: "02",
                  title: "Reserve your share",
                  description:
                    "Choose your quantity, place a pre-order and complete your payment securely.",
                },
                {
                  number: "03",
                  title: "Follow its journey",
                  description:
                    "Keep track of your order as the harvest moves from the farm towards delivery.",
                },
              ].map((step) => (
                <div key={step.number}>
                  <p className="font-serif text-3xl italic text-[#83a183]">
                    {step.number}
                  </p>
                  <h3 className="mt-5 text-lg font-semibold text-[#263b2a]">
                    {step.title}
                  </h3>
                  <p className="mt-3 max-w-sm text-sm leading-7 text-[#718073]">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="bg-[#203d29] py-16 text-white">
          <div className="container-custom flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-semibold tracking-[2px] text-[#a9c9a5]">
                A CLOSER CONNECTION TO YOUR FOOD
              </p>
              <h2 className="mt-3 max-w-xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
                Your next fresh meal starts at the farm.
              </h2>
            </div>

            <Link
              href="/batches"
              className="inline-flex w-fit items-center gap-3 rounded-lg bg-[#f1f5e9] px-6 py-3.5 text-sm font-semibold text-[#203d29] transition-colors hover:bg-white"
            >
              Browse available harvests
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

async function HarvestSection() {
  const batches = await getBatches();

  return (
    <section className="border-t border-[#e9eee6] bg-white py-20">
      <div className="container-custom">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[2px] text-[#39834a]">
              WHAT'S GROWING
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

        {batches.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch) => (
              <article
                key={batch._id}
                className="group overflow-hidden border border-[#e8ede5] bg-white transition-shadow hover:shadow-[0_12px_35px_rgba(30,55,35,0.08)]"
              >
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
                      {batch.availableKg} kg available · Min. {batch.minOrderKg} kg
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
}

function HarvestSkeleton() {
  return (
    <section className="border-t border-[#e9eee6] bg-white py-20">
      <div className="container-custom">
        <div className="h-8 w-64 animate-pulse bg-[#e8eee5]" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-80 animate-pulse bg-[#f0f4ed]"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
