import { eq, ilike, or, sql, ne } from "drizzle-orm";
import { db } from "@/db/index.js";
import { videos } from "@/db/schema.js";

export async function fetchVideos() {
  return db.select().from(videos);
}

export async function findVideos(query) {
  const search = String(query || "").trim();
  if (!search) return [];

  const pattern = `%${search}%`;
  return db
    .select()
    .from(videos)
    .where(
      or(
        ilike(videos.title, pattern),
        ilike(videos.description, pattern),
        sql`${videos.tags}::text ILIKE ${pattern}`
      )
    );
}

export async function fetchVideoByQuery(query) {
  const normalized = String(query || "").trim();
  if (!normalized) return null;

  const [video] = await db
    .select()
    .from(videos)
    .where(eq(videos.title, normalized))
    .limit(1);

  if (video) return video;

  // Case-insensitive fallback if URL casing changed
  const [caseInsensitive] = await db
    .select()
    .from(videos)
    .where(ilike(videos.title, normalized))
    .limit(1);

  return caseInsensitive ?? null;
}

export async function fetchVideoById(id) {
  const numericId = Number.parseInt(String(id), 10);
  if (!Number.isFinite(numericId)) return null;

  const [video] = await db
    .select()
    .from(videos)
    .where(eq(videos.id, numericId))
    .limit(1);

  return video ?? null;
}

export async function fetchVideosByTag(tag) {
  const search = String(tag || "").trim();
  if (!search) return [];

  const pattern = `%${search}%`;
  return db
    .select()
    .from(videos)
    .where(
      or(
        sql`${videos.tags}::text ILIKE ${pattern}`,
        ilike(videos.title, pattern),
        ilike(videos.description, pattern)
      )
    );
}

export async function fetchRelatedVideos(currentVideo, limit = 12) {
  if (!currentVideo) return [];

  const candidates = await db
    .select()
    .from(videos)
    .where(ne(videos.id, currentVideo.id))
    .limit(Math.max(limit * 3, 30));

  const currentTags = new Set(
    Array.isArray(currentVideo.tags)
      ? currentVideo.tags.map((t) => String(t).toLowerCase().trim())
      : []
  );

  const scored = candidates.map((candidate) => {
    const candidateTags = Array.isArray(candidate.tags)
      ? candidate.tags.map((t) => String(t).toLowerCase().trim())
      : [];
    const overlap = candidateTags.reduce(
      (count, tag) => (currentTags.has(tag) ? count + 1 : count),
      0
    );
    return { candidate, overlap };
  });

  scored.sort((a, b) => b.overlap - a.overlap);

  return scored
    .map((entry) => entry.candidate)
    .filter((v) => v.image !== "false" && v.image !== false)
    .slice(0, limit);
}
