
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AccountMenu from "./AccountMenu";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const updateCartCount = () => {
      const savedCart = localStorage.getItem("klicl-cart");

      if (!savedCart) {
        setCartCount(0);
        return;
      }

      try {
        const cart = JSON.parse(savedCart);

        if (!Array.isArray(cart)) {
          setCartCount(0);
          return;
        }

        const totalItems = cart.reduce(
          (total, item) => total + Number(item.quantity || 0),
          0
        );

        setCartCount(totalItems);
      } catch {
        setCartCount(0);
      }
    };

    updateCartCount();

    window.addEventListener("storage", updateCartCount);
    window.addEventListener("klicl-cart-updated", updateCartCount);

    return () => {
      window.removeEventListener("storage", updateCartCount);
      window.removeEventListener("klicl-cart-updated", updateCartCount);
    };
  }, []);

  return (
    <nav className="relative z-40 border-b border-[#d8b08a]/25 bg-[#4a2c20] shadow-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">

        {/* LOGO */}
        <Link href="/" className="shrink-0">
          <img
            src="/klicl-logo.png"
            alt="KLICL Logo"
            className="h-20 w-auto object-contain drop-shadow-lg sm:h-24"
          />
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden items-center gap-5 lg:flex xl:gap-7">
          <Link href="/" className="text-white transition hover:text-[#ead8c8]">
            Home
          </Link>

          <Link href="/products" className="text-white transition hover:text-[#ead8c8]">
            Products
          </Link>

          <Link href="/about" className="text-white transition hover:text-[#ead8c8]">
            About KLICL
          </Link>

          {/* CART */}
          <Link
            href="/cart"
            className="relative inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 font-semibold text-white transition hover:bg-white hover:text-[#4a2c20]"
          >
            <span>🛒</span>
            <span>Cart</span>

            {cartCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d8b08a] px-1.5 text-[10px] font-bold text-[#241812]">
                {cartCount}
              </span>
            )}
          </Link>

          {/* MY ACCOUNT */}
          <AccountMenu />
        </div>

        {/* MOBILE RIGHT SIDE */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/cart"
            className="relative flex h-11 items-center justify-center rounded-xl border border-white/20 px-3 text-white transition hover:bg-white hover:text-[#4a2c20]"
            aria-label="Shopping Cart"
          >
            <span className="text-lg">🛒</span>

            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d8b08a] px-1 text-[10px] font-bold text-[#241812]">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            className="rounded-xl border border-white/20 px-3 py-2 text-white transition hover:bg-white hover:text-[#4a2c20]"
            aria-label={menuOpen ? "Close Menu" : "Open Menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      {menuOpen && (
        <div className="border-t border-white/10 px-6 pb-5 pt-3 lg:hidden">
          <div className="flex flex-col">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="py-3 text-white transition hover:text-[#ead8c8]"
            >
              Home
            </Link>

            <Link
              href="/products"
              onClick={() => setMenuOpen(false)}
              className="py-3 text-white transition hover:text-[#ead8c8]"
            >
              Products
            </Link>

            <Link
              href="/about"
              onClick={() => setMenuOpen(false)}
              className="py-3 text-white transition hover:text-[#ead8c8]"
            >
              About KLICL
            </Link>

            <Link
              href="/cart"
              onClick={() => setMenuOpen(false)}
              className="mt-2 flex items-center justify-between rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white transition hover:bg-white hover:text-[#4a2c20]"
            >
              <span className="flex items-center gap-2">
                <span>🛒</span>
                <span>Shopping Cart</span>
              </span>

              {cartCount > 0 && (
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#d8b08a] px-2 text-xs font-bold text-[#241812]">
                  {cartCount}
                </span>
              )}
            </Link>

            <div className="mt-4 border-t border-white/10 pt-4">
              <AccountMenu />
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
