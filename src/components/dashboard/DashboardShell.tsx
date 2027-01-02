"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  ReceiptText,
  ShoppingBag,
  Sprout,
  SunMoon,
  UserRound,
  Users,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { THEME_STORAGE_KEY } from "@/lib/theme";
import NotificationBell from "./NotificationBell";

type Role = "user" | "operator" | "admin";

interface DashboardShellProps {
  children: React.ReactNode;
}

const menuItems = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
    { label: "My orders", href: "/dashboard/user/orders", icon: ShoppingBag },
    { label: "Payment history", href: "/dashboard/user/payments", icon: CreditCard },
    { label: "Profile", href: "/dashboard/profile", icon: UserRound },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
    { label: "Add batch", href: "/dashboard/operator/add-batch", icon: Plus },
    { label: "My batches", href: "/dashboard/operator/my-batches", icon: Package },
    { label: "Profile", href: "/dashboard/profile", icon: UserRound },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage crops", href: "/dashboard/admin/crops", icon: Sprout },
    { label: "Manage users", href: "/dashboard/admin/users", icon: Users },
    { label: "All batches", href: "/dashboard/admin/batches", icon: Package },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: ReceiptText },
    { label: "Profile", href: "/dashboard/profile", icon: UserRound },
  ],
};

const roleHome: Record<Role, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

