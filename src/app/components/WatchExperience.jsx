"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FiBookmark,
  FiShare2,
  FiCheck,
  FiDownload,
  FiClock,
  FiChevronRight,
  FiChevronDown,
  FiChevronUp,
  FiTag,
} from "react-icons/fi";
import { MdOutlineRectangle, MdOutlineCrop169 } from "react-icons/md";
import VideoPlayer from "@/app/components/SimpleVideoPlayer";
import Card from "@/app/components/Card";
import {
  getCategoryHref,
  getWatchHref,
  normalizeTags,
} from "@/lib/media";
import { useVideoLibrary } from "@/lib/useVideoLibrary";

export default function WatchExperience({
  video,
  videoSource,
  posterSource,
  relatedVideos = [],
}) {
  const router = useRouter();
  const { isFavorite, toggleFavorite, prefs, updatePrefs, hydrated } =
    useVideoLibrary();

  const [theaterMode, setTheaterMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);

  const saved = hydrated ? isFavorite(video) : false;
  const activeTheater = hydrated ? (prefs.theaterMode ?? theaterMode) : theaterMode;

  const tags = normalizeTags(video.tags);
  const nextVideo = relatedVideos.length > 0 ? relatedVideos[0] : null;

  const handleToggleTheater = useCallback(() => {
    const next = !activeTheater;
    setTheaterMode(next);
    updatePrefs({ theaterMode: next });
  }, [activeTheater, updatePrefs]);

  const handleNext = useCallback(() => {
    if (!nextVideo) return;
    router.push(getWatchHref(nextVideo.title));
  }, [nextVideo, router]);

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: video.title,
          url,
        });
        return;
      } catch {
        // User cancelled or share unsupported — fall through to copy
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback prompt if clipboard unavailable
      setCopied(false);
    }
  };

  const description = video.description?.trim() || "";
  const isLongDesc = description.length > 220;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex items-center gap-1.5 text-xs sm:text-sm text-gray-400 overflow-hidden"
      >
        <Link href="/" className="shrink-0 hover:text-pink-400 transition">
          Home
        </Link>
        <FiChevronRight size={14} className="shrink-0 text-gray-600" />
        {tags[0] && (
          <>
            <Link
              href={getCategoryHref(tags[0])}
              className="shrink-0 hover:text-pink-400 transition"
            >
              {tags[0]}
            </Link>
            <FiChevronRight size={14} className="shrink-0 text-gray-600" />
          </>
        )}
        <span className="truncate text-gray-200">{video.title}</span>
      </nav>

      {/* Theater Mode Player Container */}
      {activeTheater && (
        <div className="mb-6">
          <VideoPlayer
            src={videoSource}
            poster={posterSource}
            title={video.title}
            videoMeta={video}
            downloadUrl={videoSource}
            nextVideo={nextVideo}
            onNext={nextVideo ? handleNext : undefined}
            theaterMode={activeTheater}
            onToggleTheater={handleToggleTheater}
          />
        </div>
      )}

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Primary Column */}
        <div className="lg:col-span-8 space-y-5">
          {!activeTheater && (
            <VideoPlayer
              src={videoSource}
              poster={posterSource}
              title={video.title}
              videoMeta={video}
              downloadUrl={videoSource}
              nextVideo={nextVideo}
              onNext={nextVideo ? handleNext : undefined}
              theaterMode={activeTheater}
              onToggleTheater={handleToggleTheater}
            />
          )}

          {/* Video Info & Action Bar */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#12121a] p-4 sm:p-5">
            <h1 className="text-lg sm:text-2xl font-bold leading-snug text-white">
              {video.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              {/* Meta */}
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-gray-400">
                {video.duration && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-1 text-gray-200">
                    <FiClock size={14} className="text-pink-400" />
                    {video.duration}
                  </span>
                )}
                {video.id !== undefined && video.id !== null && (
                  <span className="text-gray-500">ID #{video.id}</span>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleFavorite(video)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition active:scale-95 ${
                    saved
                      ? "bg-pink-600 text-white shadow-md shadow-pink-600/25"
                      : "border border-white/10 bg-white/[0.05] text-gray-200 hover:bg-white/10"
                  }`}
                >
                  <FiBookmark size={15} className={saved ? "fill-current" : ""} />
                  <span>{saved ? "Saved" : "Save"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2 text-xs sm:text-sm font-medium text-gray-200 hover:bg-white/10 active:scale-95 transition"
                >
                  {copied ? (
                    <>
                      <FiCheck size={15} className="text-emerald-400" />
                      <span className="text-emerald-300">Copied</span>
                    </>
                  ) : (
                    <>
                      <FiShare2 size={15} />
                      <span>Share</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleToggleTheater}
                  className="hidden lg:inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2 text-xs sm:text-sm font-medium text-gray-200 hover:bg-white/10 active:scale-95 transition"
                >
                  {activeTheater ? (
                    <>
                      <MdOutlineCrop169 size={17} />
                      <span>Default</span>
                    </>
                  ) : (
                    <>
                      <MdOutlineRectangle size={17} />
                      <span>Theater</span>
                    </>
                  )}
                </button>

                <Link
                  href={`/download/${video.id ?? ""}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-rose-500 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-md shadow-pink-600/20 hover:from-pink-500 hover:to-rose-400 active:scale-95 transition"
                >
                  <FiDownload size={15} />
                  <span>Download</span>
                </Link>
              </div>
            </div>

            {/* Description */}
            {description && (
              <div className="mt-4 rounded-xl bg-white/[0.03] border border-white/[0.05] p-3.5">
                <p
                  className={`text-sm leading-relaxed text-gray-300 whitespace-pre-line ${
                    !descExpanded && isLongDesc ? "line-clamp-3" : ""
                  }`}
                >
                  {description}
                </p>
                {isLongDesc && (
                  <button
                    type="button"
                    onClick={() => setDescExpanded((prev) => !prev)}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-pink-400 hover:text-pink-300 transition"
                  >
                    {descExpanded ? (
                      <>
                        Show less <FiChevronUp size={14} />
                      </>
                    ) : (
                      <>
                        Show more <FiChevronDown size={14} />
                      </>
                    )}
                  </button>
                )}
              </div>
            )}

            {/* Tags */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-gray-500 mr-1">
                <FiTag size={13} />
                Tags
              </span>
              {tags.length > 0 ? (
                tags.map((tag) => (
                  <Link
                    key={tag}
                    href={getCategoryHref(tag)}
                    className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-medium text-gray-200 hover:border-pink-500/40 hover:bg-pink-500/15 hover:text-pink-300 transition"
                  >
                    {tag}
                  </Link>
                ))
              ) : (
                <span className="text-xs text-gray-500">No tags available</span>
              )}
            </div>
          </div>

          {/* Mobile/Tablet Keyboard Hint? Hide on touch-only */}
          <p className="hidden lg:block text-xs text-gray-500 px-1">
            Shortcuts: <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-gray-300">Space</kbd> Play/Pause ·{" "}
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-gray-300">J</kbd>/<kbd className="rounded bg-white/10 px-1.5 py-0.5 text-gray-300">L</kbd> ±10s ·{" "}
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-gray-300">M</kbd> Mute ·{" "}
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-gray-300">F</kbd> Fullscreen ·{" "}
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-gray-300">T</kbd> Theater ·{" "}
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-gray-300">?</kbd> All shortcuts
          </p>
        </div>

        {/* Up Next / Related Videos Sidebar */}
        <aside className="lg:col-span-4">
          <div className="rounded-2xl border border-white/[0.08] bg-[#12121a] p-3.5 sm:p-4 lg:sticky lg:top-[132px]">
            <div className="mb-3 flex items-center justify-between px-1">
              <h2 className="text-base font-semibold text-white">Up Next</h2>
              <span className="text-xs text-gray-500">
                {relatedVideos.length} videos
              </span>
            </div>

            {relatedVideos.length > 0 ? (
              <div className="space-y-1.5 max-h-[68vh] overflow-y-auto pr-1">
                {relatedVideos.map((item, index) => (
                  <Card
                    key={item.id ?? `${item.title}-${index}`}
                    id={item.id}
                    image={item.img_url || item.image}
                    title={item.title}
                    duration={item.duration}
                    compact
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-white/[0.03] px-4 py-8 text-center">
                <p className="text-sm text-gray-400">No related videos yet.</p>
                <Link
                  href="/"
                  className="mt-3 inline-block text-xs font-semibold text-pink-400 hover:text-pink-300"
                >
                  Browse all videos →
                </Link>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
