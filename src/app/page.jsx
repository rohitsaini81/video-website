import HomeFeed from "@/app/components/HomeFeed";
import { fetchVideos } from "@/app/api/video/fetchVideos.js";
import { resolveImageUrl } from "@/lib/media";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let videos = [];
  let errorMessage = "";

  try {
    const data = await fetchVideos();
    videos = (Array.isArray(data) ? data : []).filter(
      (video) => video && video.image !== "false" && video.image !== false
    );
  } catch (error) {
    console.error("Error fetching videos:", error);
    errorMessage =
      "Could not connect to the video database. Please check your connection or try again shortly.";
  }

  const videoSchema =
    videos.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: videos.slice(0, 50).map((video, index) => ({
            "@type": "VideoObject",
            position: index + 1,
            name: video.title,
            description: video.description || video.title,
            thumbnailUrl: resolveImageUrl(video.img_url || video.image),
            contentUrl: `/watch/${encodeURIComponent(video.title || "")}`,
          })),
        }
      : null;

  return (
    <>
      {videoSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema) }}
        />
      )}
      <HomeFeed videos={videos} errorMessage={errorMessage} />
    </>
  );
}
