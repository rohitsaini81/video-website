"use client";

import { useState } from "react";
import Link from "next/link";
import { FiPlay, FiBookmark, FiClock } from "react-icons/fi";
import {
  FALLBACK_IMAGE,
  getCategoryHref,
  getProgressPercent,
  getWatchHref,
  normalizeTags,
  resolveImageUrl,
} from "@/lib/media";
import { useVideoLibrary } from "@/lib/useVideoLibrary";

export default function Card({
  id,
  image,
  title = "Untitled Video",
  duration,
  tags,
  compact = false,
}) {
  const resolved = resolveImageUrl(image);
  const [imgSrc, setImgSrc] = useState(resolved);
  const { isFavorite, toggleFavorite, getProgress, hydrated } = useVideoLibrary();

  const videoPayload = { id, title, image, duration };
  const saved = hydrated ? isFavorite(videoPayload) : false;
  const progressEntry = hydrated ? getProgress(videoPayload) : null;
  const watchPercent =
    progressEntry && progressEntry.totalDuration > 0
      ? getProgressPercent(progressEntry.currentTime, progressEntry.totalDuration)
      : 0;

  const watchHref = getWatchHref(title);
  const tagList = normalizeTags(tags).slice(0, 2);

  const handleToggleSave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(videoPayload);
  };

  if (compact) {
    return (
      <Link
        href={watchHref}
        className="group flex gap-3 rounded-xl p-1.5 transition hover:bg-white/[0.06]"
      >
        <div className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-lg bg-[#161622]">
          <img
            src={imgSrc}
            alt={title}
            loading="lazy"
            onError={() => {
              if (imgSrc !== FALLBACK_IMAGE) setImgSrc(FALLBACK_IMAGE);
            }}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {duration && (
            <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-white backdrop-blur-sm">
              {duration}
            </span>
          )}
          {watchPercent > 1 && (
            <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
              <div
                style={{ width: `${watchPercent}%` }}
                className="h-full bg-pink-500"
              />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 py-0.5">
          <h4 className="line-clamp-2 text-sm font-medium leading-snug text-gray-100 group-hover:text-pink-300 transition">
            {title}
          </h4>
          {duration && (
            <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
              <FiClock size={12} />
              {duration}
            </p>
          )}
        </div>
      </Link>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#12121a] transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-500/35 hover:shadow-xl hover:shadow-black/40">
      {/* Thumbnail */}
      <Link
        href={watchHref}
        className="relative block aspect-video w-full overflow-hidden bg-[#181824]"
      >
        <img
          src={imgSrc}
          alt={title}
          loading="lazy"
          onError={() => {
            if (imgSrc !== FALLBACK_IMAGE) setImgSrc(FALLBACK_IMAGE);
          }}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
        />

        {/* Hover Dark Scrim + Play Icon */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-200 group-hover:bg-black/35">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pink-600/90 text-white opacity-0 scale-75 shadow-lg shadow-pink-600/30 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100">
            <FiPlay size={20} className="ml-0.5 fill-current" />
          </span>
        </div>

        {/* Save / Bookmark Quick Button */}
        <button
          type="button"
          onClick={handleToggleSave}
          aria-label={saved ? "Remove from saved" : "Save video"}
          title={saved ? "Saved" : "Save for later"}
          className={`absolute top-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition ${
            saved
              ? "bg-pink-600 text-white shadow-md"
              : "bg-black/55 text-white/90 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-pink-600"
          }`}
        >
          <FiBookmark size={15} className={saved ? "fill-current" : ""} />
        </button>

        {/* Duration Badge */}
        {duration && (
          <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-2 py-0.5 text-xs font-medium tabular-nums text-white backdrop-blur-sm">
            {duration}
          </span>
        )}

        {/* Watch Progress Bar */}
        {watchPercent > 1 && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
            <div
              style={{ width: `${watchPercent}%` }}
              className="h-full bg-gradient-to-r from-pink-500 to-rose-400"
            />
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="flex flex-1 flex-col justify-between p-3.5">
        <Link href={watchHref} className="block">
          <h3 className="line-clamp-2 text-sm sm:text-[15px] font-semibold leading-snug text-gray-100 group-hover:text-pink-300 transition">
            {title}
          </h3>
        </Link>

        {tagList.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {tagList.map((tag) => (
              <Link
                key={tag}
                href={getCategoryHref(tag)}
                className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] font-medium text-gray-300 hover:bg-pink-500/20 hover:text-pink-300 transition"
              >
                {tag}
              </Link>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
