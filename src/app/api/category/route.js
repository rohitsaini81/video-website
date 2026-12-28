import { fetchVideosByTag } from "@/app/api/video/fetchVideos.js";
import { STREAM_API_URI } from "@/lib/media.js";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const tag = searchParams.get("tag")?.trim() || "";
  const query = searchParams.toString();
  const externalUrl = `${STREAM_API_URI}/api/stream/category?${query}`;

  // Try external API first, fall back to database tag matching if unavailable
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(externalUrl, {
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timeout);

    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        return Response.json(data, {
          headers: {
            "Cache-Control": "no-store",
          },
        });
      }
    }
  } catch {
    // Fall through to database fallback
  }

  if (tag) {
    try {
      const dbVideos = await fetchVideosByTag(tag);
      return Response.json(dbVideos, {
        headers: {
          "Cache-Control": "no-store",
        },
      });
    } catch {
      // Fall through to error response
    }
  }

  return Response.json(
    { error: "Failed to fetch category videos" },
    { status: 502 }
  );
}
