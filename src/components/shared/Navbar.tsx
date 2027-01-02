
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  SunMoon,
  UserRound,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { THEME_STORAGE_KEY } from "@/lib/theme";

const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | {
        name?: string;
        email?: string;
        role?: string;
      }
    | undefined;

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "operator"
        ? "/dashboard/operator"
        : "/dashboard/user";

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Browse Harvest", href: "/batches" },
    { name: "AI Assistant", href: "/ai-assistant" },
    { name: "About Us", href: "/about" },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const getInitials = (name?: string) => {
    if (!name?.trim()) return "U";

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  const handleLogout = async () => {
    await authClient.signOut();
    window.localStorage.removeItem("krishihaat.accessToken");
    setDropdownOpen(false);
    setMenuOpen(false);
    router.replace("/login");
    router.refresh();
  };

  const handleThemeToggle = () => {
    const nextTheme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch (error) {
      console.error("Could not save the theme preference.", error);
    }
  };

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

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`relative py-2 text-sm font-semibold transition-colors ${
                isActive(link.href)
                  ? "text-[#287a3d]"
                  : "text-[#536256] hover:text-[#287a3d]"
              }`}
            >
              {link.name}

              {isActive(link.href) && (
                <span className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-[#287a3d]" />
              )}
            </Link>
          ))}
        </div>

        {/* Right Side */}
        <div className="relative flex items-center gap-3">
          <button
            type="button"
            onClick={handleThemeToggle}
            aria-label="Toggle light and dark mode"
            title="Toggle light and dark mode"
            className="rounded-lg border border-[#e2e9df] bg-white p-2 text-[#354638] transition-colors hover:bg-[#edf3e9]"
          >
            <SunMoon size={19} aria-hidden="true" />
          </button>

          {!isPending &&
            (session && user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  aria-expanded={dropdownOpen}
                  aria-label="Open account menu"
                  className="flex items-center gap-2 rounded-full border border-[#e2e9df] bg-white p-1.5 pr-3 transition-colors hover:border-[#287a3d]"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#287a3d] text-sm font-bold text-white">
                    {getInitials(user.name)}
                  </span>

                  <span className="hidden max-w-[110px] truncate text-sm font-semibold text-[#263b2a] sm:block">
                    {user.name || "My Account"}
                  </span>

                  <ChevronDown
                    size={16}
                    className={`text-[#68766a] transition-transform ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {/* Account Dropdown */}
                {dropdownOpen && (
                  <div className="absolute top-full right-0 z-[60] mt-3 w-[260px] overflow-hidden rounded-xl border border-[#e5ebe2] bg-white shadow-[0_12px_35px_rgba(25,50,30,0.12)]">
                    <div className="border-b border-[#edf1eb] px-4 py-4">
                      <p className="truncate text-sm font-bold text-[#263b2a]">
                        {user.name || "User"}
                      </p>
                      <p className="mt-1 truncate text-xs text-[#788779]">
                        {user.email}
                      </p>
                      <span className="mt-2 inline-block rounded-md bg-[#edf5eb] px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#287a3d]">
                        {user.role || "user"}
                      </span>
                    </div>

                    <div className="p-2">
                      <Link
                        href={dashboardHref}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#354638] transition-colors hover:bg-[#f0f5ed] hover:text-[#287a3d]"
                      >
                        <LayoutDashboard size={17} />
                        Dashboard
                      </Link>

                      <Link
                        href="/dashboard/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#354638] transition-colors hover:bg-[#f0f5ed] hover:text-[#287a3d]"
                      >
                        <UserRound size={17} />
                        My Profile
                      </Link>

                      <div className="my-1 border-t border-[#edf1eb]" />

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                      >
                        <LogOut size={17} />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-3 md:flex">
                <Link
                  href="/login"
                  className="px-3 py-2 text-sm font-semibold text-[#354638] transition-colors hover:text-[#287a3d]"
                >
                  Log in
                </Link>

                <Link
                  href="/register"
                  className="rounded-lg bg-[#287a3d] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1d5e2e]"
                >
                  Get Started
                </Link>
              </div>
            ))}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="rounded-lg p-2 text-[#354638] hover:bg-[#edf3e9] lg:hidden"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="border-t border-[#e8eee5] bg-[#f8faf7] px-6 py-5 lg:hidden">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-2 text-sm font-semibold ${
                  isActive(link.href)
                    ? "text-[#287a3d]"
                    : "text-[#536256]"
                }`}
              >
                {link.href === "/ai-assistant" && (
                  <MessageCircle size={16} />
                )}
                {link.name}
              </Link>
            ))}

            {!isPending &&
              (session && user ? (
                <>
                  <Link
                    href={dashboardHref}
                    onClick={() => setMenuOpen(false)}
                    className="text-sm font-semibold text-[#287a3d]"
                  >
                    Dashboard
                  </Link>

                  <Link
                    href="/dashboard/profile"
                    onClick={() => setMenuOpen(false)}
                    className="text-sm font-semibold text-[#536256]"
                  >
                    My Profile
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="text-left text-sm font-semibold text-red-600"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="text-sm font-semibold text-[#354638]"
                  >
                    Log in
                  </Link>

                  <Link
                    href="/register"
                    onClick={() => setMenuOpen(false)}
                    className="text-sm font-semibold text-[#287a3d]"
                  >
                    Get Started
                  </Link>
                </>
              ))}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
