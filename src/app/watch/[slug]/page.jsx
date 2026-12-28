import Link from "next/link";
import { FiFilm, FiHome } from "react-icons/fi";
import WatchExperience from "@/app/components/WatchExperience";
import {
  fetchVideoByQuery,
  fetchRelatedVideos,
} from "@/app/api/video/fetchVideos.js";
import {
  resolvePosterUrl,
  resolveVideoUrl,
  safeDecodeURIComponent,
} from "@/lib/media";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug = "" } = (await params) || {};
  const query = safeDecodeURIComponent(slug);

  try {
    const video = await fetchVideoByQuery(query);
    if (video) {
      return {
        title: video.title || "Watch Video",
        description: video.description || `Watch ${video.title}`,
      };
    }
  } catch {
    // Fall back to decoded slug title
  }

  return {
    title: query || "Watch Video",
    description: "Watch videos in HD with StreamVault.",
  };
}

export default async function WatchPage({ params }) {
  const { slug = "" } = (await params) || {};
  const query = safeDecodeURIComponent(slug);

  let video = null;
  let relatedVideos = [];
  let dbError = false;

  try {
    video = await fetchVideoByQuery(query);
    if (video) {
      relatedVideos = await fetchRelatedVideos(video, 12).catch(() => []);
    }
  } catch (err) {
    console.error("Error fetching video:", err);
    dbError = true;
  }

  if (!video) {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.05] text-gray-400">
          <FiFilm size={30} />
        </div>
        <h1 className="text-2xl font-bold text-white">
          {dbError ? "Unable to load video" : "Video not found"}
        </h1>
        <p className="mt-2 text-sm text-gray-400">
          {dbError
            ? "Could not connect to the database. Please try again in a moment."
            : `We couldn't find a video matching "${query}".`}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-pink-600 to-rose-500 px-5 py-2.5 text-sm font-semibold text-white hover:from-pink-500 hover:to-rose-400 transition"
        >
          <FiHome size={16} />
          Back to Home
        </Link>
      </div>
    );
  }

  const videoSource = resolveVideoUrl(video.video_url, {
    replaceDownloads: true,
  });
  const posterSource = resolvePosterUrl(video.image || video.img_url);

  const videoSchema = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title || "Untitled Video",
    description: video.description || video.title || "Watch video",
    thumbnailUrl: posterSource,
    contentUrl: `${process.env.NEXT_PUBLIC_BASE_URL || ""}/watch/${encodeURIComponent(
      video.title || slug
    )}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema) }}
      />
      <WatchExperience
        video={video}
        videoSource={videoSource}
        posterSource={posterSource}
        relatedVideos={relatedVideos}
      />
    </>
  );
}
