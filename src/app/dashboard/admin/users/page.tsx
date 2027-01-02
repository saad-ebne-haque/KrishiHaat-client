
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Users,
  RefreshCw,
  ShieldCheck,
  UserRound,
  CheckCircle2,
  Clock3,
  ArrowRight,
} from "lucide-react";
import axiosInstance from "@/lib/axios";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { useToastError } from "@/lib/use-toast-error";

interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: "user" | "operator" | "admin";
  isVerified?: boolean;
  createdAt?: string;
}

interface RoleChangeConfirmation {
  userId: string;
  role: User["role"];
}

const getUsers = async (): Promise<User[]> => {
  const response = await axiosInstance.get("/admin/users");
  return Array.isArray(response.data.data) ? response.data.data : [];
};

const roleStyle: Record<User["role"], string> = {
  user: "bg-blue-50 text-blue-700",
  operator: "bg-amber-50 text-amber-700",
  admin: "bg-purple-50 text-purple-700",
};

export default function AdminUsersPage() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useToastError(error);
  const [updatingId, setUpdatingId] = useState("");
  const [roleChangeConfirmation, setRoleChangeConfirmation] =
    useState<RoleChangeConfirmation | null>(null);
  const currentUserId = session?.user.id;

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getUsers();
      setUsers(result);
    } catch (err) {
      console.error("User loading error:", err);
      setError("Unable to load users. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleVerifyOperator = async (user: User) => {
    const userId = user.id || user._id;

    if (!userId) {
      toast.error("Unable to identify this user.");
      return;
    }

    if (user.isVerified) return;

    try {
      setUpdatingId(userId);

      await axiosInstance.patch(`/admin/users/${userId}/verify`);

      setUsers((previous) =>
        previous.map((item) =>
          (item.id || item._id) === userId
            ? { ...item, isVerified: true }
            : item
        )
      );

      toast.success(`${user.name} has been verified successfully.`);
    } catch (err) {
      console.error("Operator verification error:", err);
      toast.error("Could not verify operator. Please try again.");
    } finally {
      setUpdatingId("");
    }
  };

  const requestRoleChange = (user: User, role: User["role"]) => {
    const userId = user.id || user._id;

    if (!userId) {
      toast.error("Unable to identify this user.");
      return;
    }

    if (userId === currentUserId) {
      toast.error("You cannot change your own role.");
      return;
    }

    if (user.role === role) return;

    setRoleChangeConfirmation({ userId, role });
  };

  const confirmRoleChange = async () => {
    if (!roleChangeConfirmation) return;

    const user = users.find(
      (item) =>
        (item.id || item._id) === roleChangeConfirmation.userId
    );

    if (!user) {
      toast.error("This account could not be found. Refresh and try again.");
      setRoleChangeConfirmation(null);
      return;
    }

    try {
      setUpdatingId(roleChangeConfirmation.userId);
      await axiosInstance.patch(
        `/users/${roleChangeConfirmation.userId}/role`,
        { role: roleChangeConfirmation.role }
      );

      setUsers((previous) =>
        previous.map((item) =>
          (item.id || item._id) === roleChangeConfirmation.userId
            ? {
                ...item,
                role: roleChangeConfirmation.role,
                isVerified: false,
              }
            : item
        )
      );

      toast.success(
        `${user.name}'s role is now ${roleChangeConfirmation.role}.`,
        roleChangeConfirmation.role === "operator"
          ? { description: "An admin must verify this operator account." }
          : undefined
      );
      setRoleChangeConfirmation(null);
    } catch (err) {
      console.error("User role update error:", err);
      const message =
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        typeof err.response === "object" &&
        err.response !== null &&
        "data" in err.response &&
        typeof err.response.data === "object" &&
        err.response.data !== null &&
        "message" in err.response.data &&
        typeof err.response.data.message === "string"
          ? err.response.data.message
          : "Could not update this user's role. Please try again.";

      toast.error(message);
    } finally {
      setUpdatingId("");
    }
  };

  const operatorCount = users.filter(
    (user) => user.role === "operator"
  ).length;

  const pendingCount = users.filter(
    (user) => user.role === "operator" && !user.isVerified
  ).length;

  const verifiedCount = users.filter(
    (user) => user.role === "operator" && user.isVerified
  ).length;
  const roleChangeTarget = roleChangeConfirmation
    ? users.find(
        (user) =>
          (user.id || user._id) === roleChangeConfirmation.userId
      )
    : undefined;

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
            Manage account roles and verify farmer operators.
          </p>
        </div>

        <button
          onClick={fetchUsers}
          disabled={loading}
          className="flex w-fit items-center gap-2 border border-[#dce7d9] bg-white px-4 py-2.5 text-sm font-semibold text-[#426148] hover:border-[#287a3d] disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-[#e5ebe2] bg-white p-5">
          <p className="text-sm text-[#788779]">Total users</p>
          <p className="mt-2 text-2xl font-bold text-[#263b2a]">
            {users.length}
          </p>
        </div>

        <div className="border border-amber-200 bg-amber-50/50 p-5">
          <p className="text-sm text-amber-700">Pending operators</p>
          <p className="mt-2 text-2xl font-bold text-amber-700">
            {pendingCount}
          </p>
        </div>

        <div className="border border-[#e5ebe2] bg-white p-5">
          <p className="text-sm text-[#788779]">Verified operators</p>
          <p className="mt-2 text-2xl font-bold text-[#287a3d]">
            {verifiedCount}
          </p>
        </div>
      </div>

      <section className="border border-[#e5ebe2] bg-white">
        <div className="flex flex-col justify-between gap-2 border-b border-[#e5ebe2] px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-[#263b2a]">
              Registered Accounts
            </h2>

            <p className="mt-1 text-xs text-[#879287]">
              {users.length} account(s) found
              {" · "}
              {operatorCount} operator(s)
            </p>
          </div>

          <Users size={21} className="text-[#287a3d]" />
        </div>

        {loading ? (
          <div className="space-y-4 p-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse bg-[#f1f4ef]"
              />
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
            <Users
              size={34}
              className="mx-auto text-[#a5b2a4]"
            />

            <h3 className="mt-3 font-semibold text-[#263b2a]">
              No users found
            </h3>

            <p className="mt-2 text-sm text-[#879287]">
              Registered accounts will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#edf0eb]">
            {users.map((user) => {
              const userId = user.id || user._id || user.email;
              const isCurrentUser = userId === currentUserId;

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

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <span
                      className={`px-3 py-1.5 text-[11px] font-bold uppercase ${
                        roleStyle[user.role] || roleStyle.user
                      }`}
                    >
                      {user.role}
                    </span>

                    <select
                      value={user.role}
                      onChange={(event) => {
                        const role = event.target.value;
                        if (
                          role === "user" ||
                          role === "operator" ||
                          role === "admin"
                        ) {
                          requestRoleChange(user, role);
                        }
                      }}
                      disabled={
                        sessionPending ||
                        !currentUserId ||
                        isCurrentUser ||
                        updatingId === userId
                      }
                      aria-label={`Change role for ${user.name}`}
                      title={
                        isCurrentUser
                          ? "You cannot change your own role"
                          : "Change user role"
                      }
                      className="h-9 border border-[#dce7d9] bg-white px-2 text-xs font-semibold text-[#426148] outline-none focus:border-[#287a3d] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="user">Buyer</option>
                      <option value="operator">Operator</option>
                      <option value="admin">Admin</option>
                    </select>

                    {isCurrentUser && (
                      <span className="text-[10px] font-medium text-[#879287]">
                        Your account
                      </span>
                    )}

                    {user.role === "operator" &&
                      (user.isVerified ? (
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
                            <Clock3
                              size={14}
                              className="animate-spin"
                            />
                          ) : (
                            <CheckCircle2 size={14} />
                          )}

                          {updatingId === userId
                            ? "Verifying..."
                            : "Verify"}
                        </button>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {roleChangeConfirmation && roleChangeTarget && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !updatingId) {
              setRoleChangeConfirmation(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="role-change-title"
            aria-describedby="role-change-description"
            className="w-full max-w-md border border-[#e5ebe2] bg-white p-6 shadow-2xl sm:p-7"
            onKeyDown={(event) => {
              if (event.key === "Escape" && !updatingId) {
                setRoleChangeConfirmation(null);
              }
            }}
          >
            <div className="flex h-11 w-11 items-center justify-center bg-[#edf5e9] text-[#287a3d]">
              <ShieldCheck size={20} />
            </div>

            <h2
              id="role-change-title"
              className="mt-5 text-lg font-bold text-[#263b2a]"
            >
              Confirm role change
            </h2>

            <p className="mt-2 text-sm text-[#526253]">
              Change {roleChangeTarget.name}&apos;s access?
            </p>

            <div className="mt-3 flex items-center gap-2 text-xs font-semibold">
              <span className="rounded bg-[#f1f4ef] px-2 py-1 capitalize text-[#526253]">
                {roleChangeTarget.role}
              </span>
              <ArrowRight size={14} className="text-[#879287]" />
              <span
                className={`rounded px-2 py-1 capitalize ${
                  roleStyle[roleChangeConfirmation.role]
                }`}
              >
                {roleChangeConfirmation.role}
              </span>
            </div>

            <p
              id="role-change-description"
              className="mt-4 text-sm leading-6 text-[#68766a]"
            >
              {roleChangeConfirmation.role === "operator"
                ? "Operator access will remain limited until an admin verifies this account."
                : roleChangeConfirmation.role === "admin"
                  ? "This grants full administrator access to users and platform management."
                  : "This removes elevated access and changes the account to buyer."}
            </p>

            <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setRoleChangeConfirmation(null)}
                disabled={Boolean(updatingId)}
                className="border border-[#dce7d9] px-4 py-2.5 text-sm font-semibold text-[#526253] transition hover:bg-[#f6f8f4] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmRoleChange()}
                disabled={Boolean(updatingId)}
                className="bg-[#287a3d] px-4 py-2.5 text-sm font-semibold capitalize text-white transition hover:bg-[#1d5e2e] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {updatingId
                  ? "Updating..."
                  : `Change to ${roleChangeConfirmation.role}`}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
