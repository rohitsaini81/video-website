import { eq, ilike, or } from "drizzle-orm";
import { db } from "@/db/index.js";
import { videos } from "@/db/schema.js";

export async function fetchVideos() {
  return db.select().from(videos);
}

export async function findVideos(query) {
  const search = query.trim();
  if (!search) return [];

  const pattern = `%${search}%`;
  return db
    .select()
    .from(videos)
    .where(or(ilike(videos.title, pattern), ilike(videos.description, pattern)));
}

export async function fetchVideoByQuery(query) {
  const [video] = await db
    .select()
    .from(videos)
    .where(eq(videos.title, query))
    .limit(1);

  return video ?? null;
}
