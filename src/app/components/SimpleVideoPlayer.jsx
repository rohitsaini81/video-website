"use client";

import { useEffect, useRef, useState } from "react";
import { AiOutlineLoading3Quarters, AiOutlineSound } from "react-icons/ai";
import { CiPause1, CiPlay1 } from "react-icons/ci";
import { FaVolumeMute } from "react-icons/fa";
import { BsFullscreen, BsFullscreenExit } from "react-icons/bs";

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  return `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, "0")}`;
};

export default function VideoPlayer({ publicId, poster }) {
  const videoRef = useRef(null);
  const playerRef = useRef(null);
  const lastVolumeRef = useRef(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const sync = () => {
      setIsPlaying(!video.paused); setIsMuted(video.muted || video.volume === 0);
      setCurrentTime(video.currentTime || 0); setDuration(Number.isFinite(video.duration) ? video.duration : 0);
    };
    const onWaiting = () => setBuffering(true);
    const onPlaying = () => { setBuffering(false); setError(false); };
    const onError = () => { setBuffering(false); setError(true); };
    ["loadedmetadata", "timeupdate", "play", "pause", "volumechange"].forEach((e) => video.addEventListener(e, sync));
    video.addEventListener("waiting", onWaiting); video.addEventListener("playing", onPlaying); video.addEventListener("error", onError);
    return () => {
      ["loadedmetadata", "timeupdate", "play", "pause", "volumechange"].forEach((e) => video.removeEventListener(e, sync));
      video.removeEventListener("waiting", onWaiting); video.removeEventListener("playing", onPlaying); video.removeEventListener("error", onError);
    };
  }, [publicId]);

  const togglePlay = async () => {
    const video = videoRef.current; if (!video) return;
    if (video.paused) { try { await video.play(); } catch { setError(true); } } else video.pause();
  };
  const toggleMute = () => {
    const video = videoRef.current; if (!video) return;
    if (video.muted || video.volume === 0) { const next = lastVolumeRef.current || 0.7; video.muted = false; video.volume = next; setVolume(next); }
    else { lastVolumeRef.current = video.volume; video.muted = true; }
  };
  const toggleFullScreen = async () => {
    if (!playerRef.current) return;
    if (document.fullscreenElement) await document.exitFullscreen(); else await playerRef.current.requestFullscreen?.();
  };
  const seek = (event) => { const next = Number(event.target.value); if (videoRef.current && duration) videoRef.current.currentTime = next; setCurrentTime(next); };
  const changeVolume = (event) => { const next = Number(event.target.value); const video = videoRef.current; if (!video) return; video.volume = next; video.muted = next === 0; if (next > 0) lastVolumeRef.current = next; setVolume(next); };

  useEffect(() => {
    const onKeyDown = (event) => { if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return; if (event.code === "Space") { event.preventDefault(); togglePlay(); } if (event.key.toLowerCase() === "m") toggleMute(); if (event.key.toLowerCase() === "f") toggleFullScreen(); };
    const onFullscreenChange = () => setIsFullScreen(document.fullscreenElement === playerRef.current);
    window.addEventListener("keydown", onKeyDown); document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => { window.removeEventListener("keydown", onKeyDown); document.removeEventListener("fullscreenchange", onFullscreenChange); };
  });

  const posterImage = poster && poster !== "false" && poster !== false ? poster : "/dance.gif";
  return <div ref={playerRef} className="video-player" role="region" aria-label="Video player">
    <video ref={videoRef} className="video-player-media" src={publicId} poster={posterImage} playsInline preload="metadata" onClick={togglePlay} />
    <div className="video-player-controls">
      <div className="video-progress-row"><span>{buffering && <AiOutlineLoading3Quarters className="spin" />} {formatTime(currentTime)}</span><input aria-label="Seek video" type="range" min="0" max={duration || 0} step="0.1" value={Math.min(currentTime, duration || 0)} onChange={seek} disabled={!duration} /><span>{formatTime(duration)}</span></div>
      {error && <p className="video-player-error">This video could not be loaded. Please try again later.</p>}
      <div className="video-controls-row"><div className="video-control-group"><button type="button" onClick={togglePlay} aria-label={isPlaying ? "Pause video" : "Play video"}>{isPlaying ? <CiPause1 /> : <CiPlay1 />}</button><button type="button" onClick={toggleMute} aria-label={isMuted ? "Unmute video" : "Mute video"}>{isMuted ? <FaVolumeMute /> : <AiOutlineSound />}</button><input aria-label="Volume" type="range" min="0" max="1" step="0.01" value={isMuted ? 0 : volume} onChange={changeVolume} /></div><button type="button" onClick={toggleFullScreen} aria-label={isFullScreen ? "Exit fullscreen" : "Enter fullscreen"}>{isFullScreen ? <BsFullscreenExit /> : <BsFullscreen />}</button></div>
    </div>
  </div>;
}
