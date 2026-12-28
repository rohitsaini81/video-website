"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { FiSearch, FiX } from "react-icons/fi";
import { getSearchHref, safeDecodeURIComponent } from "@/lib/media";

export default function Search({ className = "", onSubmitSuccess }) {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");

  // Sync input with current /search/[query] route
  useEffect(() => {
    if (pathname?.startsWith("/search/")) {
      const slug = pathname.slice("/search/".length);
      setQuery(safeDecodeURIComponent(slug));
    }
  }, [pathname]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      inputRef.current?.focus();
      return;
    }
    router.push(getSearchHref(trimmed));
    onSubmitSuccess?.();
  };

  const handleClear = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search videos"
      className={`relative flex w-full items-center ${className}`}
    >
      <FiSearch
        size={17}
        className="pointer-events-none absolute left-3.5 text-gray-400"
      />
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search videos, tags..."
        aria-label="Search videos"
        className="w-full rounded-full border border-white/10 bg-white/[0.06] py-2 pl-10 pr-24 text-sm text-white placeholder:text-gray-400 outline-none transition focus:border-pink-500/60 focus:bg-white/[0.09] focus:ring-2 focus:ring-pink-500/20 [&::-webkit-search-cancel-button]:hidden"
      />
      {query && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-[74px] flex h-6 w-6 items-center justify-center rounded-full text-gray-400 hover:bg-white/10 hover:text-white transition"
        >
          <FiX size={14} />
        </button>
      )}
      <button
        type="submit"
        className="absolute right-1.5 rounded-full bg-gradient-to-r from-pink-600 to-rose-500 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:from-pink-500 hover:to-rose-400 active:scale-95 transition"
      >
        Search
      </button>
    </form>
  );
}
