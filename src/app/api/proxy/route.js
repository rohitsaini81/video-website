import { findVideos } from "@/app/api/video/fetchVideos.js";
import { STREAM_API_URI } from "@/lib/media.js";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const queryString = searchParams.toString();
  const q = searchParams.get("q") || searchParams.get("query") || "";
  const externalUrl = `${STREAM_API_URI}/api/stream/search?${queryString}`;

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
      return Response.json(data, {
        headers: {
          "Cache-Control": "no-store",
        },
      });
    }
  } catch {
    // Fall through to DB search
  }

  if (q.trim()) {
    try {
      const results = await findVideos(q);
      return Response.json(results, {
        headers: {
          "Cache-Control": "no-store",
        },
      });
    } catch {
      // Fall through to error response
    }
  }

  return Response.json(
    { error: "Failed to fetch search results" },
    { status: 502 }
  );
}
