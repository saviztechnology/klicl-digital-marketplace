"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [login, setLogin] = useState("");
  const [organization, setOrganization] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleFindAccount = (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const savedOrganization = localStorage.getItem("klicl-organization");

    if (!savedOrganization) {
      setError(
        "No organization account was found on this device. Please register first."
      );
      return;
    }

    const org = JSON.parse(savedOrganization);

    const searchValue = login.trim().toLowerCase();

    const emailMatch =
      org.email &&
      org.email.toLowerCase() === searchValue;

    const phoneMatch =
      org.phone &&
      org.phone.replace(/\s+/g, "") === login.replace(/\s+/g, "");

    if (!emailMatch && !phoneMatch) {
      setError("No account found with that Email or Phone number.");
      return;
    }

    setOrganization(org);
    setStep(2);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!password || !confirmPassword) {
      setError("Please enter the new password and confirm it.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const updatedOrganization = {
      ...organization,
      password,
      updatedAt: new Date().toISOString(),
    };

    localStorage.setItem(
      "klicl-organization",
      JSON.stringify(updatedOrganization)
    );

    setSuccess("Your password has been updated successfully.");

    setTimeout(() => {
      router.push("/organizations/login");
    }, 1500);
  };

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/images/organization-portal.jpg')",
          }}
        />

        <div className="absolute inset-0 bg-[#241812]/75" />

        <div className="relative mx-auto flex min-h-[260px] max-w-7xl items-center px-6 py-16">
          <div className="max-w-3xl text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#d7b08a]">
              Organization Portal
            </p>

            <h1 className="mt-3 text-4xl font-bold md:text-5xl">
              Reset Your Password
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-6 text-white/75">
              Recover access to your KLICL organization account and continue
              managing your requests.
            </p>
          </div>
        </div>
      </section>

      {/* RESET PASSWORD */}
      <section className="px-6 py-14">
        <div className="mx-auto max-w-xl">
          <div className="rounded-3xl bg-white p-6 shadow-xl md:p-8">
            {/* STEP 1 */}
            {step === 1 && (
              <>
                <div className="text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#8a5a35]/10 text-3xl">
                    🔐
                  </div>

                  <h2 className="mt-5 text-2xl font-bold">
                    Forgot Password?
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-[#6b5548]">
                    Enter the Email or Phone number registered with your
                    organization account.
                  </p>
                </div>

                <form
                  onSubmit={handleFindAccount}
                  className="mt-8 space-y-5"
                >
                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Email or Phone Number
                    </label>

                    <input
                      type="text"
                      value={login}
                      onChange={(e) => setLogin(e.target.value)}
                      placeholder="Enter your email or phone"
                      className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                    />
                  </div>

                  {error && (
                    <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#241812] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#8a5a35]"
                  >
                    Find My Account
                  </button>
                </form>
              </>
            )}

            {/* STEP 2 */}
            {step === 2 && organization && (
              <>
                <div className="text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl">
                    🔑
                  </div>

                  <h2 className="mt-5 text-2xl font-bold">
                    Create New Password
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-[#6b5548]">
                    Account found for{" "}
                    <span className="font-semibold text-[#241812]">
                      {organization.organizationName}
                    </span>
                    .
                  </p>
                </div>

                <form
                  onSubmit={handleResetPassword}
                  className="mt-8 space-y-5"
                >
                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      New Password
                    </label>

                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Confirm New Password
                    </label>

                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) =>
                        setConfirmPassword(e.target.value)
                      }
                      placeholder="Confirm new password"
                      className="w-full rounded-xl border border-[#d9cec5] bg-[#fdfbf8] px-4 py-3 text-sm outline-none transition focus:border-[#8a5a35] focus:ring-2 focus:ring-[#8a5a35]/20"
                    />
                  </div>

                  <p className="text-xs text-[#6b5548]">
                    Password must contain at least 6 characters.
                  </p>

                  {error && (
                    <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
                      {success}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#241812] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#8a5a35]"
                  >
                    Update Password
                  </button>
                </form>
              </>
            )}

            {/* LINKS */}
            <div className="mt-8 border-t border-[#eee5de] pt-6 text-center">
              <Link
                href="/organizations/login"
                className="text-sm font-semibold text-[#8a5a35] hover:underline"
              >
                ← Back to Organization Login
              </Link>
            </div>
          </div>

          {/* SECURITY NOTE */}
          <div className="mt-6 rounded-2xl border border-[#d9cec5] bg-white/70 p-5 text-center">
            <p className="text-xs leading-5 text-[#6b5548]">
              🔒 This password recovery is currently running as a frontend
              prototype using browser storage. Once the backend is connected,
              we will replace this with secure email/SMS password recovery.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}