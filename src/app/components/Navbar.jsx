"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiHome,
  FiBookmark,
  FiInfo,
  FiPlay,
  FiMenu,
  FiX,
  FiSearch,
} from "react-icons/fi";
import Search from "@/app/components/Search";
import { useVideoLibrary } from "@/lib/useVideoLibrary";

const CATEGORIES = [
  { label: "All Videos", href: "/" },
  { label: "New Releases", href: "/category/new" },
  { label: "Teen", href: "/category/teen" },
  { label: "Breasts", href: "/category/breasts" },
  { label: "Cumshot", href: "/category/cumshot" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const { favorites, hydrated } = useVideoLibrary();

  const savedCount = hydrated ? favorites.length : 0;

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09090d]/85 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Row */}
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 group"
            aria-label="StreamVault Home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 text-white shadow-lg shadow-pink-600/25 transition-transform group-hover:scale-105">
              <FiPlay size={18} className="ml-0.5 fill-current" />
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              Stream<span className="text-pink-500">Vault</span>
            </span>
          </Link>

          {/* Desktop Search */}
          <div className="hidden md:flex flex-1 max-w-xl mx-4">
            <Search />
          </div>

          {/* Desktop Nav Links */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-1"
          >
            <Link
              href="/"
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                pathname === "/"
                  ? "bg-white/10 text-white"
                  : "text-gray-300 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <FiHome size={16} />
              <span>Home</span>
            </Link>
            <Link
              href="/library"
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive("/library")
                  ? "bg-white/10 text-white"
                  : "text-gray-300 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <FiBookmark size={16} />
              <span>Library</span>
              {savedCount > 0 && (
                <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-pink-600 px-1.5 text-[11px] font-semibold text-white">
                  {savedCount}
                </span>
              )}
            </Link>
            <Link
              href="/about"
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive("/about")
                  ? "bg-white/10 text-white"
                  : "text-gray-300 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              <FiInfo size={16} />
              <span>About</span>
            </Link>
          </nav>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((prev) => !prev);
                setMobileMenuOpen(false);
              }}
              aria-label="Toggle search"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-300 hover:bg-white/10 hover:text-white transition"
            >
              {mobileSearchOpen ? <FiX size={20} /> : <FiSearch size={20} />}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setMobileSearchOpen(false);
              }}
              aria-label="Toggle menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-gray-300 hover:bg-white/10 hover:text-white transition"
            >
              {mobileMenuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Expandable Search */}
        {mobileSearchOpen && (
          <div className="pb-3 md:hidden animate-panel-in">
            <Search onSubmitSuccess={() => setMobileSearchOpen(false)} />
          </div>
        )}

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-1 border-t border-white/10 py-3 md:hidden animate-panel-in"
          >
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                pathname === "/"
                  ? "bg-pink-600/20 text-pink-300"
                  : "text-gray-200 hover:bg-white/5"
              }`}
            >
              <FiHome size={17} />
              Home
            </Link>
            <Link
              href="/library"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                isActive("/library")
                  ? "bg-pink-600/20 text-pink-300"
                  : "text-gray-200 hover:bg-white/5"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <FiBookmark size={17} />
                Saved &amp; History
              </span>
              {savedCount > 0 && (
                <span className="rounded-full bg-pink-600 px-2 py-0.5 text-xs font-semibold text-white">
                  {savedCount}
                </span>
              )}
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                isActive("/about")
                  ? "bg-pink-600/20 text-pink-300"
                  : "text-gray-200 hover:bg-white/5"
              }`}
            >
              <FiInfo size={17} />
              About
            </Link>
          </nav>
        )}
      </div>

      {/* Category Pill Strip */}
      <div className="border-t border-white/[0.06] bg-[#0d0d14]/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto py-2.5">
            {CATEGORIES.map((cat) => {
              const active =
                cat.href === "/"
                  ? pathname === "/"
                  : pathname?.toLowerCase() === cat.href.toLowerCase();
              return (
                <Link
                  key={cat.href}
                  href={cat.href}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition ${
                    active
                      ? "bg-gradient-to-r from-pink-600 to-rose-500 text-white shadow-sm shadow-pink-600/30"
                      : "border border-white/10 bg-white/[0.04] text-gray-300 hover:border-pink-500/40 hover:bg-white/[0.08] hover:text-white"
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
