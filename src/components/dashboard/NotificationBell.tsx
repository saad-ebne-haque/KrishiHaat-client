"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import axiosInstance from "@/lib/axios";

interface DashboardNotification {
  _id: string;
  title: string;
  message: string;
  href: string;
  readAt: string | null;
  createdAt: string;
}

const NotificationBell = () => {
  const router = useRouter();
  const [notifications, setNotifications] = useState<DashboardNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async () => {
    try {
      setError("");
      const response = await axiosInstance.get("/notifications");
      setNotifications(response.data?.data?.notifications || []);
      setUnreadCount(response.data?.data?.unreadCount || 0);
    } catch {
      setError("Could not load notifications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    axiosInstance
      .get("/notifications")
      .then((response) => {
        if (!active) return;
        setNotifications(response.data?.data?.notifications || []);
        setUnreadCount(response.data?.data?.unreadCount || 0);
      })
      .catch(() => {
        if (active) setError("Could not load notifications.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    window.addEventListener("focus", loadNotifications);
    return () => {
      active = false;
      window.removeEventListener("focus", loadNotifications);
    };
  }, [loadNotifications]);

  const toggleNotifications = () => {
    setIsOpen((open) => {
      if (!open) void loadNotifications();
      return !open;
    });
  };

  const markAllAsRead = async () => {
    try {
      setUpdating(true);
      setError("");
      await axiosInstance.patch("/notifications/read-all");
      const readAt = new Date().toISOString();
      setNotifications((current) =>
        current.map((notification) => ({ ...notification, readAt }))
      );
      setUnreadCount(0);
    } catch {
      setError("Could not mark notifications as read. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  const openNotification = async (notification: DashboardNotification) => {
    try {
      setError("");

      if (!notification.readAt) {
        await axiosInstance.patch(`/notifications/${notification._id}/read`);
        setNotifications((current) =>
          current.map((item) =>
            item._id === notification._id
              ? { ...item, readAt: new Date().toISOString() }
              : item
          )
        );
        setUnreadCount((count) => Math.max(0, count - 1));
      }

      setIsOpen(false);
      router.push(notification.href);
    } catch {
      setError("Could not open this notification. Please try again.");
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleNotifications}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        title="Notifications"
        className="relative rounded-full p-2 text-[#536256] transition hover:bg-[#f1f3e9] hover:text-[#29462d]"
      >
        <Bell size={17} />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#b94732] px-1 text-[9px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 top-12 z-50 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-xl border border-[#e2e7dc] bg-white shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-[#edf0e8] px-4 py-3">
            <div>
              <h2 className="text-sm font-bold text-[#273b2b]">Notifications</h2>
              <p className="text-[11px] text-[#7c8678]">
                {unreadCount} unread
              </p>
            </div>
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={updating || unreadCount === 0}
              className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold text-[#315c37] transition hover:bg-[#f1f5ed] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCheck size={14} />
              Mark all read
            </button>
          </div>

          {error && (
            <p role="alert" className="border-b border-red-100 bg-red-50 px-4 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <div className="max-h-[min(420px,65vh)] overflow-y-auto">
            {loading ? (
              <p className="px-4 py-8 text-center text-sm text-[#7c8678]">
                Loading notifications...
              </p>
            ) : notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-[#7c8678]">
                You are all caught up.
              </p>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification._id}
                  type="button"
                  onClick={() => void openNotification(notification)}
                  className={`block w-full border-b border-[#edf0e8] px-4 py-3 text-left transition last:border-b-0 hover:bg-[#f7f8f3] ${
                    notification.readAt ? "" : "bg-[#f4f7ef]"
                  }`}
                >
                  <span className="flex items-start gap-2.5">
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        notification.readAt ? "bg-transparent" : "bg-[#d7ad2d]"
                      }`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-bold text-[#273b2b]">
                        {notification.title}
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-[#626d60]">
                        {notification.message}
                      </span>
                      <time
                        dateTime={notification.createdAt}
                        className="mt-1.5 block text-[10px] text-[#899286]"
                      >
                        {new Date(notification.createdAt).toLocaleString()}
                      </time>
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
};

export default NotificationBell;
