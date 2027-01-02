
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
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useToastError } from "@/lib/use-toast-error";

type LoginUser = {
  role?: string;
  isVerified?: boolean;
};

const getRoleHome = (user: LoginUser) =>
  user.role === "admin"
    ? "/dashboard/admin"
    : user.role === "operator"
      ? "/dashboard/operator"
      : "/dashboard/user";

const isLocalPath = (path: string | null): path is string =>
  Boolean(path?.startsWith("/") && !path.startsWith("//"));

const getPostLoginPath = (user: LoginUser) => {
  const redirectParam = new URLSearchParams(window.location.search).get(
    "redirect"
  );
  const storedRedirect = sessionStorage.getItem("krishihaat.returnTo");
  const requestedRedirect = isLocalPath(redirectParam)
    ? redirectParam
    : storedRedirect;

  const isValidRoleRedirect =
    requestedRedirect === "/dashboard/profile" ||
    (user.role === "admin" &&
      requestedRedirect?.startsWith("/dashboard/admin")) ||
    (user.role === "operator" &&
      requestedRedirect?.startsWith("/dashboard/operator")) ||
    (user.role === "user" &&
      requestedRedirect?.startsWith("/dashboard/user"));

  sessionStorage.removeItem("krishihaat.returnTo");
  return isValidRoleRedirect && requestedRedirect
    ? requestedRedirect
    : getRoleHome(user);
};

export default function LoginPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  useToastError(error);

  useEffect(() => {
    if (isPending || !session?.user) return;

    const user = session.user as LoginUser;
    router.replace(getPostLoginPath(user));
    router.refresh();
  }, [isPending, session, router]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const result = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (result.error) {
        setError(result.error.message || "Invalid email or password.");
        return;
      }

      if (!result.data?.user) {
        setError("Unable to retrieve account information. Please try again.");
        return;
      }

      router.refresh();
    } catch {
      setError("Unable to log in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");

    const redirectParam = new URLSearchParams(window.location.search).get(
      "redirect"
    );
    if (isLocalPath(redirectParam)) {
      sessionStorage.setItem("krishihaat.returnTo", redirectParam);
    }

    try {
      setGoogleLoading(true);
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/login`,
      });

      if (result.error) {
        setError(
          result.error.message ||
            "Google login is unavailable. Check the server OAuth credentials."
        );
        setGoogleLoading(false);
      }
    } catch {
      setError(
        "Google login is unavailable. Check the server OAuth credentials."
      );
      setGoogleLoading(false);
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
              YOUR HARVEST CONNECTION
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-[#1d3523]">
              Fresh food begins with a closer connection.
            </h1>
            <p className="mt-5 text-sm leading-7 text-[#68766a]">
              Find local harvests, order directly from verified farmer groups,
              and know where your food comes from.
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
              WELCOME BACK
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#1d3523]">
              Log in
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#788779]">
              Enter your account details to continue.
            </p>

            <form onSubmit={handleLogin} className="mt-8 space-y-5">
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
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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
                disabled={loading || googleLoading}
                className="flex h-12 w-full items-center justify-center gap-2 bg-[#287a3d] text-sm font-semibold text-white transition hover:bg-[#1d5e2e] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading && (
                  <Loader2 size={18} className="animate-spin" />
                )}

                {loading ? "Logging in..." : "Log in to your account"}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-[#89968b]">
              <span className="h-px flex-1 bg-[#e5ebe2]" />
              <span>OR</span>
              <span className="h-px flex-1 bg-[#e5ebe2]" />
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading || googleLoading}
              className="flex h-12 w-full items-center justify-center gap-2 border border-[#dfe7dc] bg-white text-sm font-semibold text-[#354638] transition hover:bg-[#f8faf7] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {googleLoading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Image
                  src="/google-g-logo.png"
                  alt=""
                  width={18}
                  height={18}
                />
              )}
              {googleLoading
                ? "Connecting to Google..."
                : "Continue with Google"}
            </button>

            <p className="mt-7 text-sm text-[#788779]">
              New to KrishiHaat?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#287a3d] hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
