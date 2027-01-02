
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  UserRound,
  Sprout,
  Plus,
  Package,
  Users,
  ReceiptText,
  Menu,
  X,
  LogOut,
  ArrowUpRight,
  Clock3,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type Role = "user" | "operator" | "admin";

interface DashboardShellProps {
  children: React.ReactNode;
}

const menuItems = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
    { label: "Payments", href: "/dashboard/user/payments", icon: CreditCard },
    { label: "My Profile", href: "/dashboard/profile", icon: UserRound },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
    { label: "Add Batch", href: "/dashboard/operator/add-batch", icon: Plus },
    { label: "My Batches", href: "/dashboard/operator/my-batches", icon: Package },
    { label: "My Profile", href: "/dashboard/profile", icon: UserRound },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage Crops", href: "/dashboard/admin/crops", icon: Sprout },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    { label: "All Batches", href: "/dashboard/admin/batches", icon: Package },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: ReceiptText },
    { label: "My Profile", href: "/dashboard/profile", icon: UserRound },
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
  const validRole =
    role === "user" || role === "operator" || role === "admin";

  useEffect(() => {
    if (isPending) return;

    if (!session || !validRole || !role) {
      const currentPath = `${window.location.pathname}${window.location.search}`;
      sessionStorage.setItem("krishihaat.returnTo", currentPath);
      router.replace(`/login?redirect=${encodeURIComponent(currentPath)}`);
      return;
    }

    const isProfilePage = pathname === "/dashboard/profile";
    const expectedHome = roleHome[role];

    if (!isProfilePage && !pathname.startsWith(expectedHome)) {
      router.replace(expectedHome);
    }
  }, [isPending, session, validRole, role, pathname, router]);

  const [roleLabel] = useState({
    user: "Buyer Account",
    operator: "Operator Account",
    admin: "Administrator",
  });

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

  if (isPending || !session || !validRole || !role) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f8faf7]">
        <div className="h-8 w-8 animate-spin border-2 border-[#287a3d] border-t-transparent" />
      </div>
    );
  }

  const verificationPending =
    role === "operator" && user?.isVerified !== true;

  const items =
    verificationPending
      ? menuItems.operator.filter(
          (item) => item.href !== "/dashboard/operator/add-batch"
        )
      : menuItems[role];

  const sidebarContent = (
    <>
      <div
        className={`relative flex items-center justify-between border-b border-[#e5ebe2] py-5 ${
          sidebarCollapsed ? "px-2 lg:justify-center" : "px-5"
        }`}
      >
        <Link
          href="/"
          onClick={() => setSidebarOpen(false)}
          className={`flex items-center gap-2.5 ${
            sidebarCollapsed ? "lg:justify-center" : ""
          }`}
        >
          <Image
            src="/icon.svg"
            alt="KrishiHaat Logo"
            width={36}
            height={36}
          />
          <span
            className={`text-lg font-bold tracking-tight text-[#1d3523] ${
              sidebarCollapsed ? "lg:hidden" : ""
            }`}
          >
            Krishi<span className="text-[#287a3d]">Haat</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
          aria-label={
            sidebarCollapsed
              ? "Expand dashboard sidebar"
              : "Collapse dashboard sidebar"
          }
          aria-expanded={!sidebarCollapsed}
          aria-controls="dashboard-sidebar"
          title={
            sidebarCollapsed
              ? "Expand dashboard sidebar"
              : "Collapse dashboard sidebar"
          }
          className={`hidden rounded p-1.5 text-[#657366] transition-colors hover:bg-[#f5f8f3] hover:text-[#287a3d] lg:flex ${
            sidebarCollapsed ? "lg:absolute lg:right-1 lg:top-1" : ""
          }`}
        >
          {sidebarCollapsed ? (
            <ChevronRight size={18} />
          ) : (
            <ChevronLeft size={18} />
          )}
        </button>
      </div>

      <div
        className={`border-b border-[#e5ebe2] py-5 ${
          sidebarCollapsed
            ? "px-2 text-center lg:flex lg:justify-center"
            : "px-5"
        }`}
      >
        {sidebarCollapsed && (
          <span
            aria-label={user?.name || "KrishiHaat User"}
            title={`${user?.name || "KrishiHaat User"}${user?.email ? ` · ${user.email}` : ""}`}
            className="hidden h-9 w-9 items-center justify-center rounded-full bg-[#edf6ed] text-sm font-bold text-[#287a3d] lg:flex"
          >
            {user?.name?.trim().charAt(0).toUpperCase() || "U"}
          </span>
        )}
        <div className={sidebarCollapsed ? "lg:hidden" : ""}>
          <p className="text-sm font-semibold text-[#263b2a]">
            {user?.name || "KrishiHaat User"}
          </p>
          <p className="mt-1 break-all text-xs text-[#788779]">
            {user?.email || ""}
          </p>
          <span className="mt-3 inline-block bg-[#edf6ed] px-2.5 py-1 text-[11px] font-semibold text-[#287a3d]">
            {roleLabel[role]}
          </span>
        </div>
      </div>

      <nav
        className={`flex-1 space-y-1 py-5 ${
          sidebarCollapsed ? "px-2 lg:px-1" : "px-3"
        }`}
      >
        <p
          className={`mb-3 px-3 text-[10px] font-bold tracking-[1.5px] text-[#9aa69b] ${
            sidebarCollapsed ? "lg:hidden" : ""
          }`}
        >
          WORKSPACE
        </p>

        {items.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href !== `/dashboard/${role}` &&
              pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              aria-current={active ? "page" : undefined}
              aria-label={item.label}
              title={sidebarCollapsed ? item.label : undefined}
              className={`flex items-center gap-3 border-l-[3px] py-3 text-sm font-medium transition-colors ${
                active
                  ? "border-[#287a3d] bg-[#edf6ed] text-[#287a3d]"
                  : "border-transparent text-[#657366] hover:bg-[#f5f8f3] hover:text-[#287a3d]"
              } ${sidebarCollapsed ? "px-3 lg:justify-center lg:px-1" : "px-3"}`}
            >
              <Icon className="shrink-0" size={18} strokeWidth={1.8} />
              <span className={sidebarCollapsed ? "lg:hidden" : ""}>
                {item.label}
              </span>
            </Link>
          );
        })}

        <Link
          href="/batches"
          onClick={() => setSidebarOpen(false)}
          aria-label="Browse Harvest"
          title={sidebarCollapsed ? "Browse Harvest" : undefined}
          className="mt-5 flex items-center justify-between border-t border-[#e5ebe2] px-3 pt-5 text-sm font-medium text-[#657366] hover:text-[#287a3d]"
        >
          <span
            className={`flex items-center gap-3 ${
              sidebarCollapsed ? "lg:justify-center" : ""
            }`}
          >
            <Sprout className="shrink-0" size={18} />
            <span className={sidebarCollapsed ? "lg:hidden" : ""}>
              Browse Harvest
            </span>
          </span>
          <ArrowUpRight
            className={sidebarCollapsed ? "lg:hidden" : ""}
            size={15}
          />
        </Link>
      </nav>

      <div
        className={`border-t border-[#e5ebe2] ${
          sidebarCollapsed ? "p-2" : "p-4"
        }`}
      >
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          aria-label={loggingOut ? "Logging out" : "Log out"}
          title={sidebarCollapsed ? "Log out" : undefined}
          className={`flex w-full items-center gap-3 py-3 text-sm font-semibold text-[#a34438] transition-colors hover:bg-red-50 disabled:opacity-50 ${
            sidebarCollapsed ? "justify-center px-2 lg:px-0" : "px-3"
          }`}
        >
          <LogOut className="shrink-0" size={18} />
          <span className={sidebarCollapsed ? "lg:hidden" : ""}>
            {loggingOut ? "Logging out..." : "Log out"}
          </span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-[70vh] bg-[#f8faf7]">
      <div className="container-custom py-5 lg:py-8">
        <div className="mb-5 flex items-center justify-between border border-[#e5ebe2] bg-white px-4 py-3 lg:hidden">
          <p className="text-sm font-bold text-[#1d3523]">
            Dashboard
          </p>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
            className="p-1 text-[#287a3d]"
          >
            {sidebarOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>

        {sidebarOpen && (
          <button
            aria-label="Close sidebar overlay"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-[60] bg-black/40 lg:hidden"
          />
        )}

        <div
          className={`grid gap-6 transition-[grid-template-columns] duration-200 ${
            sidebarCollapsed
              ? "lg:grid-cols-[76px_minmax(0,1fr)]"
              : "lg:grid-cols-[245px_minmax(0,1fr)]"
          }`}
        >
          <aside
            id="dashboard-sidebar"
            className={`relative hidden min-h-[650px] flex-col border border-[#e5ebe2] bg-white lg:sticky lg:top-24 lg:flex lg:h-[calc(100vh-120px)] lg:min-h-[600px] ${
              sidebarCollapsed ? "items-stretch" : ""
            }`}
          >
            {sidebarContent}
          </aside>

          <aside
            className={`fixed inset-y-0 left-0 z-[70] flex w-[280px] flex-col border-r border-[#e5ebe2] bg-white shadow-xl transition-transform duration-200 lg:hidden ${
              sidebarOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            {sidebarContent}
          </aside>

          <div className="min-w-0">
            {verificationPending && (
              <div className="mb-5 flex items-start gap-3 border border-amber-200 bg-amber-50 px-4 py-4 text-amber-900">
                <Clock3 size={19} className="mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-bold">
                    Your account is waiting for admin verification.
                  </p>
                  <p className="mt-1 text-xs leading-5 text-amber-800">
                    You can view your dashboard, but you cannot create or
                    manage harvest batches until an admin verifies your account.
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
