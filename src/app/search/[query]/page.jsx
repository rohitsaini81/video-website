import Link from "next/link";
import { FiSearch, FiHome, FiAlertTriangle } from "react-icons/fi";
import Card from "@/app/components/Card";
import { findVideos } from "@/app/api/video/fetchVideos.js";
import { safeDecodeURIComponent } from "@/lib/media";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { query: rawQuery = "" } = (await params) || {};
  const query = safeDecodeURIComponent(rawQuery).trim();
  return {
    title: query ? `Search: ${query}` : "Search Videos",
    description: `Search results for ${query}`,
  };
}

export default async function SearchPage({ params }) {
  const { query: rawQuery = "" } = (await params) || {};
  const query = safeDecodeURIComponent(rawQuery).trim();

  let videos = [];
  let errorMessage = "";

  if (query) {
    try {
      const results = await findVideos(query);
      videos = Array.isArray(results) ? results : [];
    } catch (err) {
      console.error("Error searching videos:", err);
      errorMessage = "Failed to query the video database. Please try again.";
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-pink-500/15 text-pink-400">
            <FiSearch size={20} />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
              Search Results
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              &ldquo;{query || "All"}&rdquo;
            </h1>
          </div>
        </div>

        <span className="self-start sm:self-auto rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs sm:text-sm font-medium text-gray-300">
          {videos.length} {videos.length === 1 ? "result" : "results"}
        </span>
      </div>

      {/* Error State */}
      {errorMessage && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          <FiAlertTriangle size={18} className="shrink-0 mt-0.5 text-amber-400" />
          <p>{errorMessage}</p>
        </div>
      )}

      {/* Results Grid */}
      {videos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {videos.map((data, index) => (
            <Card
              key={data.id ?? `${data.title}-${index}`}
              id={data.id}
              image={data.img_url || data.image}
              title={data.title}
              duration={data.duration}
              tags={data.tags}
            />
          ))}
        </div>
      ) : (
        !errorMessage && (
          <div className="rounded-2xl border border-white/[0.08] bg-[#12121a] px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/[0.05] text-gray-400">
              <FiSearch size={24} />
            </div>
            <h2 className="text-lg font-semibold text-white">
              No videos matched your search
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Try a shorter keyword or browse popular categories from the top menu.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pink-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-pink-500 transition"
            >
              <FiHome size={15} />
              Back to Home
            </Link>
          </div>
        )
      )}
    </div>
  );
}
