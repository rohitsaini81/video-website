import Head from "next/head";
import Link from "next/link";
import VideoPlayer from "@/app/components/SimpleVideoPlayer";
import { Video_Uri } from "@/app/layout";
import { fetchVideoByQuery } from "@/app/api/video/fetchVideos.js";

export default async function WatchPage({ params }) {
  const query = decodeURIComponent(params?.slug || "");
  let video = null;
  try { video = (await fetchVideoByQuery(query))?.data?.[0] || null; } catch (error) { console.error("Error fetching video:", error); }
  if (!video) return <div className="empty-state"><p>Video not found</p></div>;
  const source = `${Video_Uri}${video.video_url || ""}`.replace("downloads", "videos");
  return <>
    <Head><title>{video.title || "Watch Video"}</title><meta name="description" content={video.description || "Enjoy watching videos"} /></Head>
    <div className="watch-page">
      <div className="watch-heading"><p className="eyebrow">NOW PLAYING</p><h1>{video.title || query}</h1></div>
      <div className="watch-card">
        <VideoPlayer publicId={source} poster={video.image} />
        <div className="video-meta"><p className="video-title">{video.title || "Untitled"}</p><p className="video-detail">Duration: {video.duration || "Unknown"}</p></div>
        <div className="tag-row"><span className="video-detail">Tags</span>{video.tags?.length ? video.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>) : <span className="video-detail">No tags</span>}</div>
        <Link href={`/download/${video.id || ""}`} className="download-button">Download full video</Link>
      </div>
    </div>
  </>;
}
