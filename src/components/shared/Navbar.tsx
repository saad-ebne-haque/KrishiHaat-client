
"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

const Navbar = () => {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Browse Harvest", href: "/batches" },
    { name: "About Us", href: "/about" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#e8eee5] bg-[#f8faf7]/95 backdrop-blur-md">
      <nav className="container-custom flex h-[76px] items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/icon.svg"
            alt="KrishiHaat Logo"
            width={40}
            height={40}
            priority
          />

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
          {navLinks.map((link) => {
            const active = isActive(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "text-[#287a3d]"
                    : "text-[#536256] hover:text-[#287a3d]"
                }`}
              >
                {link.name}

                {active && (
                  <span className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#287a3d]" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            aria-current={isActive("/login") ? "page" : undefined}
            className={`hidden px-3 py-2 text-sm font-semibold transition-colors sm:block ${
              isActive("/login")
                ? "text-[#287a3d]"
                : "text-[#354638] hover:text-[#287a3d]"
            }`}
          >
            Log in
          </Link>

          <Link
            href="/register"
            aria-current={isActive("/register") ? "page" : undefined}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
              isActive("/register")
                ? "bg-[#1d5e2e]"
                : "bg-[#287a3d] hover:bg-[#1d5e2e]"
            } text-white`}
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
