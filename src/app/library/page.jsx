"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FiBookmark,
  FiClock,
  FiTrash2,
  FiX,
  FiFilm,
} from "react-icons/fi";
import Card from "@/app/components/Card";
import {
  FALLBACK_IMAGE,
  formatTime,
  getProgressPercent,
  getWatchHref,
  resolveImageUrl,
} from "@/lib/media";
import { useVideoLibrary } from "@/lib/useVideoLibrary";

function HistoryCard({ item, onRemove }) {
  const [src, setSrc] = useState(resolveImageUrl(item.image));
  const pct = getProgressPercent(item.currentTime, item.totalDuration);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#12121a] transition hover:border-pink-500/35">
      <Link
        href={getWatchHref(item.title)}
        className="relative block aspect-video w-full overflow-hidden bg-[#181824]"
      >
        <img
          src={src}
          alt={item.title}
          onError={() => {
            if (src !== FALLBACK_IMAGE) setSrc(FALLBACK_IMAGE);
          }}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {item.duration && (
          <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-2 py-0.5 text-xs font-medium tabular-nums text-white">
            {item.duration}
          </span>
        )}
        {pct > 0 && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
            <div
              style={{ width: `${Math.max(2, pct)}%` }}
              className="h-full bg-gradient-to-r from-pink-500 to-rose-400"
            />
          </div>
        )}
      </Link>

      <button
        type="button"
        onClick={() => onRemove(item)}
        aria-label="Remove from history"
        title="Remove"
        className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-gray-200 hover:bg-rose-600 hover:text-white transition"
      >
        <FiX size={14} />
      </button>

      <div className="p-3.5">
        <Link href={getWatchHref(item.title)}>
          <h3 className="line-clamp-2 text-sm font-semibold text-gray-100 group-hover:text-pink-300 transition">
            {item.title}
          </h3>
        </Link>
        {item.totalDuration > 0 && (
          <p className="mt-1.5 text-xs text-gray-400 tabular-nums">
            Watched {formatTime(item.currentTime)} / {formatTime(item.totalDuration)}
          </p>
        )}
      </div>
    </div>
  );
}

export default function LibraryPage() {
  const [activeTab, setActiveTab] = useState("saved");
  const {
    favorites,
    history,
    hydrated,
    clearFavorites,
    removeHistoryItem,
    clearHistory,
  } = useVideoLibrary();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            My Library
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Your saved videos and watch history are stored locally in your browser.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "saved" && favorites.length > 0 && (
            <button
              type="button"
              onClick={clearFavorites}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-gray-300 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 transition"
            >
              <FiTrash2 size={14} />
              Clear Saved
            </button>
          )}
          {activeTab === "history" && history.length > 0 && (
            <button
              type="button"
              onClick={clearHistory}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-gray-300 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 transition"
            >
              <FiTrash2 size={14} />
              Clear History
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("saved")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
            activeTab === "saved"
              ? "bg-pink-600 text-white shadow-md shadow-pink-600/20"
              : "border border-white/10 bg-white/[0.04] text-gray-300 hover:bg-white/[0.08]"
          }`}
        >
          <FiBookmark size={15} />
          Saved Videos
          <span className="rounded-full bg-black/25 px-2 py-0.5 text-xs">
            {hydrated ? favorites.length : 0}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
            activeTab === "history"
              ? "bg-pink-600 text-white shadow-md shadow-pink-600/20"
              : "border border-white/10 bg-white/[0.04] text-gray-300 hover:bg-white/[0.08]"
          }`}
        >
          <FiClock size={15} />
          Watch History
          <span className="rounded-full bg-black/25 px-2 py-0.5 text-xs">
            {hydrated ? history.length : 0}
          </span>
        </button>
      </div>

      {/* Tab Content */}
      {!hydrated ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-video rounded-2xl skeleton-shimmer" />
          ))}
        </div>
      ) : activeTab === "saved" ? (
        favorites.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {favorites.map((item, idx) => (
              <Card
                key={item.id ?? `${item.title}-${idx}`}
                id={item.id}
                image={item.image}
                title={item.title}
                duration={item.duration}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/[0.08] bg-[#12121a] px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/[0.05] text-gray-400">
              <FiBookmark size={26} />
            </div>
            <h2 className="text-lg font-semibold text-white">
              No saved videos yet
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Tap the bookmark icon on any video to save it for later.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pink-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-pink-500 transition"
            >
              <FiFilm size={15} />
              Browse Videos
            </Link>
          </div>
        )
      ) : history.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {history.map((item, idx) => (
            <HistoryCard
              key={item.id ?? `${item.title}-${idx}`}
              item={item}
              onRemove={removeHistoryItem}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/[0.08] bg-[#12121a] px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/[0.05] text-gray-400">
            <FiClock size={26} />
          </div>
          <h2 className="text-lg font-semibold text-white">
            Your watch history is empty
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Videos you watch will show up here so you can easily resume them.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pink-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-pink-500 transition"
          >
            <FiFilm size={15} />
            Start Watching
          </Link>
        </div>
      )}
    </div>
  );
}
