
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import NotificationBell from "./NotificationBell";

type AccountUser = {
  id: number;
  name: string;
  email?: string;
  username?: string;
  role: string;
};

export default function AccountMenu() {
  const router = useRouter();

  const [user, setUser] = useState<AccountUser | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        if (!response.ok) {
          setUser(null);
          return;
        }

        const data = await response.json();
        setUser(data.user ?? data);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, []);

  function getDashboard(role: string) {
    switch (role.toUpperCase()) {
      case "ADMIN":
        return "/admin";

      case "HEAD_OF_SALES":
        return "/sales/dashboard";

      case "PROCUREMENT":
        return "/procurement/dashboard";

      case "SHOP_MANAGER":
      case "SHOP_STAFF":
        return "/staff/orders";

      case "SUPPLIER":
        return "/suppliers/dashboard";

      case "ORGANIZATION":
        return "/organizations/dashboard";

      default:
        return "/";
    }
  }

  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        alert("Unable to logout. Please try again.");
        return;
      }

      setUser(null);
      setOpen(false);

      router.replace("/");
      router.refresh();
    } catch {
      alert("Unable to logout. Please try again.");
    }
  }

  if (loading) {
    return (
      <span className="text-sm text-white/60">
        Loading...
      </span>
    );
  }

  if (!user) {
    return (
      <button
        onClick={() => router.push("/login")}
        className="bg-[#8a5a35] px-5 py-3 text-xs font-bold tracking-wider text-white transition hover:bg-white hover:text-[#241812]"
      >
        SIGN IN
      </button>
    );
  }

  return (
    <div className="relative">
      {/* ACCOUNT BUTTON */}
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 border border-white/20 px-4 py-2.5 text-white transition hover:border-[#8a5a35]"
      >
        <span className="flex h-8 w-8 items-center justify-center bg-[#8a5a35] text-sm font-bold text-white">
          {user.name?.charAt(0).toUpperCase() || "U"}
        </span>

        <span className="text-left">
          <span className="block max-w-[130px] truncate text-sm font-semibold">
            {user.name}
          </span>

          <span className="block text-[10px] uppercase tracking-wider text-white/60">
            My Account
          </span>
        </span>

        <span className="text-xs">▼</span>
      </button>

      {/* ACCOUNT DROPDOWN */}
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-64 border border-[#e5d9cf] bg-white py-2 shadow-xl">

          <div className="border-b border-[#eee5de] px-4 py-3">
            <p className="truncate text-sm font-bold text-[#241812]">
              {user.name}
            </p>

            <p className="mt-1 text-xs text-[#8a5a35]">
              {user.role.replaceAll("_", " ")}
            </p>
          </div>

          {/* NOTIFICATIONS */}
          <div className="border-b border-[#eee5de] bg-[#4a2c20] p-3">
            <NotificationBell />
          </div>

          {/* MY ACCOUNT */}
          <button
            onClick={() => {
              setOpen(false);
              router.push(getDashboard(user.role));
            }}
            className="w-full px-4 py-3 text-left text-sm font-semibold text-[#241812] hover:bg-[#f5f1eb]"
          >
            My Account →
          </button>

          {/* LOGOUT */}
          <button
            onClick={handleLogout}
            className="w-full border-t border-[#eee5de] px-4 py-3 text-left text-sm font-semibold text-red-700 hover:bg-red-50"
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
