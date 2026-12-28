"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  FiPlay,
  FiPause,
  FiVolume2,
  FiVolume1,
  FiVolumeX,
  FiMaximize,
  FiMinimize,
  FiSettings,
  FiDownload,
  FiRotateCcw,
  FiRotateCw,
  FiRepeat,
  FiAlertCircle,
  FiRefreshCw,
  FiX,
  FiCheck,
  FiChevronRight,
  FiSkipForward,
  FiHelpCircle,
} from "react-icons/fi";
import {
  MdPictureInPictureAlt,
  MdOutlineRectangle,
  MdOutlineCrop169,
} from "react-icons/md";
import {
  FALLBACK_IMAGE,
  formatTime,
  getProgressPercent,
  resolvePosterUrl,
} from "@/lib/media";
import { useVideoLibrary } from "@/lib/useVideoLibrary";

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

const KEYBOARD_SHORTCUTS = [
  { key: "Space / K", desc: "Play or pause" },
  { key: "← / →", desc: "Seek backward / forward 5s" },
  { key: "J / L", desc: "Rewind / forward 10s" },
  { key: "↑ / ↓", desc: "Volume up / down 10%" },
  { key: "M", desc: "Mute / unmute" },
  { key: "F", desc: "Toggle fullscreen" },
  { key: "T", desc: "Toggle theater mode" },
  { key: "P", desc: "Picture-in-Picture" },
  { key: "< / >", desc: "Decrease / increase speed" },
  { key: "0 – 9", desc: "Jump to 0% – 90%" },
  { key: "?", desc: "Toggle shortcuts help" },
];

