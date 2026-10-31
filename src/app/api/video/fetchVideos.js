import { createClient } from "@supabase/supabase-js";

function getSupabaseClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_KEY;

  if (!url || !key) {
    const missing = [!url && "SUPABASE_URL", !key && "SUPABASE_KEY"].filter(Boolean);
    throw new Error(`Missing required Supabase environment variable(s): ${missing.join(", ")}`);
  }

  return createClient(url, key);
}

function logQueryError(operation, error) {
  const status = error?.status ?? error?.statusCode ?? "unknown";
  const code = error?.code ?? "unknown";
  const message = error?.message ?? String(error);
  const authFailure = status === 401 || status === 403 || code === "42501";
  const category = authFailure ? "authentication/permission" : "database query";
  console.error(`[Supabase] ${operation} ${category} failure (status: ${status}, code: ${code}): ${message}`);
}

function logRequestError(operation, error) {
  const message = error instanceof Error ? error.message : String(error);
  const category = message.startsWith("Missing required Supabase environment")
    ? "configuration"
    : "connection";
  console.error(`[Supabase] ${operation} ${category} failure: ${message}`);
}

export async function fetchVideos() {
  try {
    const { data, error, status } = await getSupabaseClient().from("videos").select("*");
    if (error) {
      logQueryError("Fetching videos", { ...error, status: error.status ?? status });
      return [];
    }
    if (!Array.isArray(data)) {
      console.error(`[Supabase] Fetching videos returned unexpected data (status: ${status}, expected an array)`);
      return [];
    }
    console.info(`[Supabase] Fetched ${data.length} videos (status: ${status})`);
    return data;
  } catch (error) {
    logRequestError("Fetching videos", error);
    return [];
  }
}

export async function findVideos(query) {
  try {
    const { data, error, status } = await getSupabaseClient()
      .from("videos")
      .select("*")
      .or(`title.ilike.%${query}%,description.ilike.%${query}%`);
    if (error) {
      logQueryError("Searching videos", { ...error, status: error.status ?? status });
      return [];
    }
    if (!Array.isArray(data)) {
      console.error(`[Supabase] Searching videos returned unexpected data (status: ${status}, expected an array)`);
      return [];
    }
    return data;
  } catch (error) {
    logRequestError("Searching videos", error);
    return [];
  }
}

export async function fetchVideoByQuery(query) {
  try {
    const result = await getSupabaseClient().from("videos").select("*").eq("title", query);
    if (result.error) {
      logQueryError("Fetching video by title", { ...result.error, status: result.error.status ?? result.status });
      return { data: [], error: result.error, status: result.status };
    }
    if (!Array.isArray(result.data)) {
      console.error(`[Supabase] Fetching video by title returned unexpected data (status: ${result.status}, expected an array)`);
      return { ...result, data: [] };
    }
    return result;
  } catch (error) {
    logRequestError("Fetching video by title", error);
    return { data: [], error, status: 0 };
  }
}
