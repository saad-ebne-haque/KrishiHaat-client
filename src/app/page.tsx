
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Sprout,
} from "lucide-react";
import HarvestSection from "@/components/home/HarvestSection";
import Reveal from "@/components/home/Reveal";

export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="overflow-hidden">
        <div className="container-custom grid min-h-[590px] items-center gap-12 py-16 lg:grid-cols-[1fr_0.95fr] lg:py-20">
          <Reveal className="max-w-xl">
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
          </Reveal>

          {/* Hero image */}
          <Reveal className="relative mx-auto w-full max-w-[570px]" delay={0.12}>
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
          </Reveal>
        </div>
      </section>

      {/* Harvest showcase */}
      <Reveal>
        <HarvestSection />
      </Reveal>

      {/* How it works */}
      <section className="bg-[#eff5ec] py-20">
        <Reveal className="container-custom">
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
            ].map((step, index) => (
              <Reveal key={step.number} delay={index * 0.08}>
                <p className="font-serif text-3xl italic text-[#83a183]">
                  {step.number}
                </p>
                <h3 className="mt-5 text-lg font-semibold text-[#263b2a]">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-sm text-sm leading-7 text-[#718073]">
                  {step.description}
                </p>
              </Reveal>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Closing CTA */}
      <section className="bg-[#203d29] py-16 text-white">
        <Reveal className="container-custom flex flex-col justify-between gap-8 md:flex-row md:items-center">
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
        </Reveal>
      </section>
    </main>
  );
}