export default function VideoPlayer({
  src,
  publicId,
  poster,
  title = "",
  videoMeta = null,
  downloadUrl = "",
  nextVideo = null,
  onNext,
  theaterMode = false,
  onToggleTheater,
  autoPlay = false,
}) {
  const mediaSrc = src || publicId || "";
  const posterImage = resolvePosterUrl(poster);

  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const progressBarRef = useRef(null);
  const hlsRef = useRef(null);
  const hideTimerRef = useRef(null);
  const hudTimerRef = useRef(null);
  const clickTimerRef = useRef(null);
  const lastTapRef = useRef({ time: 0, side: null });
  const prevVolumeRef = useRef(0.9);
  const lastSavedRef = useRef(0);
  const settingsRef = useRef(null);

  const { prefs, updatePrefs, getProgress, recordProgress, hydrated } =
    useVideoLibrary();

  const [isPlaying, setIsPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isEnded, setIsEnded] = useState(false);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedEnd, setBufferedEnd] = useState(0);

  const [volume, setVolume] = useState(0.9);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [loop, setLoop] = useState(false);
  const [autoplayNext, setAutoplayNext] = useState(true);

  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isPiP, setIsPiP] = useState(false);
  const [pipSupported, setPipSupported] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isInteractingControls, setIsInteractingControls] = useState(false);
  const [isScrubbing, setIsScrubbing] = useState(false);

  const [hoverPercent, setHoverPercent] = useState(null);
  const [hoverTime, setHoverTime] = useState(0);

  const [showSettings, setShowSettings] = useState(false);
  const [settingsView, setSettingsView] = useState("main"); // "main" | "speed" | "quality"
  const [showShortcuts, setShowShortcuts] = useState(false);

  const [qualityLevels, setQualityLevels] = useState([]);
  const [selectedQuality, setSelectedQuality] = useState(-1); // -1 = Auto

  const [hudFeedback, setHudFeedback] = useState(null);
  const [doubleTapSide, setDoubleTapSide] = useState(null);
  const [resumeCandidate, setResumeCandidate] = useState(null);
  const [nextCountdown, setNextCountdown] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [posterSrc, setPosterSrc] = useState(posterImage);

  useEffect(() => {
    setPosterSrc(posterImage);
  }, [posterImage]);

  // Sync saved preferences on hydration
  useEffect(() => {
    if (!hydrated) return;
    setVolume(prefs.volume ?? 0.9);
    setIsMuted(Boolean(prefs.muted));
    setPlaybackRate(prefs.playbackRate ?? 1);
    setLoop(Boolean(prefs.loop));
    setAutoplayNext(prefs.autoplayNext ?? true);
    if (prefs.volume > 0) prevVolumeRef.current = prefs.volume;

    const video = videoRef.current;
    if (video) {
      video.volume = prefs.volume ?? 0.9;
      video.muted = Boolean(prefs.muted);
      video.playbackRate = prefs.playbackRate ?? 1;
      video.loop = Boolean(prefs.loop);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  // Check PiP support
  useEffect(() => {
    setPipSupported(
      typeof document !== "undefined" && Boolean(document.pictureInPictureEnabled)
    );
  }, []);

  // Check saved watch progress for resume banner
  useEffect(() => {
    if (!hydrated || !videoMeta) return;
    const saved = getProgress(videoMeta);
    if (
      saved &&
      saved.currentTime > 5 &&
      (!saved.totalDuration || saved.currentTime < saved.totalDuration * 0.92)
    ) {
      setResumeCandidate(saved.currentTime);
    } else {
      setResumeCandidate(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, videoMeta?.id, videoMeta?.title]);

  // HUD feedback helper
  const flashHud = useCallback((label, icon = null) => {
    if (hudTimerRef.current) clearTimeout(hudTimerRef.current);
    setHudFeedback({ label, icon, id: Date.now() });
    hudTimerRef.current = setTimeout(() => {
      setHudFeedback(null);
    }, 650);
  }, []);

  // Controls visibility helper
  const scheduleHideControls = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    setShowControls(true);
    if (isPlaying && !isScrubbing && !showSettings && !isInteractingControls) {
      hideTimerRef.current = setTimeout(() => {
        setShowControls(false);
      }, 2600);
    }
  }, [isPlaying, isScrubbing, showSettings, isInteractingControls]);

  useEffect(() => {
    if (!isPlaying || showSettings || isScrubbing || isInteractingControls) {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      setShowControls(true);
    } else {
      scheduleHideControls();
    }
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [isPlaying, showSettings, isScrubbing, isInteractingControls, scheduleHideControls]);

  // Close settings popover when clicking outside
  useEffect(() => {
    if (!showSettings) return;
    const handleOutside = (e) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setShowSettings(false);
        setSettingsView("main");
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [showSettings]);

  // Attach HLS.js if source is .m3u8, otherwise standard video source
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !mediaSrc) return;

    setHasError(false);
    setErrorMessage("");
    setIsEnded(false);
    setBuffering(true);
    setCurrentTime(0);
    setDuration(0);
    setBufferedEnd(0);
    setQualityLevels([]);
    setSelectedQuality(-1);
    setNextCountdown(null);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const isHls = /\.m3u8(\?.*)?$/i.test(mediaSrc);
    let cancelled = false;

    const attachSource = async () => {
      if (isHls) {
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = mediaSrc;
          if (autoPlay) video.play().catch(() => {});
          return;
        }
        try {
          const { default: Hls } = await import("hls.js");
          if (cancelled) return;
          if (Hls.isSupported()) {
            const hls = new Hls({
              enableWorker: true,
              lowLatencyMode: false,
            });
            hlsRef.current = hls;
            hls.loadSource(mediaSrc);
            hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
              const levels = (data.levels || []).map((lvl, idx) => ({
                index: idx,
                label: lvl.height ? `${lvl.height}p` : `Level ${idx + 1}`,
                bitrate: lvl.bitrate,
              }));
              setQualityLevels(levels);
              if (autoPlay) video.play().catch(() => {});
            });
            hls.on(Hls.Events.ERROR, (_, data) => {
              if (data.fatal) {
                setBuffering(false);
                setHasError(true);
                setErrorMessage("Stream failed to load. Please try again.");
              }
            });
            return;
          }
        } catch {
          // Fall through to native video src
        }
      }

      video.src = mediaSrc;
      video.load();
      if (autoPlay) video.play().catch(() => {});
    };

    attachSource();

    return () => {
      cancelled = true;
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [mediaSrc, retryCount, autoPlay]);

  // Core playback actions
  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || !mediaSrc) return;

    setNextCountdown(null);

    if (video.paused || video.ended) {
      video
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsEnded(false);
          setHasError(false);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, [mediaSrc]);

  const seekBy = useCallback(
    (delta) => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration)) return;

      const target = Math.min(
        video.duration,
        Math.max(0, video.currentTime + delta)
      );
      video.currentTime = target;
      setCurrentTime(target);
      setIsEnded(false);
      setNextCountdown(null);
      flashHud(
        `${delta > 0 ? "+" : ""}${delta}s`,
        delta > 0 ? "forward" : "back"
      );
      scheduleHideControls();
    },
    [flashHud, scheduleHideControls]
  );

  const seekToPercent = useCallback(
    (percent) => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
        return;
      }
      const clamped = Math.min(1, Math.max(0, percent));
      const target = video.duration * clamped;
      video.currentTime = target;
      setCurrentTime(target);
      setIsEnded(false);
      setNextCountdown(null);
    },
    []
  );

  const applyVolume = useCallback(
    (nextVol, showFeedback = false) => {
      const video = videoRef.current;
      const clamped = Math.min(1, Math.max(0, nextVol));
      setVolume(clamped);
      const muted = clamped === 0;
      setIsMuted(muted);
      if (clamped > 0) prevVolumeRef.current = clamped;

      if (video) {
        video.volume = clamped;
        video.muted = muted;
      }

      updatePrefs({ volume: clamped, muted });
      if (showFeedback) {
        flashHud(muted ? "Muted" : `${Math.round(clamped * 100)}%`, muted ? "mute" : "volume");
      }
    },
    [updatePrefs, flashHud]
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (isMuted || volume === 0) {
      const restored = prevVolumeRef.current > 0 ? prevVolumeRef.current : 0.8;
      setIsMuted(false);
      setVolume(restored);
      if (video) {
        video.muted = false;
        video.volume = restored;
      }
      updatePrefs({ muted: false, volume: restored });
      flashHud(`${Math.round(restored * 100)}%`, "volume");
    } else {
      prevVolumeRef.current = volume;
      setIsMuted(true);
      if (video) {
        video.muted = true;
      }
      updatePrefs({ muted: true });
      flashHud("Muted", "mute");
    }
  }, [isMuted, volume, updatePrefs, flashHud]);

  const changeSpeed = useCallback(
    (rate) => {
      const clamped = Math.min(2, Math.max(0.25, rate));
      setPlaybackRate(clamped);
      if (videoRef.current) {
        videoRef.current.playbackRate = clamped;
      }
      updatePrefs({ playbackRate: clamped });
      flashHud(`${clamped}x`, "speed");
    },
    [updatePrefs, flashHud]
  );

  const toggleLoop = useCallback(() => {
    const next = !loop;
    setLoop(next);
    if (videoRef.current) {
      videoRef.current.loop = next;
    }
    updatePrefs({ loop: next });
    flashHud(next ? "Loop On" : "Loop Off", "loop");
  }, [loop, updatePrefs, flashHud]);

  const toggleAutoplayNext = useCallback(() => {
    const next = !autoplayNext;
    setAutoplayNext(next);
    updatePrefs({ autoplayNext: next });
  }, [autoplayNext, updatePrefs]);

  const changeQuality = useCallback((levelIndex) => {
    setSelectedQuality(levelIndex);
    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelIndex;
    }
    setShowSettings(false);
    setSettingsView("main");
  }, []);

  const toggleFullScreen = useCallback(async () => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container) return;

    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } else if (container.requestFullscreen) {
        await container.requestFullscreen();
      } else if (container.webkitRequestFullscreen) {
        container.webkitRequestFullscreen();
      } else if (video?.webkitEnterFullscreen) {
        // iOS Safari fallback
        video.webkitEnterFullscreen();
      }
    } catch {
      // Ignore fullscreen rejection
    }
  }, []);

  const togglePiP = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !document.pictureInPictureEnabled) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    } catch {
      // Ignore PiP rejection
    }
  }, []);

  // Video DOM event bindings
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateBuffered = () => {
      try {
        if (video.buffered && video.buffered.length > 0) {
          let end = 0;
          for (let i = 0; i < video.buffered.length; i++) {
            if (video.buffered.start(i) <= video.currentTime + 0.5) {
              end = Math.max(end, video.buffered.end(i));
            }
          }
          setBufferedEnd(end);
        }
      } catch {
        // Ignore range errors
      }
    };

    const onLoadedMetadata = () => {
      setDuration(Number.isFinite(video.duration) ? video.duration : 0);
      setBuffering(false);
      video.playbackRate = playbackRate;
      video.volume = volume;
      video.muted = isMuted;
      video.loop = loop;
      updateBuffered();
    };

    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      updateBuffered();

      // Persist watch progress every ~3 seconds
      if (
        videoMeta &&
        video.duration > 0 &&
        Math.abs(video.currentTime - lastSavedRef.current) >= 3
      ) {
        lastSavedRef.current = video.currentTime;
        recordProgress(videoMeta, video.currentTime, video.duration);
      }
    };

    const onPlay = () => {
      setIsPlaying(true);
      setIsEnded(false);
      setHasError(false);
      setNextCountdown(null);
    };

    const onPause = () => {
      setIsPlaying(false);
      if (videoMeta && video.duration > 0 && video.currentTime > 2) {
        recordProgress(videoMeta, video.currentTime, video.duration);
      }
    };

    const onWaiting = () => setBuffering(true);
    const onCanPlay = () => setBuffering(false);
    const onPlaying = () => {
      setBuffering(false);
      setIsPlaying(true);
    };
    const onProgress = () => updateBuffered();

    const onEnded = () => {
      setIsPlaying(false);
      setIsEnded(true);
      setBuffering(false);
      setShowControls(true);
      if (videoMeta && video.duration > 0) {
        recordProgress(videoMeta, video.duration, video.duration);
      }
      if (!loop && autoplayNext && nextVideo && onNext) {
        setNextCountdown(5);
      }
    };

    const onError = () => {
      setBuffering(false);
      setIsPlaying(false);
      setHasError(true);
      setErrorMessage(
        "Unable to play this video source. It may be unavailable or blocked."
      );
    };

    const onEnterPiP = () => setIsPiP(true);
    const onLeavePiP = () => setIsPiP(false);

    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("canplay", onCanPlay);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("progress", onProgress);
    video.addEventListener("ended", onEnded);
    video.addEventListener("error", onError);
    video.addEventListener("enterpictureinpicture", onEnterPiP);
    video.addEventListener("leavepictureinpicture", onLeavePiP);

    return () => {
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("canplay", onCanPlay);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("progress", onProgress);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("error", onError);
      video.removeEventListener("enterpictureinpicture", onEnterPiP);
      video.removeEventListener("leavepictureinpicture", onLeavePiP);
    };
  }, [playbackRate, volume, isMuted, loop, videoMeta, recordProgress, autoplayNext, nextVideo, onNext]);

  // Autoplay next countdown timer
  useEffect(() => {
    if (nextCountdown === null) return;
    if (nextCountdown <= 0) {
      setNextCountdown(null);
      if (onNext) onNext();
      return;
    }
    const timer = setTimeout(() => {
      setNextCountdown((prev) => (prev === null ? null : prev - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [nextCountdown, onNext]);

  // Sync fullscreen state with browser
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullScreen(
        Boolean(document.fullscreenElement || document.webkitFullscreenElement)
      );
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    document.addEventListener("webkitfullscreenchange", handleFsChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFsChange);
      document.removeEventListener("webkitfullscreenchange", handleFsChange);
    };
  }, []);

  // Keyboard shortcuts (ignored when typing inside form controls)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const target = e.target;
      const tagName = target?.tagName?.toLowerCase();
      if (
        tagName === "input" ||
        tagName === "textarea" ||
        tagName === "select" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();

      if (key === "escape") {
        setShowSettings(false);
        setShowShortcuts(false);
        return;
      }

      if (e.key === "?") {
        e.preventDefault();
        setShowShortcuts((prev) => !prev);
        return;
      }

      switch (key) {
        case " ":
        case "k":
          e.preventDefault();
          togglePlay();
          break;
        case "arrowleft":
          e.preventDefault();
          seekBy(-5);
          break;
        case "arrowright":
          e.preventDefault();
          seekBy(5);
          break;
        case "j":
          e.preventDefault();
          seekBy(-10);
          break;
        case "l":
          e.preventDefault();
          seekBy(10);
          break;
        case "arrowup":
          e.preventDefault();
          applyVolume((isMuted ? 0 : volume) + 0.1, true);
          break;
        case "arrowdown":
          e.preventDefault();
          applyVolume((isMuted ? 0 : volume) - 0.1, true);
          break;
        case "m":
          e.preventDefault();
          toggleMute();
          break;
        case "f":
          e.preventDefault();
          toggleFullScreen();
          break;
        case "p":
          e.preventDefault();
          if (pipSupported) togglePiP();
          break;
        case "t":
          if (onToggleTheater) {
            e.preventDefault();
            onToggleTheater();
          }
          break;
        case "<":
          e.preventDefault();
          changeSpeed(playbackRate - 0.25);
          break;
        case ">":
          e.preventDefault();
          changeSpeed(playbackRate + 0.25);
          break;
        default:
          if (/^[0-9]$/.test(key)) {
            e.preventDefault();
            const digit = Number.parseInt(key, 10);
            seekToPercent(digit / 10);
            flashHud(`${digit * 10}%`);
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    togglePlay,
    seekBy,
    applyVolume,
    isMuted,
    volume,
    toggleMute,
    toggleFullScreen,
    pipSupported,
    togglePiP,
    onToggleTheater,
    changeSpeed,
    playbackRate,
    seekToPercent,
    flashHud,
  ]);

  // Progress bar scrubbing with Pointer Events (works smoothly on mouse & touch)
  const getPercentFromClientX = useCallback((clientX) => {
    const bar = progressBarRef.current;
    if (!bar) return 0;
    const rect = bar.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  }, []);

  const handleProgressPointerDown = (e) => {
    e.stopPropagation();
    const bar = progressBarRef.current;
    if (!bar) return;
    bar.setPointerCapture?.(e.pointerId);
    setIsScrubbing(true);
    const pct = getPercentFromClientX(e.clientX);
    seekToPercent(pct);
    setHoverPercent(pct * 100);
    setHoverTime(pct * duration);
  };

  const handleProgressPointerMove = (e) => {
    const pct = getPercentFromClientX(e.clientX);
    setHoverPercent(pct * 100);
    setHoverTime(pct * duration);
    if (isScrubbing) {
      seekToPercent(pct);
    }
  };

  const handleProgressPointerUp = (e) => {
    if (!isScrubbing) return;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    setIsScrubbing(false);
  };

  // Surface tap / click / double-click / mobile double-tap seek
  const handleSurfaceClick = (e) => {
    if (showSettings) {
      setShowSettings(false);
      setSettingsView("main");
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const now = Date.now();
    const side = relX < 0.35 ? "left" : relX > 0.65 ? "right" : "center";

    // Touch double-tap skip left/right
    if (
      e.nativeEvent?.pointerType === "touch" ||
      (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches)
    ) {
      if (
        side !== "center" &&
        lastTapRef.current.side === side &&
        now - lastTapRef.current.time < 320
      ) {
        if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
        lastTapRef.current = { time: 0, side: null };
        seekBy(side === "left" ? -10 : 10);
        setDoubleTapSide(side);
        setTimeout(() => setDoubleTapSide(null), 500);
        return;
      }
      lastTapRef.current = { time: now, side };
      // Single tap on touch toggles controls visibility when playing
      if (isPlaying && !showControls) {
        scheduleHideControls();
        return;
      }
    }

    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
      return;
    }

    clickTimerRef.current = setTimeout(() => {
      clickTimerRef.current = null;
      togglePlay();
    }, 200);
  };

  const handleSurfaceDoubleClick = () => {
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
    }
    toggleFullScreen();
  };

  const handleResume = () => {
    const video = videoRef.current;
    if (video && resumeCandidate) {
      video.currentTime = resumeCandidate;
      setCurrentTime(resumeCandidate);
      setResumeCandidate(null);
      video.play().catch(() => {});
    }
  };

  const handleRetry = () => {
    setHasError(false);
    setErrorMessage("");
    setRetryCount((c) => c + 1);
  };

  const playedPercent = getProgressPercent(currentTime, duration);
  const bufferedPercent = getProgressPercent(bufferedEnd, duration);
  const displayVolume = isMuted ? 0 : volume;
  const activeQualityLabel =
    selectedQuality === -1
      ? "Auto"
      : qualityLevels.find((q) => q.index === selectedQuality)?.label || "Auto";

  return (
    <div
      ref={containerRef}
      onMouseMove={scheduleHideControls}
      onMouseLeave={() => {
        if (isPlaying && !showSettings && !isScrubbing) {
          setShowControls(false);
        }
      }}
      className={`group relative w-full select-none overflow-hidden bg-black ${
        isFullScreen ? "h-screen w-screen rounded-none" : "aspect-video rounded-2xl border border-white/10 shadow-2xl shadow-black/60"
      }`}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        poster={posterSrc}
        playsInline
        preload="metadata"
        onError={() => {
          if (posterSrc !== FALLBACK_IMAGE) setPosterSrc(FALLBACK_IMAGE);
        }}
        className="h-full w-full object-contain bg-black"
        aria-label={title || "Video player"}
      />

      {/* Interactive Video Surface (Play/Pause, Double-Click Fullscreen, Touch Double-Tap Seek) */}
      <div
        onClick={handleSurfaceClick}
        onDoubleClick={handleSurfaceDoubleClick}
        className={`absolute inset-0 z-10 flex items-center justify-center ${
          showControls || !isPlaying ? "cursor-pointer" : "cursor-none"
        }`}
      >
        {/* Double-Tap Left/Right Seek Feedback */}
        {doubleTapSide === "left" && (
          <div className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 rounded-full bg-black/60 px-5 py-4 text-white backdrop-blur-sm animate-fade-pop">
            <FiRotateCcw size={26} />
            <span className="text-xs font-semibold">-10s</span>
          </div>
        )}
        {doubleTapSide === "right" && (
          <div className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 rounded-full bg-black/60 px-5 py-4 text-white backdrop-blur-sm animate-fade-pop">
            <FiRotateCw size={26} />
            <span className="text-xs font-semibold">+10s</span>
          </div>
        )}

        {/* Buffering Spinner */}
        {buffering && !hasError && mediaSrc && (
          <div className="pointer-events-none flex h-16 w-16 items-center justify-center rounded-full bg-black/50 backdrop-blur-sm">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/20 border-t-pink-500" />
          </div>
        )}

        {/* Big Center Play Button when paused */}
        {!isPlaying && !buffering && !hasError && !isEnded && nextCountdown === null && (
          <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-pink-600/90 text-white shadow-xl shadow-pink-600/30 backdrop-blur-sm transition-transform duration-200 group-hover:scale-110">
            <FiPlay size={30} className="ml-1" />
          </div>
        )}

        {/* Ended Replay Overlay */}
        {isEnded && !hasError && nextCountdown === null && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              seekToPercent(0);
              togglePlay();
            }}
            className="flex flex-col items-center gap-2 rounded-2xl bg-black/70 px-6 py-4 text-white backdrop-blur-md border border-white/15 hover:bg-pink-600/80 transition"
          >
            <FiRotateCcw size={28} />
            <span className="text-sm font-semibold">Replay</span>
          </button>
        )}

        {/* Transient HUD Flash (Keyboard Seek / Volume / Speed) */}
        {hudFeedback && (
          <div
            key={hudFeedback.id}
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 rounded-full bg-black/75 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md border border-white/10 animate-fade-pop"
          >
            {hudFeedback.icon === "forward" && <FiRotateCw size={16} />}
            {hudFeedback.icon === "back" && <FiRotateCcw size={16} />}
            {hudFeedback.icon === "mute" && <FiVolumeX size={16} />}
            {hudFeedback.icon === "volume" && <FiVolume2 size={16} />}
            {hudFeedback.icon === "loop" && <FiRepeat size={16} />}
            <span>{hudFeedback.label}</span>
          </div>
        )}
      </div>

      {/* Autoplay Next Countdown Overlay */}
      {nextCountdown !== null && nextVideo && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#14141d] p-5 text-center shadow-2xl animate-panel-in">
            <p className="text-xs font-medium uppercase tracking-wider text-pink-400">
              Up Next in {nextCountdown}s
            </p>
            <p className="mt-2 line-clamp-2 text-base font-semibold text-white">
              {nextVideo.title}
            </p>
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setNextCountdown(null)}
                className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-white/10 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setNextCountdown(null);
                  onNext?.();
                }}
                className="flex items-center gap-1.5 rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-500 transition"
              >
                <FiPlay size={15} />
                Play Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error State Overlay */}
      {(hasError || !mediaSrc) && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0d0d14]/95 p-6 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/15 text-rose-400 mb-3">
            <FiAlertCircle size={30} />
          </div>
          <p className="text-base font-semibold text-white">
            {!mediaSrc ? "No video source provided" : "Playback Error"}
          </p>
          <p className="mt-1 max-w-md text-sm text-gray-400">
            {!mediaSrc
              ? "This video does not currently have a valid media URL."
              : errorMessage || "Something went wrong while loading this video."}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            {mediaSrc && (
              <button
                type="button"
                onClick={handleRetry}
                className="flex items-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-500 transition"
              >
                <FiRefreshCw size={15} />
                Retry
              </button>
            )}
            {downloadUrl && (
              <a
                href={downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 transition"
              >
                <FiDownload size={15} />
                Open Direct Link
              </a>
            )}
          </div>
        </div>
      )}

      {/* Top Gradient & Title / Resume Banner */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 bg-gradient-to-b from-black/80 via-black/35 to-transparent px-4 pt-3 pb-8 transition-opacity duration-300 ${
          showControls || !isPlaying ? "opacity-100" : "opacity-0"
        }`}
      >
        {title ? (
          <p className="truncate text-sm sm:text-base font-medium text-white/95 drop-shadow">
            {title}
          </p>
        ) : (
          <span />
        )}

        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          {resumeCandidate !== null && currentTime < 3 && (
            <div className="flex items-center gap-1.5 rounded-full bg-black/75 border border-pink-500/40 pl-3 pr-1.5 py-1 text-xs text-white backdrop-blur-md">
              <button
                type="button"
                onClick={handleResume}
                className="font-medium text-pink-300 hover:text-pink-200 transition"
              >
                Resume {formatTime(resumeCandidate)}
              </button>
              <button
                type="button"
                onClick={() => setResumeCandidate(null)}
                aria-label="Dismiss resume prompt"
                className="rounded-full p-0.5 text-gray-400 hover:bg-white/10 hover:text-white transition"
              >
                <FiX size={13} />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowShortcuts(true)}
            title="Keyboard shortcuts (?)"
            aria-label="Keyboard shortcuts"
            className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white/80 hover:bg-black/70 hover:text-white backdrop-blur-sm transition"
          >
            <FiHelpCircle size={16} />
          </button>
        </div>
      </div>

      {/* Bottom Controls Overlay */}
      <div
        onMouseEnter={() => setIsInteractingControls(true)}
        onMouseLeave={() => setIsInteractingControls(false)}
        className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-3 sm:px-4 pt-10 pb-2.5 sm:pb-3 transition-opacity duration-300 ${
          showControls || !isPlaying || showSettings ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Interactive Seek / Progress Bar */}
        <div
          ref={progressBarRef}
          role="slider"
          aria-label="Video progress"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration || 0)}
          aria-valuenow={Math.round(currentTime || 0)}
          aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          tabIndex={0}
          onPointerDown={handleProgressPointerDown}
          onPointerMove={handleProgressPointerMove}
          onPointerUp={handleProgressPointerUp}
          onPointerLeave={() => {
            if (!isScrubbing) setHoverPercent(null);
          }}
          className="group/bar relative flex h-5 w-full cursor-pointer items-center touch-none"
        >
          {/* Hover Timestamp Tooltip */}
          {hoverPercent !== null && duration > 0 && (
            <div
              style={{
                left: `${Math.min(96, Math.max(4, hoverPercent))}%`,
              }}
              className="pointer-events-none absolute -top-7 -translate-x-1/2 rounded-md bg-black/90 px-2 py-0.5 text-[11px] font-medium tabular-nums text-white border border-white/10 shadow"
            >
              {formatTime(hoverTime)}
            </div>
          )}

          {/* Track Background */}
          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/20 transition-all duration-150 group-hover/bar:h-2">
            {/* Buffered Range */}
            <div
              style={{ width: `${bufferedPercent}%` }}
              className="absolute inset-y-0 left-0 rounded-full bg-white/35"
            />
            {/* Hover Preview Fill */}
            {hoverPercent !== null && (
              <div
                style={{ width: `${hoverPercent}%` }}
                className="absolute inset-y-0 left-0 rounded-full bg-white/25"
              />
            )}
            {/* Played Fill */}
            <div
              style={{ width: `${playedPercent}%` }}
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-pink-500 to-rose-400"
            />
          </div>

          {/* Scrubber Thumb */}
          <div
            style={{ left: `${playedPercent}%` }}
            className={`pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-pink-500 ring-2 ring-white shadow transition-transform duration-150 ${
              isScrubbing
                ? "scale-125"
                : "scale-0 group-hover/bar:scale-100"
            }`}
          />
        </div>

        {/* Control Buttons Row */}
        <div className="mt-1 flex items-center justify-between gap-2 text-white">
          {/* Left Controls */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              title={isPlaying ? "Pause (K)" : "Play (K)"}
              className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15 active:scale-95 transition"
            >
              {isPlaying ? <FiPause size={20} /> : <FiPlay size={20} className="ml-0.5" />}
            </button>

            <button
              type="button"
              onClick={() => seekBy(-10)}
              aria-label="Rewind 10 seconds"
              title="Rewind 10s (J)"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15 active:scale-95 transition"
            >
              <FiRotateCcw size={17} />
            </button>

            <button
              type="button"
              onClick={() => seekBy(10)}
              aria-label="Forward 10 seconds"
              title="Forward 10s (L)"
              className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15 active:scale-95 transition"
            >
              <FiRotateCw size={17} />
            </button>

            {nextVideo && onNext && (
              <button
                type="button"
                onClick={onNext}
                aria-label="Play next video"
                title={`Next: ${nextVideo.title}`}
                className="hidden md:flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15 active:scale-95 transition"
              >
                <FiSkipForward size={18} />
              </button>
            )}

            {/* Volume Controls */}
            <div className="group/vol flex items-center gap-1">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute" : "Mute"}
                title={isMuted ? "Unmute (M)" : "Mute (M)"}
                className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15 active:scale-95 transition"
              >
                {isMuted || displayVolume === 0 ? (
                  <FiVolumeX size={19} className="text-rose-400" />
                ) : displayVolume < 0.5 ? (
                  <FiVolume1 size={19} />
                ) : (
                  <FiVolume2 size={19} />
                )}
              </button>

              <div className="hidden sm:flex w-0 overflow-hidden transition-all duration-200 group-hover/vol:w-20 focus-within:w-20 items-center">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={displayVolume}
                  onChange={(e) => applyVolume(parseFloat(e.target.value))}
                  aria-label="Volume"
                  className="player-volume-slider w-20"
                  style={{
                    background: `linear-gradient(to right, #ec4899 ${
                      displayVolume * 100
                    }%, rgba(255,255,255,0.28) ${displayVolume * 100}%)`,
                    borderRadius: "9999px",
                    height: "4px",
                  }}
                />
              </div>
            </div>

            {/* Timestamp */}
            <div className="ml-1 flex items-center gap-1 text-xs sm:text-sm font-medium tabular-nums text-white/90">
              <span>{formatTime(currentTime)}</span>
              <span className="text-white/40">/</span>
              <span className="text-white/65">{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-0.5 sm:gap-1.5">
            {/* Speed badge shortcut */}
            {playbackRate !== 1 && (
              <button
                type="button"
                onClick={() => {
                  setShowSettings(true);
                  setSettingsView("speed");
                }}
                className="hidden sm:inline-flex items-center rounded-md bg-pink-500/25 border border-pink-500/40 px-2 py-0.5 text-xs font-semibold text-pink-200 hover:bg-pink-500/35 transition"
              >
                {playbackRate}x
              </button>
            )}

            {/* Download shortcut */}
            {downloadUrl && (
              <a
                href={downloadUrl}
                download
                title="Download video"
                aria-label="Download video"
                className="hidden md:flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15 active:scale-95 transition"
              >
                <FiDownload size={17} />
              </a>
            )}

            {/* Settings Popover */}
            <div ref={settingsRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowSettings((prev) => !prev);
                  setSettingsView("main");
                }}
                aria-label="Player settings"
                title="Settings"
                className={`flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15 active:scale-95 transition ${
                  showSettings ? "bg-white/15" : ""
                }`}
              >
                <FiSettings
                  size={18}
                  className={`transition-transform duration-200 ${
                    showSettings ? "rotate-45 text-pink-400" : ""
                  }`}
                />
              </button>

              {showSettings && (
                <div className="absolute bottom-12 right-0 z-40 w-56 overflow-hidden rounded-xl border border-white/15 bg-[#12121a]/95 text-sm shadow-2xl backdrop-blur-xl animate-panel-in">
                  {settingsView === "main" && (
                    <div className="py-1.5">
                      <button
                        type="button"
                        onClick={() => setSettingsView("speed")}
                        className="flex w-full items-center justify-between px-3.5 py-2.5 hover:bg-white/10 transition"
                      >
                        <span className="text-gray-200">Playback speed</span>
                        <span className="flex items-center gap-1 text-pink-300 font-medium">
                          {playbackRate === 1 ? "Normal" : `${playbackRate}x`}
                          <FiChevronRight size={15} />
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSettingsView("quality")}
                        className="flex w-full items-center justify-between px-3.5 py-2.5 hover:bg-white/10 transition"
                      >
                        <span className="text-gray-200">Quality</span>
                        <span className="flex items-center gap-1 text-pink-300 font-medium">
                          {qualityLevels.length > 0 ? activeQualityLabel : "Source"}
                          <FiChevronRight size={15} />
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={toggleLoop}
                        className="flex w-full items-center justify-between px-3.5 py-2.5 hover:bg-white/10 transition"
                      >
                        <span className="text-gray-200">Loop video</span>
                        <span
                          className={`relative h-5 w-9 rounded-full transition ${
                            loop ? "bg-pink-600" : "bg-white/20"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                              loop ? "translate-x-4" : "translate-x-0"
                            }`}
                          />
                        </span>
                      </button>

                      {nextVideo && (
                        <button
                          type="button"
                          onClick={toggleAutoplayNext}
                          className="flex w-full items-center justify-between px-3.5 py-2.5 hover:bg-white/10 transition"
                        >
                          <span className="text-gray-200">Autoplay next</span>
                          <span
                            className={`relative h-5 w-9 rounded-full transition ${
                              autoplayNext ? "bg-pink-600" : "bg-white/20"
                            }`}
                          >
                            <span
                              className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                                autoplayNext ? "translate-x-4" : "translate-x-0"
                              }`}
                            />
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                  {settingsView === "speed" && (
                    <div className="py-1.5">
                      <button
                        type="button"
                        onClick={() => setSettingsView("main")}
                        className="flex w-full items-center gap-2 border-b border-white/10 px-3.5 py-2 text-xs font-semibold uppercase tracking-wide text-gray-400 hover:text-white"
                      >
                        ← Playback speed
                      </button>
                      {SPEED_OPTIONS.map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => {
                            changeSpeed(rate);
                            setShowSettings(false);
                            setSettingsView("main");
                          }}
                          className="flex w-full items-center justify-between px-3.5 py-2 hover:bg-white/10 transition"
                        >
                          <span
                            className={
                              playbackRate === rate
                                ? "font-semibold text-pink-400"
                                : "text-gray-200"
                            }
                          >
                            {rate === 1 ? "Normal (1x)" : `${rate}x`}
                          </span>
                          {playbackRate === rate && (
                            <FiCheck size={15} className="text-pink-400" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                  {settingsView === "quality" && (
                    <div className="py-1.5">
                      <button
                        type="button"
                        onClick={() => setSettingsView("main")}
                        className="flex w-full items-center gap-2 border-b border-white/10 px-3.5 py-2 text-xs font-semibold uppercase tracking-wide text-gray-400 hover:text-white"
                      >
                        ← Quality
                      </button>
                      {qualityLevels.length > 0 ? (
                        <>
                          <button
                            type="button"
                            onClick={() => changeQuality(-1)}
                            className="flex w-full items-center justify-between px-3.5 py-2 hover:bg-white/10 transition"
                          >
                            <span
                              className={
                                selectedQuality === -1
                                  ? "font-semibold text-pink-400"
                                  : "text-gray-200"
                              }
                            >
                              Auto
                            </span>
                            {selectedQuality === -1 && (
                              <FiCheck size={15} className="text-pink-400" />
                            )}
                          </button>
                          {qualityLevels.map((lvl) => (
                            <button
                              key={lvl.index}
                              type="button"
                              onClick={() => changeQuality(lvl.index)}
                              className="flex w-full items-center justify-between px-3.5 py-2 hover:bg-white/10 transition"
                            >
                              <span
                                className={
                                  selectedQuality === lvl.index
                                    ? "font-semibold text-pink-400"
                                    : "text-gray-200"
                                }
                              >
                                {lvl.label}
                              </span>
                              {selectedQuality === lvl.index && (
                                <FiCheck size={15} className="text-pink-400" />
                              )}
                            </button>
                          ))}
                        </>
                      ) : (
                        <div className="px-3.5 py-3 text-xs text-gray-400">
                          Adaptive quality is only available for HLS streams. Playing original source quality.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Picture-in-Picture */}
            {pipSupported && (
              <button
                type="button"
                onClick={togglePiP}
                aria-label="Picture in picture"
                title="Picture-in-Picture (P)"
                className={`hidden sm:flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15 active:scale-95 transition ${
                  isPiP ? "text-pink-400" : ""
                }`}
              >
                <MdPictureInPictureAlt size={20} />
              </button>
            )}

            {/* Theater Mode */}
            {onToggleTheater && !isFullScreen && (
              <button
                type="button"
                onClick={onToggleTheater}
                aria-label={theaterMode ? "Exit theater mode" : "Theater mode"}
                title={theaterMode ? "Default view (T)" : "Theater mode (T)"}
                className={`hidden lg:flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15 active:scale-95 transition ${
                  theaterMode ? "text-pink-400" : ""
                }`}
              >
                {theaterMode ? (
                  <MdOutlineCrop169 size={22} />
                ) : (
                  <MdOutlineRectangle size={22} />
                )}
              </button>
            )}

            {/* Fullscreen */}
            <button
              type="button"
              onClick={toggleFullScreen}
              aria-label={isFullScreen ? "Exit fullscreen" : "Fullscreen"}
              title={isFullScreen ? "Exit fullscreen (F)" : "Fullscreen (F)"}
              className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-white/15 active:scale-95 transition"
            >
              {isFullScreen ? <FiMinimize size={19} /> : <FiMaximize size={19} />}
            </button>
          </div>
        </div>
      </div>

      {/* Keyboard Shortcuts Modal */}
      {showShortcuts && (
        <div
          onClick={() => setShowShortcuts(false)}
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#12121a] p-5 shadow-2xl animate-panel-in"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-semibold text-white">
                Keyboard Shortcuts
              </h3>
              <button
                type="button"
                onClick={() => setShowShortcuts(false)}
                aria-label="Close shortcuts"
                className="rounded-lg p-1.5 text-gray-400 hover:bg-white/10 hover:text-white transition"
              >
                <FiX size={18} />
              </button>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 max-h-64 overflow-y-auto pr-1">
              {KEYBOARD_SHORTCUTS.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between rounded-lg bg-white/[0.03] px-3 py-1.5 text-sm"
                >
                  <span className="text-gray-300">{item.desc}</span>
                  <kbd className="rounded border border-white/15 bg-white/10 px-2 py-0.5 text-xs font-semibold text-pink-300">
                    {item.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
