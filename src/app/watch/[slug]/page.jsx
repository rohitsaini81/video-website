// src/app/watch/[slug]/page.jsx
import Head from "next/head";
import Link from "next/link";
import VideoPlayer from "@/app/components/SimpleVideoPlayer";
import { Video_Uri } from "@/app/layout";
import { fetchVideoByQuery } from "@/app/api/video/fetchVideos.js"; // server-side fetch

// This is a Server Component by default
export default async function WatchPage({ params }) {
  const slug = params?.slug || "";
  const query = decodeURIComponent(slug);

  let video = null;

  try {
    video = await fetchVideoByQuery(query);
  } catch (err) {
    console.error("Error fetching videos:", err);
  }


  let videoSource = video ? Video_Uri + (video.video_url || "") : "";
  videoSource = videoSource?videoSource.replace("downloads", "videos"):videoSource;
  const videoSchema = video
    ? {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: video.title || "Unknown Video",
        description: video.description || "No description available",
        thumbnailUrl: video.image || video.img_url || "",
        contentUrl: `${process.env.NEXT_PUBLIC_BASE_URL || ""}/watch/${slug}`,
      }
    : null;

  if (!video) {
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-400">
        <p>Video not found</p>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>{video.title || "Watch Video"}</title>
        <meta
          name="description"
          content={video.description || "Enjoy watching videos"}
        />
        {videoSchema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema) }}
          />
        )}
      </Head>

      <div className="flex flex-col items-center min-h-screen bg-gray-900 text-white p-6">
        <div className="bg-gray-800 border border-pink-500 shadow-lg rounded-lg p-4 mb-4 text-center">
          <p className="text-pink-400 font-bold">Watch HD:</p>
          <span className="text-gray-300">{query}</span>
        </div>

        <div className="w-full max-w-3xl flex flex-col items-center bg-gray-800 p-4 rounded-lg shadow-md">
          <div className="flex flex-col w-full">
            <VideoPlayer publicId={videoSource} poster={video.image || video.img_url || ""} />
            <div className="mt-4 p-4 bg-gray-700 rounded-lg">
              <p className="text-lg font-bold">{video.title || "Untitled"}</p>
              <p className="text-gray-400">Duration: {video.duration || "Unknown"}</p>
            </div>

            <div className="mt-4">
              <span className="font-semibold">Tags: </span>
              {video.tags?.length > 0
                ? video.tags.map((tag, i) => (
                    <span key={i} className="text-green-400">
                    {tag}
                    {i !== video.tags.length - 1 && ", "}
                    </span>
                  ))
                : <span className="text-gray-500">No tags</span>}
            </div>

            <div className="mt-6">
              <Link
                href={`/download/${video.id || ""}`}
                className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition"
              >
                Download Full Video HD
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
