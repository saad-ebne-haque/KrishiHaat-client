
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  User,
  ShoppingBasket,
  Sprout,
  Phone,
  MapPin,
  Home,
  Building2,
} from "lucide-react";
import axiosInstance from "@/lib/axios";
import { authClient } from "@/lib/auth-client";
import { useToastError } from "@/lib/use-toast-error";

type AccountRole = "user" | "operator";

const districts = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chattogram",
  "Chuadanga",
  "Cumilla",
  "Cox's Bazar",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokathi",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Nawabganj",
  "Netrakona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
];

export default function RegisterPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [farmName, setFarmName] = useState("");
  const [role, setRole] = useState<AccountRole>("user");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useToastError(error);

  useEffect(() => {
    if (isPending || !session?.user) return;

    const user = session.user as {
      role?: "user" | "operator" | "admin";
    };
    const roleHome =
      user.role === "admin"
        ? "/dashboard/admin"
        : user.role === "operator"
          ? "/dashboard/operator"
          : "/dashboard/user";

    router.replace(roleHome);
  }, [isPending, session, router]);

  const roles = [
    {
      value: "user" as const,
      title: "Buyer",
      description: "Buy fresh harvest",
      Icon: ShoppingBasket,
    },
    {
      value: "operator" as const,
      title: "Operator",
      description: "Sell your harvest",
      Icon: Sprout,
    },
  ];

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }

    if (!district) {
      setError("Please select your district.");
      return;
    }

    if (!address.trim()) {
      setError("Please enter your address.");
      return;
    }

    if (role === "operator" && !farmName.trim()) {
      setError("Please enter your farm or group name.");
      return;
    }

    if (
      password.length < 6 ||
      !/[a-z]/.test(password) ||
      !/[A-Z]/.test(password)
    ) {
      setError(
        "Password must be at least 6 characters and include uppercase and lowercase letters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await axiosInstance.post("/registration/register", {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        phone: phone.trim(),
        district,
        address: address.trim(),
        farmName: role === "operator" ? farmName.trim() : "",
      });

      router.push("/login");
      router.refresh();
    } catch (error: unknown) {
      const message =
        typeof error === "object" &&
        error !== null &&
        "response" in error
          ? (
              error as {
                response?: {
                  data?: { message?: string };
                };
              }
            ).response?.data?.message
          : undefined;

      setError(
        message ||
          (error instanceof Error
            ? error.message
            : "Unable to create your account. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[75vh] bg-[#f8faf7] px-4 py-14 sm:py-20">
      <div className="mx-auto grid max-w-5xl overflow-hidden border border-[#e5ebe2] bg-white lg:grid-cols-[1fr_1.1fr]">
        <div className="hidden flex-col justify-between bg-[#edf3e9] p-10 lg:flex">
          <Link href="/" className="inline-flex w-fit items-center gap-3">
            <Image src="/icon.svg" alt="KrishiHaat" width={40} height={40} />
            <span className="text-xl font-bold tracking-tight text-[#1d3523]">
              Krishi<span className="text-[#287a3d]">Haat</span>
            </span>
          </Link>

          <div className="max-w-sm">
            <p className="text-xs font-semibold tracking-[2px] text-[#287a3d]">
              A BETTER WAY TO BUY FRESH
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-[#1d3523]">
              Know your farmers. Choose your harvest.
            </h1>
            <p className="mt-5 text-sm leading-7 text-[#68766a]">
              Join a growing community that brings local farmers and
              households closer together.
            </p>
          </div>

          <p className="text-xs text-[#788779]">
            Fresh from the farm. Closer to home.
          </p>
        </div>

        <div className="flex items-center justify-center px-5 py-8 sm:px-12 sm:py-12">
          <div className="w-full max-w-md">
            <Link
              href="/"
              className="mb-9 inline-flex items-center gap-2 lg:hidden"
            >
              <Image src="/icon.svg" alt="KrishiHaat" width={36} height={36} />
              <span className="text-xl font-bold text-[#1d3523]">
                Krishi<span className="text-[#287a3d]">Haat</span>
              </span>
            </Link>

            <p className="text-xs font-semibold tracking-[2px] text-[#287a3d]">
              JOIN KRISHIHAAT
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#1d3523]">
              Create your account
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#788779]">
              Choose how you want to use KrishiHaat.
            </p>

            <form onSubmit={handleRegister} className="mt-8 space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-[#354638]"
                >
                  Full name
                </label>

                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#89968b]"
                  />
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="h-12 w-full border border-[#dfe7dc] bg-white pl-10 pr-4 text-sm outline-none transition focus:border-[#287a3d]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-medium text-[#354638]"
                >
                  Phone number
                </label>
                <div className="relative">
                  <Phone
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#89968b]"
                  />
                  <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    className="h-12 w-full border border-[#dfe7dc] bg-white pl-10 pr-4 text-sm outline-none transition focus:border-[#287a3d]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="district"
                  className="mb-2 block text-sm font-medium text-[#354638]"
                >
                  District
                </label>
                <div className="relative">
                  <MapPin
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#89968b]"
                  />
                  <select
                    id="district"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="h-12 w-full appearance-none border border-[#dfe7dc] bg-white pl-10 pr-4 text-sm outline-none transition focus:border-[#287a3d]"
                  >
                    <option value="">Select your district</option>
                    {districts.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="address"
                  className="mb-2 block text-sm font-medium text-[#354638]"
                >
                  Address
                </label>
                <div className="relative">
                  <Home
                    size={17}
                    className="absolute left-3.5 top-3.5 text-[#89968b]"
                  />
                  <textarea
                    id="address"
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Your address"
                    className="w-full resize-y border border-[#dfe7dc] bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#287a3d]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#354638]">
                  Account type
                </label>

                <div
                  className={`grid gap-3 ${
                    roles.length === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2"
                  }`}
                >
                  {roles.map(({ value, title, description, Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRole(value)}
                      aria-pressed={role === value}
                      className={`border p-3 text-left transition ${
                        role === value
                          ? "border-[#287a3d] bg-[#f0f6ed]"
                          : "border-[#dfe7dc] bg-white hover:border-[#a9c5a4]"
                      }`}
                    >
                      <Icon
                        size={19}
                        className={
                          role === value
                            ? "text-[#287a3d]"
                            : "text-[#89968b]"
                        }
                      />
                      <p className="mt-2 text-sm font-semibold text-[#263b2a]">
                        {title}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[#788779]">
                        {description}
                      </p>
                    </button>
                  ))}
                </div>

                {role === "operator" && (
                  <div className="mt-4">
                    <label
                      htmlFor="farmName"
                      className="mb-2 block text-sm font-medium text-[#354638]"
                    >
                      Farm / group name
                    </label>
                    <div className="relative">
                      <Building2
                        size={17}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#89968b]"
                      />
                      <input
                        id="farmName"
                        type="text"
                        required
                        value={farmName}
                        onChange={(e) => setFarmName(e.target.value)}
                        placeholder="e.g. Barind Mango Growers"
                        className="h-12 w-full border border-[#dfe7dc] bg-white pl-10 pr-4 text-sm outline-none transition focus:border-[#287a3d]"
                      />
                    </div>
                    <p className="mt-2 text-xs leading-5 text-[#788779]">
                      Operator accounts require Admin verification before
                      managing harvest batches.
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-[#354638]"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#89968b]"
                  />
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-12 w-full border border-[#dfe7dc] bg-white pl-10 pr-4 text-sm outline-none transition focus:border-[#287a3d]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-[#354638]"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#89968b]"
                  />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                    className="h-12 w-full border border-[#dfe7dc] bg-white pl-10 pr-12 text-sm outline-none transition focus:border-[#287a3d]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#89968b] hover:text-[#287a3d]"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-medium text-[#354638]"
                >
                  Confirm password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#89968b]"
                  />
                  <input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Enter your password again"
                    className="h-12 w-full border border-[#dfe7dc] bg-white pl-10 pr-4 text-sm outline-none transition focus:border-[#287a3d]"
                  />
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 bg-[#287a3d] text-sm font-semibold text-white transition hover:bg-[#1d5e2e] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Creating account...
                  </>
                ) : (
                  "Create account"
                )}
              </button>
            </form>

            <p className="mt-7 text-sm text-[#788779]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#287a3d] hover:underline"
              >
                Log in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
