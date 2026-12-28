"use client";

import { useState, useMemo, useRef } from "react";
import Link from "next/link";
import {
  FiClock,
  FiChevronLeft,
  FiChevronRight,
  FiFilm,
  FiAlertTriangle,
  FiSliders,
} from "react-icons/fi";
import Card from "@/app/components/Card";
import {
  getWatchHref,
  normalizeTags,
  parseDurationToSeconds,
  resolveImageUrl,
  getProgressPercent,
  FALLBACK_IMAGE,
} from "@/lib/media";
import { useVideoLibrary } from "@/lib/useVideoLibrary";

const PAGE_SIZE = 16;

function ContinueWatchingCard({ item }) {
  const [src, setSrc] = useState(resolveImageUrl(item.image));
  const pct = getProgressPercent(item.currentTime, item.totalDuration);

  return (
    <Link
      href={getWatchHref(item.title)}
      className="group w-56 sm:w-64 shrink-0 overflow-hidden rounded-xl border border-white/[0.08] bg-[#12121a] transition hover:border-pink-500/40"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-[#181824]">
        <img
          src={src}
          alt={item.title}
          onError={() => {
            if (src !== FALLBACK_IMAGE) setSrc(FALLBACK_IMAGE);
          }}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {item.duration && (
          <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-white">
            {item.duration}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
          <div
            style={{ width: `${Math.max(2, pct)}%` }}
            className="h-full bg-gradient-to-r from-pink-500 to-rose-400"
          />
        </div>
      </div>
      <div className="p-2.5">
        <p className="truncate text-xs sm:text-sm font-medium text-gray-100 group-hover:text-pink-300 transition">
          {item.title}
        </p>
      </div>
    </Link>
  );
}

export default function HomeFeed({ videos = [], errorMessage = "" }) {
  const [selectedTag, setSelectedTag] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [page, setPage] = useState(1);
  const gridTopRef = useRef(null);

  const { history, hydrated } = useVideoLibrary();

  const continueWatching = useMemo(() => {
    if (!hydrated) return [];
    return history
      .filter(
        (item) =>
          item.currentTime > 5 &&
          (!item.totalDuration || item.currentTime < item.totalDuration * 0.92)
      )
      .slice(0, 8);
  }, [history, hydrated]);

  // Extract top tags dynamically from loaded videos
  const availableTags = useMemo(() => {
    const counts = new Map();
    for (const v of videos) {
      for (const tag of normalizeTags(v.tags)) {
        const key = tag.toLowerCase();
        if (!counts.has(key)) {
          counts.set(key, { label: tag, count: 0 });
        }
        counts.get(key).count += 1;
      }
    }
    return Array.from(counts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
      .map((entry) => entry.label);
  }, [videos]);

  // Filter and sort videos
  const filteredVideos = useMemo(() => {
    let list = videos;

    if (selectedTag !== "All") {
      const target = selectedTag.toLowerCase();
      list = list.filter((v) =>
        normalizeTags(v.tags).some((t) => t.toLowerCase() === target)
      );
    }

    if (sortBy === "title-asc") {
      list = [...list].sort((a, b) =>
        String(a.title || "").localeCompare(String(b.title || ""))
      );
    } else if (sortBy === "title-desc") {
      list = [...list].sort((a, b) =>
        String(b.title || "").localeCompare(String(a.title || ""))
      );
    } else if (sortBy === "duration-desc") {
      list = [...list].sort(
        (a, b) =>
          parseDurationToSeconds(b.duration) -
          parseDurationToSeconds(a.duration)
      );
    } else if (sortBy === "duration-asc") {
      list = [...list].sort(
        (a, b) =>
          parseDurationToSeconds(a.duration) -
          parseDurationToSeconds(b.duration)
      );
    }

    return list;
  }, [videos, selectedTag, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredVideos.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedVideos = filteredVideos.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handlePageChange = (nextPage) => {
    const clamped = Math.min(totalPages, Math.max(1, nextPage));
    setPage(clamped);
    gridTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleTagSelect = (tag) => {
    setSelectedTag(tag);
    setPage(1);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  // Build compact page number list
  const pageNumbers = useMemo(() => {
    const pages = [];
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, currentPage + 2);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [currentPage, totalPages]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#191224] via-[#12121b] to-[#1a0f1a] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-pink-600/15 blur-3xl" />
        <div className="pointer-events-none absolute -left-16 -bottom-16 h-56 w-56 rounded-full bg-rose-500/10 blur-3xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-500/30 bg-pink-500/10 px-3 py-1 text-xs font-medium text-pink-300">
              <FiFilm size={13} />
              Featured Library
            </span>
            <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Discover &amp; Watch Videos
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-gray-400">
              Enjoy smooth playback with speed control, picture-in-picture, theater mode, keyboard shortcuts, and automatic progress resume.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs sm:text-sm font-medium text-gray-200">
              <strong className="text-pink-400">{videos.length}</strong> videos
            </span>
            <Link
              href="/library"
              className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs sm:text-sm font-medium text-gray-200 hover:border-pink-500/40 hover:bg-white/[0.08] transition"
            >
              My Library
            </Link>
          </div>
        </div>
      </section>

      {/* Continue Watching Strip */}
      {continueWatching.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <FiClock size={18} className="text-pink-400" />
              Continue Watching
            </h2>
            <Link
              href="/library"
              className="text-xs font-medium text-pink-400 hover:text-pink-300 transition"
            >
              View history →
            </Link>
          </div>
          <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
            {continueWatching.map((item, idx) => (
              <ContinueWatchingCard key={item.id ?? idx} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* Database Error Notice */}
      {errorMessage && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          <FiAlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-400" />
          <div>
            <p className="font-semibold">Unable to load videos right now</p>
            <p className="mt-0.5 text-amber-200/80">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Filter & Sort Toolbar */}
      <section ref={gridTopRef} className="scroll-mt-36 space-y-5">
        {videos.length > 0 && (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Tag Chips */}
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => handleTagSelect("All")}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedTag === "All"
                    ? "bg-pink-600 text-white"
                    : "border border-white/10 bg-white/[0.04] text-gray-300 hover:bg-white/[0.08]"
                }`}
              >
                All
              </button>
              {availableTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagSelect(tag)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    selectedTag === tag
                      ? "bg-pink-600 text-white"
                      : "border border-white/10 bg-white/[0.04] text-gray-300 hover:bg-white/[0.08]"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Sort Control */}
            <div className="flex items-center gap-2 shrink-0">
              <FiSliders size={14} className="text-gray-400" />
              <label htmlFor="sort-videos" className="text-xs text-gray-400">
                Sort:
              </label>
              <select
                id="sort-videos"
                value={sortBy}
                onChange={handleSortChange}
                className="rounded-lg border border-white/10 bg-[#14141e] px-2.5 py-1.5 text-xs font-medium text-gray-200 outline-none focus:border-pink-500/60"
              >
                <option value="default">Default</option>
                <option value="title-asc">Title (A–Z)</option>
                <option value="title-desc">Title (Z–A)</option>
                <option value="duration-desc">Longest first</option>
                <option value="duration-asc">Shortest first</option>
              </select>
            </div>
          </div>
        )}

        {/* Video Grid */}
        {paginatedVideos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {paginatedVideos.map((data, index) => (
              <Card
                key={data.id ?? `${data.title}-${index}`}
                id={data.id}
                image={data.img_url || data.image}
                title={data.title}
                duration={data.duration}
                tags={data.tags}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/[0.08] bg-[#12121a] px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/[0.05] text-gray-400 mb-4">
              <FiFilm size={26} />
            </div>
            <h3 className="text-lg font-semibold text-white">No videos found</h3>
            <p className="mt-1 text-sm text-gray-400">
              {selectedTag !== "All"
                ? `No videos match the "${selectedTag}" tag.`
                : "Try searching for a video or browsing a category above."}
            </p>
            {selectedTag !== "All" && (
              <button
                type="button"
                onClick={() => handleTagSelect("All")}
                className="mt-4 rounded-xl bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-500 transition"
              >
                Reset filter
              </button>
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label="Pagination"
            className="flex flex-wrap items-center justify-center gap-2 pt-4"
          >
            <button
              type="button"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#12121a] px-3.5 py-2 text-sm font-medium text-gray-200 hover:bg-white/10 transition"
            >
              <FiChevronLeft size={16} />
              Prev
            </button>

            {pageNumbers[0] > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => handlePageChange(1)}
                  className="h-9 min-w-9 rounded-xl border border-white/10 bg-[#12121a] px-3 text-sm font-medium text-gray-300 hover:bg-white/10 transition"
                >
                  1
                </button>
                {pageNumbers[0] > 2 && (
                  <span className="px-1 text-gray-500">…</span>
                )}
              </>
            )}

            {pageNumbers.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handlePageChange(num)}
                aria-current={num === currentPage ? "page" : undefined}
                className={`h-9 min-w-9 rounded-xl px-3 text-sm font-medium transition ${
                  num === currentPage
                    ? "bg-pink-600 text-white shadow-md shadow-pink-600/25"
                    : "border border-white/10 bg-[#12121a] text-gray-300 hover:bg-white/10"
                }`}
              >
                {num}
              </button>
            ))}

            {pageNumbers[pageNumbers.length - 1] < totalPages && (
              <>
                {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                  <span className="px-1 text-gray-500">…</span>
                )}
                <button
                  type="button"
                  onClick={() => handlePageChange(totalPages)}
                  className="h-9 min-w-9 rounded-xl border border-white/10 bg-[#12121a] px-3 text-sm font-medium text-gray-300 hover:bg-white/10 transition"
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#12121a] px-3.5 py-2 text-sm font-medium text-gray-200 hover:bg-white/10 transition"
            >
              Next
              <FiChevronRight size={16} />
            </button>
          </nav>
        )}
      </section>
    </div>
  );
}
