"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Save,
  Phone,
  MapPin,
  Home,
  Building2,
  Image as ImageIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import { useToastError } from "@/lib/use-toast-error";

const districts = [
  "Bagerhat","Bandarban","Barguna","Barishal","Bhola","Bogura",
  "Brahmanbaria","Chandpur","Chattogram","Chuadanga","Cumilla",
  "Cox's Bazar","Dhaka","Dinajpur","Faridpur","Feni","Gaibandha",
  "Gazipur","Gopalganj","Habiganj","Jamalpur","Jashore","Jhalokathi",
  "Jhenaidah","Joypurhat","Khagrachhari","Khulna","Kishoreganj",
  "Kurigram","Kushtia","Lakshmipur","Lalmonirhat","Madaripur","Magura",
  "Manikganj","Meherpur","Moulvibazar","Munshiganj","Mymensingh",
  "Naogaon","Narail","Narayanganj","Narsingdi","Natore","Nawabganj",
  "Netrakona","Nilphamari","Noakhali","Pabna","Panchagarh",
  "Patuakhali","Pirojpur","Rajbari","Rajshahi","Rangamati","Rangpur",
  "Satkhira","Shariatpur","Sherpur","Sirajganj","Sunamganj","Sylhet",
  "Tangail","Thakurgaon",
];

export default function DashboardProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [farmName, setFarmName] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useToastError(error);

  const user = session?.user as
    | (NonNullable<typeof session>["user"] & {
        role?: "user" | "operator" | "admin";
        isVerified?: boolean;
        phone?: string;
        district?: string;
        address?: string;
        farmName?: string;
      })
    | undefined;

  useEffect(() => {
    if (isPending || !user) return;

    const initializeProfile = () => {
      setName(user.name || "");
      setImage(user.image || "");
      setPhone(user.phone || "");
      setDistrict(user.district || "");
      setAddress(user.address || "");
      setFarmName(user.farmName || "");
    };

    const frame = window.requestAnimationFrame(initializeProfile);

    return () => window.cancelAnimationFrame(frame);
  }, [isPending, user]);

  if (isPending) {
    return (
      <div className="h-64 animate-pulse border border-gray-100 bg-white" />
    );
  }

  if (!session || !user) {
    return null;
  }

  const handleSave = async () => {
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }

    if (!phone.trim()) {
      setError("Phone number is required.");
      return;
    }

    if (!district) {
      setError("District is required.");
      return;
    }

    if (!address.trim()) {
      setError("Address is required.");
      return;
    }

    if (user.role === "operator" && !farmName.trim()) {
      setError("Farm or group name is required for operators.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      await axiosInstance.patch("/users/profile", {
        name: name.trim(),
        image: image.trim(),
        phone: phone.trim(),
        district,
        address: address.trim(),
        farmName:
          user.role === "operator" ? farmName.trim() : "",
      });

      await authClient.updateUser({
        name: name.trim(),
        ...(image.trim() ? { image: image.trim() } : {}),
      });

      setMessage("Profile updated successfully.");
      toast.success("Profile updated successfully.");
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

      <div className="max-w-3xl border border-[#e5e9e2] bg-white">
        <div className="flex items-center gap-4 border-b border-gray-100 p-5 sm:p-7">
          {image ? (
            <img
              src={image}
              alt={name || "Profile"}
              className="h-14 w-14 shrink-0 object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-[#edf5e9] text-xl font-semibold text-green-800">
              {(name || "U").charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0">
            <h2 className="truncate font-semibold text-[#17251b]">
              {name || user.name}
            </h2>
            <p className="truncate text-sm text-gray-500">
              {user.email}
            </p>
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
          {error && (
            <div className="sm:col-span-2 border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="sm:col-span-2 border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-800">
              {message}
            </div>
          )}

          <ProfileField
            id="profileName"
            label="Full name"
            value={name}
            onChange={setName}
            icon={<UserRound size={17} />}
          />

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
          </div>

          <ProfileField
            id="profilePhone"
            label="Phone number"
            value={phone}
            onChange={setPhone}
            icon={<Phone size={17} />}
          />

          <div>
            <label
              htmlFor="profileDistrict"
              className="mb-2 block text-sm font-medium text-[#17251b]"
            >
              District
            </label>
            <div className="relative">
              <MapPin
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <select
                id="profileDistrict"
                value={district}
                onChange={(event) => setDistrict(event.target.value)}
                className="w-full border border-gray-200 bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-green-700"
              >
                <option value="">Select district</option>
                {districts.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <ProfileField
            id="profileImage"
            label="Photo URL"
            value={image}
            onChange={setImage}
            icon={<ImageIcon size={17} />}
          />

          {user.role === "operator" && (
            <ProfileField
              id="profileFarmName"
              label="Farm / group name"
              value={farmName}
              onChange={setFarmName}
              icon={<Building2 size={17} />}
            />
          )}

          <div className={user.role === "operator" ? "sm:col-span-2" : ""}>
            <label
              htmlFor="profileAddress"
              className="mb-2 block text-sm font-medium text-[#17251b]"
            >
              Address
            </label>
            <div className="relative">
              <Home
                size={17}
                className="absolute left-3 top-3.5 text-gray-400"
              />
              <textarea
                id="profileAddress"
                rows={3}
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                className="w-full resize-y border border-gray-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-green-700"
              />
            </div>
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
                <span className="ml-auto text-xs font-medium text-amber-700">
                  {user.isVerified ? "Verified" : "Pending verification"}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-end sm:justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 bg-[#287a3d] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1d5e2e] disabled:opacity-50 sm:w-auto"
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

function ProfileField({
  id,
  label,
  value,
  onChange,
  icon,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  icon: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-[#17251b]"
      >
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          {icon}
        </span>
        <input
          id={id}
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full border border-gray-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-green-700"
        />
      </div>
    </div>
  );
}
