"use client";

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEYS = {
  favorites: "sv_favorites_v1",
  history: "sv_history_v1",
  prefs: "sv_player_prefs_v1",
};

const SYNC_EVENT = "sv-library-sync";

const DEFAULT_PREFS = {
  volume: 0.9,
  muted: false,
  playbackRate: 1,
  autoplayNext: true,
  loop: false,
  theaterMode: false,
};

function readStorage(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key } }));
  } catch {
    // Ignore quota/storage errors silently
  }
}

export function getVideoKey(video) {
  if (!video) return "";
  if (video.id !== undefined && video.id !== null && video.id !== "") {
    return String(video.id);
  }
  return String(video.title || "");
}

export function getStoredPrefs() {
  return { ...DEFAULT_PREFS, ...readStorage(STORAGE_KEYS.prefs, {}) };
}

export function saveStoredPrefs(partial) {
  const next = { ...getStoredPrefs(), ...partial };
  writeStorage(STORAGE_KEYS.prefs, next);
  return next;
}

export function useVideoLibrary() {
  const [favorites, setFavorites] = useState([]);
  const [history, setHistory] = useState([]);
  const [prefs, setPrefs] = useState(DEFAULT_PREFS);
  const [hydrated, setHydrated] = useState(false);

  const loadAll = useCallback(() => {
    setFavorites(readStorage(STORAGE_KEYS.favorites, []));
    setHistory(readStorage(STORAGE_KEYS.history, []));
    setPrefs({ ...DEFAULT_PREFS, ...readStorage(STORAGE_KEYS.prefs, {}) });
    setHydrated(true);
  }, []);

  useEffect(() => {
    loadAll();

    const handleSync = () => loadAll();
    const handleStorage = (e) => {
      if (Object.values(STORAGE_KEYS).includes(e.key)) {
        loadAll();
      }
    };

    window.addEventListener(SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleStorage);
    };
  }, [loadAll]);

  const isFavorite = useCallback(
    (videoOrId) => {
      const targetKey =
        typeof videoOrId === "object" ? getVideoKey(videoOrId) : String(videoOrId ?? "");
      if (!targetKey) return false;
      return favorites.some((item) => getVideoKey(item) === targetKey);
    },
    [favorites]
  );

  const toggleFavorite = useCallback((video) => {
    const key = getVideoKey(video);
    if (!key) return false;

    const current = readStorage(STORAGE_KEYS.favorites, []);
    const exists = current.some((item) => getVideoKey(item) === key);

    let next;
    if (exists) {
      next = current.filter((item) => getVideoKey(item) !== key);
    } else {
      const entry = {
        id: video.id ?? null,
        title: video.title || "Untitled Video",
        image: video.image || video.img_url || "",
        duration: video.duration || "",
        savedAt: Date.now(),
      };
      next = [entry, ...current].slice(0, 200);
    }

    writeStorage(STORAGE_KEYS.favorites, next);
    setFavorites(next);
    return !exists;
  }, []);

  const clearFavorites = useCallback(() => {
    writeStorage(STORAGE_KEYS.favorites, []);
    setFavorites([]);
  }, []);

  const getProgress = useCallback(
    (videoOrId) => {
      const targetKey =
        typeof videoOrId === "object" ? getVideoKey(videoOrId) : String(videoOrId ?? "");
      if (!targetKey) return null;
      return history.find((item) => getVideoKey(item) === targetKey) || null;
    },
    [history]
  );

  const recordProgress = useCallback((video, currentTime, totalDuration) => {
    const key = getVideoKey(video);
    if (!key || !Number.isFinite(currentTime)) return;

    const current = readStorage(STORAGE_KEYS.history, []);
    const filtered = current.filter((item) => getVideoKey(item) !== key);

    const safeDuration =
      Number.isFinite(totalDuration) && totalDuration > 0 ? totalDuration : 0;

    const entry = {
      id: video.id ?? null,
      title: video.title || "Untitled Video",
      image: video.image || video.img_url || "",
      duration: video.duration || "",
      currentTime: Math.max(0, currentTime),
      totalDuration: safeDuration,
      updatedAt: Date.now(),
    };

    const next = [entry, ...filtered].slice(0, 50);
    writeStorage(STORAGE_KEYS.history, next);
    setHistory(next);
  }, []);

  const removeHistoryItem = useCallback((videoOrId) => {
    const targetKey =
      typeof videoOrId === "object" ? getVideoKey(videoOrId) : String(videoOrId ?? "");
    if (!targetKey) return;

    const current = readStorage(STORAGE_KEYS.history, []);
    const next = current.filter((item) => getVideoKey(item) !== targetKey);
    writeStorage(STORAGE_KEYS.history, next);
    setHistory(next);
  }, []);

  const clearHistory = useCallback(() => {
    writeStorage(STORAGE_KEYS.history, []);
    setHistory([]);
  }, []);

  const updatePrefs = useCallback((partial) => {
    const next = saveStoredPrefs(partial);
    setPrefs(next);
    return next;
  }, []);

  return {
    favorites,
    history,
    prefs,
    hydrated,
    isFavorite,
    toggleFavorite,
    clearFavorites,
    getProgress,
    recordProgress,
    removeHistoryItem,
    clearHistory,
    updatePrefs,
  };
}
