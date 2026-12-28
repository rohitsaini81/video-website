export const VIDEO_BASE_URI =
  process.env.NEXT_PUBLIC_VIDEO_BASE_URI ||
  "https://pub-a919e0e7442047299d7072ac1b2ab5d0.r2.dev/";

export const STREAM_API_URI =
  process.env.NEXT_PUBLIC_STREAM_API_URI ||
  "https://www.stream.xxxvideoss.site";

export const FALLBACK_IMAGE = "/dance.gif";

function trimTrailingSlash(url) {
  return String(url || "").replace(/\/+$/, "");
}

function isInvalidMediaValue(value) {
  return (
    value === null ||
    value === undefined ||
    value === false ||
    value === "" ||
    value === "false" ||
    value === "null" ||
    value === "undefined"
  );
}

/**
 * Safely extract a filename from a URL or path string.
 */
function extractFilename(value) {
  const cleaned = String(value).split("?")[0].split("#")[0];
  const segments = cleaned.split("/").filter(Boolean);
  return segments.length > 0 ? segments[segments.length - 1] : "";
}

/**
 * Resolve a card thumbnail URL consistently across all pages.
 */
export function resolveImageUrl(image) {
  if (isInvalidMediaValue(image)) return FALLBACK_IMAGE;

  const raw = String(image).trim();
  const base = trimTrailingSlash(VIDEO_BASE_URI);

  if (raw.startsWith("data:")) return raw;

  // Keep known local static assets as-is
  if (raw.startsWith("/dance.gif") || raw.startsWith("/images/")) return raw;

  const filename = extractFilename(raw);
  if (filename) {
    return `${base}/photos/${filename}`;
  }

  return raw.startsWith("http") ? raw : FALLBACK_IMAGE;
}

/**
 * Resolve a poster image URL for the video player.
 * Uses the R2 photos bucket by default, matching card thumbnails.
 */
export function resolvePosterUrl(poster) {
  return resolveImageUrl(poster);
}

/**
 * Resolve a playable/downloadable video URL.
 */
export function resolveVideoUrl(videoUrl, { replaceDownloads = true } = {}) {
  if (isInvalidMediaValue(videoUrl)) return "";

  const raw = String(videoUrl).trim();
  let resolved = "";

  if (/^https?:\/\//i.test(raw)) {
    resolved = raw;
  } else {
    const base = trimTrailingSlash(VIDEO_BASE_URI);
    const path = raw.replace(/^\/+/, "");
    resolved = `${base}/${path}`;
  }

  if (replaceDownloads) {
    resolved = resolved.replace(/\/downloads\//, "/videos/");
  }

  return resolved;
}

/**
 * Safely decode a URL path segment without throwing on malformed percent sequences.
 */
export function safeDecodeURIComponent(value) {
  if (value === null || value === undefined) return "";
  try {
    return decodeURIComponent(String(value));
  } catch {
    return String(value);
  }
}

/**
 * Build a safe watch page href from a video title.
 */
export function getWatchHref(title) {
  return `/watch/${encodeURIComponent(String(title || ""))}`;
}

/**
 * Build a safe search page href.
 */
export function getSearchHref(query) {
  return `/search/${encodeURIComponent(String(query || "").trim())}`;
}

/**
 * Build a safe category page href.
 */
export function getCategoryHref(category) {
  return `/category/${encodeURIComponent(String(category || "").trim())}`;
}

/**
 * Normalize tags from DB (array, JSON string, or comma-separated string).
 */
export function normalizeTags(tags) {
  if (!tags) return [];
  if (Array.isArray(tags)) {
    return tags
      .map((t) => String(t ?? "").trim())
      .filter(Boolean);
  }
  if (typeof tags === "string") {
    const trimmed = tags.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        return normalizeTags(parsed);
      } catch {
        // Fall through to comma split
      }
    }
    return trimmed
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * Format seconds into M:SS or H:MM:SS safely.
 */
export function formatTime(seconds) {
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }

  const totalSeconds = Math.floor(seconds);
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  const paddedSecs = String(secs).padStart(2, "0");
  if (hrs > 0) {
    const paddedMins = String(mins).padStart(2, "0");
    return `${hrs}:${paddedMins}:${paddedSecs}`;
  }
  return `${mins}:${paddedSecs}`;
}

/**
 * Parse a duration string like "12:34" or "1:02:05" into seconds for sorting.
 */
export function parseDurationToSeconds(duration) {
  if (typeof duration === "number" && Number.isFinite(duration)) return duration;
  if (!duration || typeof duration !== "string") return 0;

  const parts = duration
    .trim()
    .split(":")
    .map((part) => Number.parseInt(part, 10));

  if (parts.some((n) => Number.isNaN(n))) return 0;

  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 1) return parts[0];
  return 0;
}

/**
 * Calculate clamped percentage (0-100) for progress bars.
 */
export function getProgressPercent(currentTime, duration) {
  if (
    !Number.isFinite(currentTime) ||
    !Number.isFinite(duration) ||
    duration <= 0
  ) {
    return 0;
  }
  return Math.min(100, Math.max(0, (currentTime / duration) * 100));
}
