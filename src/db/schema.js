import { integer, jsonb, pgTable, text } from "drizzle-orm/pg-core";

export const videos = pgTable("videos", {
  id: integer("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  image: text("image"),
  img_url: text("img_url"),
  video_url: text("video_url"),
  duration: text("duration"),
  tags: jsonb("tags").$type([]),
});
