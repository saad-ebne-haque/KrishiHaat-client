"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserRound, Mail, ShieldCheck, Save } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function DashboardProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [name, setName] = useState("");
  const [initialized, setInitialized] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (isPending) {
    return (
      <div className="h-64 animate-pulse border border-gray-100 bg-white" />
    );
  }

  if (!session) {
    router.replace("/login");
    return null;
  }

  const user = session.user as typeof session.user & {
    role?: string;
    isVerified?: boolean;
  };

  if (!initialized) {
    setName(user.name || "");
    setInitialized(true);
  }

  const handleSave = async () => {
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const result = await authClient.updateUser({
        name: name.trim(),
      });

      if (result.error) {
        throw new Error(result.error.message || "Profile update failed.");
      }

      setMessage("Profile updated successfully.");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="min-w-0">
      <div className="mb-8">
        <p className="mb-2 text-sm font-medium text-green-700">
          Account settings
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-[#17251b] sm:text-3xl">
          My profile
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          View and update your account information.
        </p>
      </div>

      <div className="max-w-2xl border border-[#e5e9e2] bg-white">
        <div className="flex items-center gap-4 border-b border-gray-100 p-5 sm:p-7">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-[#edf5e9] text-xl font-semibold text-green-800">
            {(user.name || "U").charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <h2 className="truncate font-semibold text-[#17251b]">
              {user.name}
            </h2>
            <p className="truncate text-sm text-gray-500">
              {user.email}
            </p>
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-7">
          {error && (
            <div className="border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-800">
              {message}
            </div>
          )}

          <div>
            <label
              htmlFor="profileName"
              className="mb-2 block text-sm font-medium text-[#17251b]"
            >
              Full name
            </label>
            <div className="relative">
              <UserRound
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                id="profileName"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full border border-gray-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-green-700"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profileEmail"
              className="mb-2 block text-sm font-medium text-[#17251b]"
            >
              Email address
            </label>
            <div className="relative">
              <Mail
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                id="profileEmail"
                type="email"
                value={user.email}
                disabled
                className="w-full border border-gray-200 bg-gray-50 py-3 pl-10 pr-3 text-sm text-gray-500"
              />
            </div>
            <p className="mt-1 text-xs text-gray-400">
              Email address cannot be changed here.
            </p>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-[#17251b]">
              Account role
            </p>
            <div className="flex items-center gap-2 border border-gray-200 bg-gray-50 px-3 py-3">
              <ShieldCheck size={17} className="text-green-700" />
              <span className="text-sm capitalize text-gray-700">
                {user.role || "user"}
              </span>

              {user.role === "operator" && (
                <span
                  className={`ml-auto text-xs font-medium ${
                    user.isVerified
                      ? "text-green-700"
                      : "text-amber-700"
                  }`}
                >
                  {user.isVerified ? "Verified" : "Pending verification"}
                </span>
              )}
            </div>
          </div>

          <div className="border-t border-gray-100 pt-5">
            <button
              onClick={handleSave}
              disabled={saving || name.trim() === user.name}
              className="inline-flex items-center justify-center gap-2 bg-[#287a3d] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1d5e2e] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save size={16} />
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}