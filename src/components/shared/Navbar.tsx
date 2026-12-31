import Link from "next/link";
import { ArrowUpRight, Sprout } from "lucide-react";

const Navbar = () => {
  return (
    <header className="sticky top-0 z-50 border-b border-[#e8eee5] bg-[#f8faf7]/95 backdrop-blur-md">
      <nav className="container-custom flex h-[76px] items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#287a3d] text-white">
            <Sprout size={23} strokeWidth={1.8} />
          </div>

          <div>
            <p className="text-[21px] font-bold tracking-tight text-[#1d3523]">
              Krishi<span className="text-[#287a3d]">Haat</span>
            </p>
            <p className="text-[9px] font-medium tracking-[2px] text-[#788779]">
              FRESH FROM THE FARM
            </p>
          </div>
        </Link>

        {/* Navigation */}
        <div className="hidden items-center gap-9 md:flex">
          <Link
            href="/"
            className="text-sm font-semibold text-[#287a3d]"
          >
            Home
          </Link>
          <Link
            href="/batches"
            className="text-sm text-[#536256] transition-colors hover:text-[#287a3d]"
          >
            Browse Harvest
          </Link>
          <Link
            href="/about"
            className="text-sm text-[#536256] transition-colors hover:text-[#287a3d]"
          >
            About Us
          </Link>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden px-3 py-2 text-sm font-semibold text-[#354638] transition-colors hover:text-[#287a3d] sm:block"
          >
            Log in
          </Link>

          <Link
            href="/register"
            className="flex items-center gap-2 rounded-lg bg-[#287a3d] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1d5e2e]"
          >
            Get Started
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;