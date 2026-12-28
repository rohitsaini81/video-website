import Link from "next/link";
import { FiDownload, FiArrowLeft, FiClock, FiTag, FiAlertCircle } from "react-icons/fi";
import VideoPlayer from "@/app/components/SimpleVideoPlayer";
import { fetchVideoById } from "@/app/api/video/fetchVideos.js";
import {
  STREAM_API_URI,
  getCategoryHref,
  getWatchHref,
  normalizeTags,
  resolvePosterUrl,
  resolveVideoUrl,
} from "@/lib/media";

export const dynamic = "force-dynamic";

export default async function DownloadPage({ params }) {
  const { id } = (await params) || {};

  if (!id) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <FiAlertCircle size={32} className="text-rose-400 mb-3" />
        <h1 className="text-xl font-bold text-white">Invalid download link</h1>
        <Link
          href="/"
          className="mt-5 rounded-xl bg-pink-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-pink-500 transition"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  let videoData = null;

  // Try database lookup first
  try {
    const dbVideo = await fetchVideoById(id);
    if (dbVideo) {
      videoData = {
        id: dbVideo.id,
        title: dbVideo.title,
        description: dbVideo.description,
        duration: dbVideo.duration,
        videoUrl: dbVideo.video_url,
        poster: dbVideo.image || dbVideo.img_url,
        tags: normalizeTags(dbVideo.tags),
      };
    }
  } catch (err) {
    console.error("Database lookup failed on download page:", err);
  }

  // Fallback to external stream API if not found in DB
  if (!videoData) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(
        `${STREAM_API_URI}/api/stream/video?id=${encodeURIComponent(id)}`,
        {
          cache: "no-store",
          signal: controller.signal,
        }
      );
      clearTimeout(timeout);

      if (res.ok) {
        const external = await res.json();
        if (external && !external.error) {
          videoData = {
            id: external.id ?? id,
            title: external.title || "Untitled Video",
            description: external.description || "",
            duration: external.duration || "",
            videoUrl: external.video || external.video_url || "",
            poster: external.image || external.img_url || "",
            tags: normalizeTags(external.tagsList || external.tags),
          };
        }
      }
    } catch (err) {
      console.error("External API lookup failed on download page:", err);
    }
  }

  if (!videoData) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
          <FiAlertCircle size={28} />
        </div>
        <h1 className="text-2xl font-bold text-white">Video unavailable</h1>
        <p className="mt-2 text-sm text-gray-400">
          We couldn&apos;t load download information for video #{id}.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-xl bg-pink-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-pink-500 transition"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const downloadUrl = resolveVideoUrl(videoData.videoUrl, {
    replaceDownloads: false,
  });
  const streamUrl = resolveVideoUrl(videoData.videoUrl, {
    replaceDownloads: true,
  });
  const posterUrl = resolvePosterUrl(videoData.poster);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={getWatchHref(videoData.title)}
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-300 hover:text-pink-400 transition"
        >
          <FiArrowLeft size={16} />
          Back to Watch Page
        </Link>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          HD Download Ready
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#12121a] p-4 sm:p-6 space-y-5">
        <h1 className="text-xl sm:text-2xl font-bold text-white">
          {videoData.title}
        </h1>

        <VideoPlayer
          src={streamUrl || downloadUrl}
          poster={posterUrl}
          title={videoData.title}
          downloadUrl={downloadUrl}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 pt-5">
          <div className="space-y-2.5">
            {videoData.duration && (
              <p className="flex items-center gap-1.5 text-sm text-gray-300">
                <FiClock size={15} className="text-pink-400" />
                <span>Duration: {videoData.duration}</span>
              </p>
            )}
            {videoData.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <FiTag size={14} className="text-gray-500" />
                {videoData.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={getCategoryHref(tag)}
                    className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-xs text-gray-300 hover:border-pink-500/40 hover:text-pink-300 transition"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {downloadUrl ? (
            <a
              href={downloadUrl}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 hover:from-emerald-500 hover:to-teal-400 active:scale-95 transition"
            >
              <FiDownload size={18} />
              Download HD Video
            </a>
          ) : (
            <span className="text-sm text-gray-500">Download URL unavailable</span>
          )}
        </div>
      </div>
    </div>
  );
}
