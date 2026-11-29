"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FiArrowRight, FiCalendar, FiLock, FiMail, FiUser, FiEye, FiEyeOff } from "react-icons/fi";
import { signIn } from "next-auth/react";
import { getErrorMessageSignUp } from "../helper/getErrorMessage";
import { validate } from "../helper/authValidation";
import { trackEvent } from "@/lib/mixpanel";

export default function SignUp() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSignUp = async () => {
    const validationError = validate(
      name,
      dob,
      email,
      password
    );

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }
    setLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          dob,
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        trackEvent("signup_failed", {
          method: "credentials",
          status_code: response.status,
        });
        setErrorMessage(
          getErrorMessageSignUp(data.error)
        );
        return;
      }

      // AUTO SIGN IN
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (result?.error) {
        trackEvent("signup_succeeded", {
          method: "credentials",
          auto_signin: false,
          redirect_to: "/signIn",
        });
        router.push("/signIn");
        return;
      }

      trackEvent("signup_succeeded", {
        method: "credentials",
        auto_signin: true,
        redirect_to: "/Welcome",
      });

      router.push("/Welcome");
      router.refresh();
    } catch (error) {
      console.error("[SIGNUP_ERROR]", error);
      trackEvent("signup_failed", {
        method: "credentials",
        status_code: 0,
      });
      setErrorMessage(
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = () => {
    trackEvent("oauth_login_started", {
      method: "google",
      source: "sign_up",
      redirect_to: "/Welcome",
    });
    signIn("google", { callbackUrl: "/Welcome" });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !loading) handleSignUp();
  };

  return (
    <main className="min-h-screen bg-[#f8fbff] mx-auto max-w-7xl">
      <div className="grid min-h-screen lg:grid-cols-2">
        <div className="relative hidden overflow-hidden lg:block">
          <Image
            src="/signup.jpeg"
            alt="Fundraising"
            fill
            priority
            className="object-cover"
          />

          <div className="absolute inset-0 bg-black/45" />

          <div className="absolute inset-0 flex flex-col justify-end p-14 text-white">
            <span className="mb-5 inline-flex w-fit rounded-full bg-white/10 px-4 py-2 text-sm backdrop-blur-md">
              Join our community
            </span>

            <h1 className="max-w-lg text-5xl font-bold leading-tight">
              Start changing lives today
            </h1>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-white/80">
              Launch campaigns, support causes, and become part of a growing
              community creating real impact.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center px-6 py-12 lg:px-16">
          <div className="w-full max-w-md">
            <div className="mb-10">
              <span className="mb-4 inline-flex rounded-full bg-customPrimary/10 px-4 py-2 text-sm font-medium text-customPrimary">
                Create account
              </span>

              <h2 className="text-3xl font-bold text-gray-900">
                Join OddFund
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-gray-500">
                Create your account and start fundraising or supporting
                meaningful causes.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-500">
                {errorMessage}
              </div>
            )}

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Full name
                </label>

                <div className="flex h-14 items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 transition focus-within:border-customPrimary">
                  <FiUser className="text-gray-400" />

                  <input
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    disabled={loading}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="h-full w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Email address
                </label>

                <div className="flex h-14 items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 transition focus-within:border-customPrimary">
                  <FiMail className="text-gray-400" />

                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    disabled={loading}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="h-full w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Date of birth
                </label>

                <div className="flex h-14 items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 transition focus-within:border-customPrimary">
                  <FiCalendar className="text-gray-400" />

                  <input
                    type="date"
                    value={dob}
                    disabled={loading}
                    onChange={(e) => setDob(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="h-full w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Password
                </label>

                <div className="flex h-14 items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 transition focus-within:border-customPrimary">
                  <FiLock className="text-gray-400" />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={password}
                    disabled={loading}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="h-full w-full bg-transparent text-sm outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-gray-400 hover:text-gray-600 transition"
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <FiEyeOff size={18} />
                    ) : (
                      <FiEye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Confirm Password
                </label>

                <div className="flex h-14 items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 transition focus-within:border-customPrimary">
                  <FiLock className="text-gray-400" />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    disabled={loading}
                    onChange={(e) =>
                      setConfirmPassword(e.target.value)
                    }
                    onKeyDown={handleKeyDown}
                    className="h-full w-full bg-transparent text-sm outline-none"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((prev) => !prev)
                    }
                    className="text-gray-400 transition hover:text-gray-600"
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <FiEyeOff size={18} />
                    ) : (
                      <FiEye size={18} />
                    )}
                  </button>
                </div>

                {confirmPassword &&
                  password !== confirmPassword && (
                    <p className="mt-2 text-xs text-red-500">
                      Passwords do not match
                    </p>
                  )}
              </div>

              <button
                onClick={handleSignUp}
                disabled={loading}
                className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-customPrimary text-sm font-semibold text-white transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  "Creating account..."
                ) : (
                  <>
                    Create account
                    <FiArrowRight size={18} />
                  </>
                )}
              </button>
            </div>

            <button
              onClick={handleGoogleSignUp}
              className="w-full py-3 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition flex items-center justify-center gap-2"
            >
              Continue with Google
            </button>

            <p className="mt-8 text-center text-sm text-gray-500">
              Already have an account?{" "}
              <Link
                href="/signIn"
                className="font-semibold text-customPrimary"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}