const DashboardShell = ({ children }: DashboardShellProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const user = session?.user as
    | {
        name?: string;
        email?: string;
        role?: Role;
        isVerified?: boolean;
      }
    | undefined;
  const role = user?.role;
  const validRole = role === "user" || role === "operator" || role === "admin";

  useEffect(() => {
    if (isPending) return;

    if (!session || !validRole || !role) {
      const currentPath = `${window.location.pathname}${window.location.search}`;
      sessionStorage.setItem("krishihaat.returnTo", currentPath);
      router.replace(`/login?redirect=${encodeURIComponent(currentPath)}`);
      return;
    }

    if (pathname !== "/dashboard/profile" && !pathname.startsWith(roleHome[role])) {
      router.replace(roleHome[role]);
    }
  }, [isPending, session, validRole, role, pathname, router]);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await authClient.signOut();
      window.localStorage.removeItem("krishihaat.accessToken");
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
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

  if (isPending || !session || !validRole || !role) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#f5f6ef]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#e5b637] border-t-transparent" />
      </div>
    );
  }

  const verificationPending = role === "operator" && user?.isVerified !== true;
  const items = verificationPending
    ? menuItems.operator.filter(
        (item) => item.href !== "/dashboard/operator/add-batch"
      )
    : menuItems[role];
  const currentItem = items.find(
    (item) =>
      pathname === item.href ||
      (item.href !== roleHome[role] && pathname.startsWith(`${item.href}/`))
  );

  const sidebarContent = (
    <>
      <div
        className={`flex min-h-[82px] items-center justify-between border-b border-dashed border-[#c3a630]/70 px-4 ${
          sidebarCollapsed ? "lg:justify-center lg:px-2" : ""
        }`}
      >
        <Link
          href="/"
          onClick={() => setSidebarOpen(false)}
          className={`flex items-center gap-2.5 ${
            sidebarCollapsed ? "lg:justify-center" : ""
          }`}
        >
          <Image src="/icon.svg" alt="KrishiHaat" width={34} height={34} />
          <span
            className={`text-lg font-bold tracking-tight text-[#f6f3df] ${
              sidebarCollapsed ? "lg:hidden" : ""
            }`}
          >
            Krishi<span className="text-[#e4c23f]">Haat</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
          aria-label={sidebarCollapsed ? "Expand dashboard sidebar" : "Collapse dashboard sidebar"}
          aria-expanded={!sidebarCollapsed}
          aria-controls="dashboard-sidebar"
          title={sidebarCollapsed ? "Expand dashboard sidebar" : "Collapse dashboard sidebar"}
          className={`hidden rounded-md p-1.5 text-[#e6e8d8] transition hover:bg-white/10 lg:flex ${
            sidebarCollapsed ? "lg:absolute lg:right-1 lg:top-1" : ""
          }`}
        >
          {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <nav
        aria-label="Dashboard navigation"
        className={`flex-1 space-y-1 py-6 ${
          sidebarCollapsed ? "px-2 lg:px-1" : "px-3"
        }`}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== roleHome[role] && pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              aria-current={active ? "page" : undefined}
              aria-label={item.label}
              title={sidebarCollapsed ? item.label : undefined}
              className={`flex items-center gap-3 rounded-r-full border-l-[3px] py-3 text-sm font-medium transition-colors ${
                active
                  ? "border-[#e5c33d] bg-[#36533a] text-white"
                  : "border-transparent text-[#d7decf] hover:bg-white/10 hover:text-white"
              } ${sidebarCollapsed ? "px-3 lg:justify-center lg:px-1" : "px-3"}`}
            >
              <Icon className="shrink-0" size={18} strokeWidth={1.8} />
              <span className={sidebarCollapsed ? "lg:hidden" : ""}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      <div
        className={`space-y-1 border-t border-white/10 py-3 ${
          sidebarCollapsed ? "px-2 lg:px-1" : "px-3"
        }`}
      >
        <Link
          href="/"
          onClick={() => setSidebarOpen(false)}
          title={sidebarCollapsed ? "Back to site" : undefined}
          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#d7decf] transition hover:bg-white/10 hover:text-white ${
            sidebarCollapsed ? "lg:justify-center lg:px-1" : ""
          }`}
        >
          <Home size={17} className="shrink-0" />
          <span className={sidebarCollapsed ? "lg:hidden" : ""}>Back to site</span>
          <ArrowUpRight size={14} className={sidebarCollapsed ? "lg:hidden" : "ml-auto"} />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          aria-label={loggingOut ? "Logging out" : "Log out"}
          title={sidebarCollapsed ? "Log out" : undefined}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#e6cf98] transition hover:bg-white/10 disabled:opacity-50 ${
            sidebarCollapsed ? "lg:justify-center lg:px-1" : ""
          }`}
        >
          <LogOut size={17} className="shrink-0" />
          <span className={sidebarCollapsed ? "lg:hidden" : ""}>
            {loggingOut ? "Logging out..." : "Logout"}
          </span>
        </button>
      </div>
    </>
  );

  return (
    <div className="fixed inset-0 z-[60] flex overflow-hidden bg-[#f5f6ef]">
      <aside
        id="dashboard-sidebar"
        className={`relative hidden h-full shrink-0 flex-col bg-[#18351e] transition-[width] duration-200 lg:flex ${
          sidebarCollapsed ? "w-[76px]" : "w-[220px]"
        }`}
      >
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close dashboard navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-[70] bg-black/50 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-[80] flex w-[260px] flex-col bg-[#18351e] shadow-2xl transition-transform duration-200 lg:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="z-20 flex h-[58px] shrink-0 items-center justify-between border-b border-[#e6e9dc] bg-white px-4 sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open dashboard navigation"
              className="rounded-md p-1.5 text-[#29462d] hover:bg-[#f1f3e9] lg:hidden"
            >
              <Menu size={20} />
            </button>
            <Link
              href="/"
              className="flex items-center gap-2 text-sm text-[#6f796d] hover:text-[#29462d]"
            >
              <Home size={16} />
              <span>Home</span>
            </Link>
            {currentItem && (
              <>
                <span className="text-[#c1c8bb]">/</span>
                <span className="hidden text-sm font-medium text-[#29462d] sm:inline">
                  {currentItem.label}
                </span>
              </>
            )}
          </div>

          <div className="flex min-w-0 items-center gap-2.5">
            <NotificationBell />
            <button
              type="button"
              onClick={handleThemeToggle}
              aria-label="Toggle light and dark mode"
              title="Toggle light and dark mode"
              className="rounded-full p-2 text-[#536256] transition hover:bg-[#f1f3e9] hover:text-[#29462d]"
            >
              <SunMoon size={17} />
            </button>
            <div className="hidden min-w-0 text-right sm:block">
              <p className="truncate text-xs font-semibold text-[#273b2b]">
                {user?.name || "KrishiHaat User"}
              </p>
              <p className="truncate text-[10px] text-[#7c8678]">
                {user?.email || ""}
              </p>
            </div>
            <span className="hidden rounded-full bg-[#e8f0df] px-2.5 py-1 text-[10px] font-semibold capitalize text-[#315c37] sm:inline-flex">
              {role === "user" ? "Buyer" : role}
            </span>
            <span
              aria-label={user?.name || "User"}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#e7ddab] bg-[#18351e] text-xs font-bold text-white"
            >
              {user?.name?.trim().charAt(0).toUpperCase() || "U"}
            </span>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
            {verificationPending && (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-amber-900">
                <Clock3 size={19} className="mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-bold">
                    Your account is waiting for admin verification.
                  </p>
                  <p className="mt-1 text-xs leading-5 text-amber-800">
                    You can view your dashboard, but you cannot create or manage
                    harvest batches until an admin verifies your account.
                  </p>
                </div>
              </div>
            )}
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardShell;
