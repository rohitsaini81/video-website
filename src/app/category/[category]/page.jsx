"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { FiTag, FiRefreshCw, FiAlertCircle, FiHome } from "react-icons/fi";
import Card from "@/app/components/Card";
import VideoGridSkeleton from "@/app/components/VideoGridSkeleton";
import { safeDecodeURIComponent } from "@/lib/media";

export default function CategoryPage() {
  const params = useParams();
  const rawCategory = Array.isArray(params?.category)
    ? params.category[0]
    : params?.category || "";
  const categoryName = safeDecodeURIComponent(rawCategory).trim();

  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCategory = useCallback(async () => {
    if (!categoryName) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/category?tag=${encodeURIComponent(categoryName)}`,
        { cache: "no-store" }
      );
      const data = await response.json();

      if (!response.ok || !Array.isArray(data)) {
        throw new Error(data?.error || "Failed to load category videos.");
      }

      setVideos(data);
    } catch (err) {
      setVideos([]);
      setError(err?.message || "Unable to load videos for this category.");
    } finally {
      setLoading(false);
    }
  }, [categoryName]);

  useEffect(() => {
    loadCategory();
  }, [loadCategory]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pink-500/15 text-pink-400">
            <FiTag size={20} />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
              Category
            </p>
            <h1 className="text-xl sm:text-2xl font-bold capitalize text-white">
              {categoryName || "Browse"}
            </h1>
          </div>
        </div>

        {!loading && !error && (
          <span className="self-start sm:self-auto rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs sm:text-sm font-medium text-gray-300">
            {videos.length} {videos.length === 1 ? "video" : "videos"}
          </span>
        )}
      </div>

      {/* States */}
      {loading ? (
        <VideoGridSkeleton count={8} />
      ) : error ? (
        <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 px-6 py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/20 text-rose-400">
            <FiAlertCircle size={24} />
          </div>
          <h2 className="text-lg font-semibold text-white">
            Could not load category
          </h2>
          <p className="mt-1 text-sm text-rose-200/80">{error}</p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={loadCategory}
              className="inline-flex items-center gap-2 rounded-xl bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-500 transition"
            >
              <FiRefreshCw size={15} />
              Retry
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-white/10 transition"
            >
              <FiHome size={15} />
              Home
            </Link>
          </div>
        </div>
      ) : videos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {videos.map((video, index) => (
            <Card
              key={video.id ?? video._id ?? `${video.title}-${index}`}
              id={video.id}
              title={video.title}
              image={video.img_url || video.image}
              duration={video.duration}
              tags={video.tags}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/[0.08] bg-[#12121a] px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/[0.05] text-gray-400">
            <FiTag size={24} />
          </div>
          <h2 className="text-lg font-semibold text-white">
            No videos found in this category
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Check back later or explore another category.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pink-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-pink-500 transition"
          >
            <FiHome size={15} />
            Browse All Videos
          </Link>
        </div>
      )}
    </div>
  );
}
