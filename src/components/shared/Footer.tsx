
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { cropCategories } from "@/lib/crop-categories";

const Footer = () => {
  return (
    <footer className="border-t border-[#e5ebe2] bg-[#f0f5ed]">
      <div className="container-custom py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/icon.svg"
                alt="KrishiHaat Logo"
                width={40}
                height={40}
              />
              <span className="text-xl font-bold tracking-tight text-[#1d3523]">
                Krishi<span className="text-[#287a3d]">Haat</span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-[#68766a]">
              Bringing farmers and households closer through fresh harvest
              pre-orders. Know where your food comes from.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="mb-5 text-sm font-bold text-[#263b2a]">
              Explore
            </h3>
            <ul className="space-y-3 text-sm text-[#68766a]">
              <li>
                <Link href="/" className="transition-colors hover:text-[#287a3d]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/batches" className="transition-colors hover:text-[#287a3d]">
                  Browse Harvest
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-[#287a3d]">
                  About KrishiHaat
                </Link>
              </li>
            </ul>
          </div>

          {/* Crop categories */}
          <div>
            <h3 className="mb-5 text-sm font-bold text-[#263b2a]">
              Crop Categories
            </h3>
            <ul className="space-y-3 text-sm text-[#68766a]">
              {cropCategories
                .filter((category) => category !== "All")
                .map((category) => (
                  <li key={category}>
                    <Link
                      href={`/batches?category=${encodeURIComponent(category)}`}
                      className="transition-colors hover:text-[#287a3d]"
                    >
                      {category}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="mb-5 text-sm font-bold text-[#263b2a]">
              Your Account
            </h3>
            <ul className="space-y-3 text-sm text-[#68766a]">
              <li>
                <Link href="/login" className="transition-colors hover:text-[#287a3d]">
                  Log in
                </Link>
              </li>
              <li>
                <Link href="/register" className="transition-colors hover:text-[#287a3d]">
                  Create an account
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact and social */}
          <div>
            <h3 className="mb-5 text-sm font-bold text-[#263b2a]">Contact</h3>
            <p className="text-sm leading-6 text-[#68766a]">
              Contact details coming soon.
            </p>

            <h4 className="mb-3 mt-6 text-sm font-bold text-[#263b2a]">
              Follow us
            </h4>
            <div className="inline-flex items-center gap-2 text-sm text-[#68766a]">
              <span
                aria-hidden="true"
                className="flex size-9 items-center justify-center rounded-full border border-[#dce5d9] bg-white text-lg font-bold text-[#263b2a]"
              >
                X
              </span>
              <span>X profile coming soon</span>
            </div>
            <p className="mt-2 text-xs text-[#788779]">
              Social links coming soon.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#dce5d9] pt-6 text-xs text-[#788779] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 KrishiHaat. All rights reserved.</p>

          <Link
            href="/batches"
            className="inline-flex items-center gap-1.5 font-semibold text-[#287a3d] hover:text-[#1d5e2e]"
          >
            Explore fresh harvest <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
