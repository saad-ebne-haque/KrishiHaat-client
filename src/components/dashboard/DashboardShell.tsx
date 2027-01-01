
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

const DashboardShell = ({ children }: DashboardShellProps) => {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [sidebarOpen, setSidebarOpen] = useState(false);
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

  const roleHome: Record<Role, string> = {
    user: "/dashboard/user",
    operator: "/dashboard/operator",
    admin: "/dashboard/admin",
  };

  useEffect(() => {
    if (isPending) return;

    if (!session || !validRole || !role) {
      router.replace("/login");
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

  if (role === "operator" && user?.isVerified !== true) {
    if (pathname !== "/dashboard/profile") {
      return (
        <div className="flex min-h-[60vh] items-center justify-center bg-[#f8faf7] px-4">
          <div className="max-w-md border border-[#e5ebe2] bg-white p-8 text-center">
            <Clock3 size={38} className="mx-auto text-[#b7791f]" />
            <h1 className="mt-5 text-xl font-bold text-[#1d3523]">
              Verification Pending
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#788779]">
              Your operator account is waiting for admin verification.
              You can access your dashboard after your account is verified.
            </p>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-6 bg-[#287a3d] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {loggingOut ? "Logging out..." : "Log out"}
            </button>
          </div>
        </div>
      );
    }
  }

  const items = menuItems[role];

  const sidebarContent = (
    <>
      <div className="border-b border-[#e5ebe2] px-5 py-5">
        <Link
          href="/"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-2.5"
        >
          <Image
            src="/icon.svg"
            alt="KrishiHaat Logo"
            width={36}
            height={36}
          />
          <span className="text-lg font-bold tracking-tight text-[#1d3523]">
            Krishi<span className="text-[#287a3d]">Haat</span>
          </span>
        </Link>
      </div>

      <div className="border-b border-[#e5ebe2] px-5 py-5">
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

      <nav className="flex-1 space-y-1 px-3 py-5">
        <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.5px] text-[#9aa69b]">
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
              className={`flex items-center gap-3 border-l-[3px] px-3 py-3 text-sm font-medium transition-colors ${
                active
                  ? "border-[#287a3d] bg-[#edf6ed] text-[#287a3d]"
                  : "border-transparent text-[#657366] hover:bg-[#f5f8f3] hover:text-[#287a3d]"
              }`}
            >
              <Icon size={18} strokeWidth={1.8} />
              {item.label}
            </Link>
          );
        })}

        <Link
          href="/batches"
          onClick={() => setSidebarOpen(false)}
          className="mt-5 flex items-center justify-between border-t border-[#e5ebe2] px-3 pt-5 text-sm font-medium text-[#657366] hover:text-[#287a3d]"
        >
          <span className="flex items-center gap-3">
            <Sprout size={18} />
            Browse Harvest
          </span>
          <ArrowUpRight size={15} />
        </Link>
      </nav>

      <div className="border-t border-[#e5ebe2] p-4">
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 px-3 py-3 text-sm font-semibold text-[#a34438] transition-colors hover:bg-red-50 disabled:opacity-50"
        >
          <LogOut size={18} />
          {loggingOut ? "Logging out..." : "Log out"}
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

        <div className="grid gap-6 lg:grid-cols-[245px_minmax(0,1fr)]">
          <aside className="hidden min-h-[650px] flex-col border border-[#e5ebe2] bg-white lg:sticky lg:top-24 lg:flex lg:h-[calc(100vh-120px)] lg:min-h-[600px]">
            {sidebarContent}
          </aside>

          <aside
            className={`fixed inset-y-0 left-0 z-[70] flex w-[280px] flex-col border-r border-[#e5ebe2] bg-white shadow-xl transition-transform duration-200 lg:hidden ${
              sidebarOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            {sidebarContent}
          </aside>

          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default DashboardShell;
