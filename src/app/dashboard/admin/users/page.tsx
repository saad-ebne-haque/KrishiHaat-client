
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Users,
  RefreshCw,
  ShieldCheck,
  UserRound,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import axiosInstance from "@/lib/axios";

interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: "user" | "operator" | "admin";
  isVerified?: boolean;
  createdAt?: string;
}

const getUsers = async (): Promise<User[]> => {
  const response = await axiosInstance.get("/users");
  return Array.isArray(response.data.data) ? response.data.data : [];
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [message, setMessage] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      setUsers(await getUsers());
    } catch (err) {
      console.error("User loading error:", err);
      setError("Unable to load users. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    getUsers()
      .then((result) => {
        if (active) setUsers(result);
      })
      .catch((err) => {
        console.error("User loading error:", err);
        if (active) setError("Unable to load users. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleVerifyOperator = async (user: User) => {
    const userId = user.id || user._id;

    if (!userId) return;

    try {
      setUpdatingId(userId);
      setMessage("");

      await axiosInstance.patch(`/users/${userId}/verify`, {
        isVerified: true,
      });

      setUsers((previous) =>
        previous.map((item) =>
          (item.id || item._id) === userId
            ? { ...item, isVerified: true }
            : item
        )
      );

      setMessage(`${user.name} has been verified successfully.`);
    } catch (err) {
      console.error("Operator verification error:", err);
      setMessage("Could not verify operator. Please try again.");
    } finally {
      setUpdatingId("");
    }
  };

  const roleStyle: Record<User["role"], string> = {
    user: "bg-blue-50 text-blue-700",
    operator: "bg-amber-50 text-amber-700",
    admin: "bg-purple-50 text-purple-700",
  };

  return (
    <div className="min-w-0 space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-bold tracking-[2px] text-[#287a3d]">
            ADMINISTRATION
          </p>
          <h1 className="text-2xl font-bold text-[#1d3523] sm:text-3xl">
            User Management
          </h1>
          <p className="mt-2 text-sm text-[#788779]">
            Review accounts and verify farmer operators.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          disabled={loading}
          className="flex w-fit items-center gap-2 border border-[#dce7d9] bg-white px-4 py-2.5 text-sm font-semibold text-[#426148] hover:border-[#287a3d] disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {message && (
        <p role="status" className="border border-[#e5ebe2] bg-white px-4 py-3 text-sm text-[#426148]">
          {message}
        </p>
      )}

      <section className="border border-[#e5ebe2] bg-white">
        <div className="flex items-center justify-between border-b border-[#e5ebe2] px-5 py-4">
          <div>
            <h2 className="font-bold text-[#263b2a]">Registered Accounts</h2>
            <p className="mt-1 text-xs text-[#879287]">
              {users.length} account(s) found
            </p>
          </div>
          <Users size={21} className="text-[#287a3d]" />
        </div>

        {loading ? (
          <div className="space-y-4 p-5">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-16 animate-pulse bg-[#f1f4ef]" />
            ))}
          </div>
        ) : error ? (
          <div className="px-5 py-14 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              onClick={fetchUsers}
              className="mt-3 text-sm font-semibold text-[#287a3d] underline"
            >
              Try again
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <Users size={34} className="mx-auto text-[#a5b2a4]" />
            <h3 className="mt-3 font-semibold text-[#263b2a]">
              No users found
            </h3>
          </div>
        ) : (
          <div className="divide-y divide-[#edf0eb]">
            {users.map((user) => {
              const userId = user.id || user._id || user.email;

              return (
                <div
                  key={userId}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#edf6ed] text-[#287a3d]">
                      <UserRound size={19} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-[#263b2a]">
                        {user.name}
                      </h3>
                      <p className="mt-1 break-all text-xs text-[#879287]">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`px-3 py-1.5 text-[11px] font-bold uppercase ${roleStyle[user.role]}`}
                    >
                      {user.role}
                    </span>

                    {user.role === "operator" && (
                      user.isVerified ? (
                        <span className="flex items-center gap-1.5 bg-green-50 px-3 py-1.5 text-[11px] font-bold text-green-700">
                          <ShieldCheck size={14} />
                          VERIFIED
                        </span>
                      ) : (
                        <button
                          onClick={() => handleVerifyOperator(user)}
                          disabled={updatingId === userId}
                          className="flex items-center gap-1.5 bg-[#287a3d] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1d5e2e] disabled:opacity-50"
                        >
                          {updatingId === userId ? (
                            <Clock3 size={14} />
                          ) : (
                            <CheckCircle2 size={14} />
                          )}
                          {updatingId === userId ? "Verifying..." : "Verify"}
                        </button>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

