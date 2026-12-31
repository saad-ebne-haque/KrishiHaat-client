import Link from "next/link";
import { ArrowUpRight, Sprout } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t border-[#e5ebe2] bg-[#f0f5ed]">
      <div className="container-custom py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#287a3d] text-white">
                <Sprout size={23} />
              </div>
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
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#dce5d9] pt-6 text-xs text-[#788779] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} KrishiHaat. All rights reserved.</p>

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