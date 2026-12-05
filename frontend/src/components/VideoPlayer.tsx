import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  X,
} from "lucide-react";

export interface VideoPlayerProps {
  src: string;
  poster?: string;
  caption?: string;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  isPopup?: boolean;
  onClose?: () => void;
  className?: string;
  preload?: string;
  playsInline?: boolean;
}

function formatTime(seconds: number): string {
  if (isNaN(seconds) || !isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export function VideoPlayer({
  src,
  poster,
  caption,
  autoPlay = false,
  muted = false,
  loop = false,
  isPopup = false,
  onClose,
  className = "",
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressInputRef = useRef<HTMLInputElement>(null);
  const volumeInputRef = useRef<HTMLInputElement>(null);
  const hideTimeoutRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(autoPlay);
  const [isEnded, setIsEnded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(muted ? 0 : 1);
  const [isMuted, setIsMuted] = useState(muted);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  // Timer to hide controls after 3 seconds of inactivity while playing
  const resetHideTimer = useCallback(() => {
    setControlsVisible(true);
    if (hideTimeoutRef.current) {
      window.clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
    if (videoRef.current && !videoRef.current.paused && !videoRef.current.ended) {
      hideTimeoutRef.current = window.setTimeout(() => {
        setControlsVisible(false);
      }, 3000);
    }
  }, []);

  const togglePlay = useCallback(() => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      if (videoRef.current.ended) {
        videoRef.current.currentTime = 0;
        setIsEnded(false);
      }
      setHasStarted(true);
      videoRef.current.play().catch((err) => {
        console.warn("Video play error:", err);
      });
    } else {
      videoRef.current.pause();
    }
    resetHideTimer();
  }, [resetHideTimer]);

  const skip = useCallback(
    (delta: number) => {
      if (!videoRef.current) return;
      const cur = videoRef.current.currentTime;
      const dur = videoRef.current.duration || 0;
      const target = Math.max(0, Math.min(dur, cur + delta));
      videoRef.current.currentTime = target;
      setCurrentTime(target);
      if (isEnded && delta < 0) {
        setIsEnded(false);
      }
      resetHideTimer();
    },
    [isEnded, resetHideTimer]
  );

  const adjustVolume = useCallback(
    (delta: number) => {
      if (!videoRef.current) return;
      const currentVol = isMuted ? 0 : volume;
      const targetVol = Math.max(0, Math.min(1, Math.round((currentVol + delta) * 100) / 100));
      setVolume(targetVol);
      videoRef.current.volume = targetVol;
      if (targetVol > 0 && isMuted) {
        setIsMuted(false);
        videoRef.current.muted = false;
      } else if (targetVol === 0 && !isMuted) {
        setIsMuted(true);
        videoRef.current.muted = true;
      }
      resetHideTimer();
    },
    [isMuted, volume, resetHideTimer]
  );

  const toggleMute = useCallback(() => {
    if (!videoRef.current) return;
    if (isMuted || volume === 0) {
      const restoreVol = volume > 0 ? volume : 1;
      setVolume(restoreVol);
      videoRef.current.volume = restoreVol;
      setIsMuted(false);
      videoRef.current.muted = false;
    } else {
      setIsMuted(true);
      videoRef.current.muted = true;
    }
    resetHideTimer();
  }, [isMuted, volume, resetHideTimer]);

  const toggleFullscreen = useCallback(async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        if (containerRef.current.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        } else if ((containerRef.current as any).webkitRequestFullscreen) {
          await (containerRef.current as any).webkitRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          await (document as any).webkitExitFullscreen();
        }
      }
    } catch (err) {
      console.warn("Fullscreen toggle error:", err);
    }
    resetHideTimer();
  }, [resetHideTimer]);

  const handleClose = useCallback(() => {
    if (videoRef.current) {
      try {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      } catch (e) {}
    }
    if (onClose) {
      onClose();
    }
  }, [onClose]);

  // Clean release when unmounting (especially popup modal close)
  useEffect(() => {
    const video = videoRef.current;
    return () => {
      if (video) {
        try {
          video.pause();
          video.currentTime = 0;
        } catch (e) {}
      }
      if (hideTimeoutRef.current) {
        window.clearTimeout(hideTimeoutRef.current);
      }
    };
  }, []);

  // Sync fullscreen state
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("webkitfullscreenchange", onFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", onFullscreenChange);
    };
  }, []);

  // Keyboard controls
  const handleKeyAction = useCallback(
    (e: KeyboardEvent | React.KeyboardEvent) => {
      const activeEl = document.activeElement as HTMLElement | null;
      if (
        activeEl &&
        (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA" || activeEl.isContentEditable) &&
        activeEl !== progressInputRef.current &&
        activeEl !== volumeInputRef.current
      ) {
        return;
      }

      const key = e.key;
      if (key === "Escape" && isPopup && onClose) {
        e.preventDefault();
        handleClose();
      } else if (key === " " || key === "k" || key === "K") {
        e.preventDefault();
        togglePlay();
      } else if (key === "ArrowLeft") {
        e.preventDefault();
        skip(-5);
      } else if (key === "ArrowRight") {
        e.preventDefault();
        skip(5);
      } else if (key === "ArrowUp") {
        e.preventDefault();
        adjustVolume(0.1);
      } else if (key === "ArrowDown") {
        e.preventDefault();
        adjustVolume(-0.1);
      } else if (key === "m" || key === "M") {
        e.preventDefault();
        toggleMute();
      } else if (key === "f" || key === "F") {
        e.preventDefault();
        toggleFullscreen();
      }
    },
    [isPopup, onClose, handleClose, togglePlay, skip, adjustVolume, toggleMute, toggleFullscreen]
  );

  // Global key listener for popup dialogs so user doesn't need to explicitly click into the video
  useEffect(() => {
    if (!isPopup) return;
    const onGlobalKey = (e: KeyboardEvent) => handleKeyAction(e);
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [isPopup, handleKeyAction]);

  // Video event listeners
  const onTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const onLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration || 0);
      if (muted) {
        videoRef.current.muted = true;
      }
    }
  };

  const onPlay = () => {
    setIsPlaying(true);
    setHasStarted(true);
    setIsEnded(false);
    resetHideTimer();
  };

  const onPause = () => {
    setIsPlaying(false);
    setControlsVisible(true);
    if (hideTimeoutRef.current) {
      window.clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
  };

  const onEnded = () => {
    setIsPlaying(false);
    setIsEnded(true);
    setControlsVisible(true);
    if (hideTimeoutRef.current) {
      window.clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      if (isEnded) setIsEnded(false);
    }
    resetHideTimer();
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    if (videoRef.current) {
      videoRef.current.volume = newVol;
      if (newVol === 0) {
        setIsMuted(true);
        videoRef.current.muted = true;
      } else {
        setIsMuted(false);
        videoRef.current.muted = false;
      }
    }
    resetHideTimer();
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const currentVolumeValue = isMuted ? 0 : volume;

  return (
    <div
      ref={containerRef}
      className={`video-player ${isFullscreen ? "video-player--fullscreen" : ""} ${className}`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (!isPopup) handleKeyAction(e);
      }}
      onMouseMove={resetHideTimer}
      onMouseEnter={resetHideTimer}
      onTouchStart={resetHideTimer}
      aria-label="Video player"
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay={autoPlay}
        muted={muted}
        loop={loop}
        playsInline
        preload="metadata"
        className="video-player__video"
        onClick={togglePlay}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        onPlay={onPlay}
        onPause={onPause}
        onEnded={onEnded}
      />

      {/* Top right small close button (only in popup / lightbox) */}
      {isPopup && onClose && (
        <button
          type="button"
          className="video-player__close-btn"
          onClick={handleClose}
          aria-label="Close video"
        >
          <X size={20} />
        </button>
      )}

      {/* Top left caption badge (if provided, e.g. Home page) */}
      {caption && (
        <div
          className={`video-player__caption ${
            controlsVisible ? "video-player__caption--visible" : "video-player__caption--hidden"
          }`}
        >
          {caption}
        </div>
      )}

      {/* Large centered play button: only before first play and when ended */}
      {(!hasStarted || isEnded) && (
        <button
          type="button"
          className="video-player__center-play"
          onClick={togglePlay}
          aria-label={isEnded ? "Replay video" : "Play video"}
        >
          <Play size={34} fill="#ffffff" />
        </button>
      )}

      {/* Bottom control bar over soft dark gradient */}
      <div
        className={`video-player__controls ${
          controlsVisible ? "video-player__controls--visible" : "video-player__controls--hidden"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Seek / progress bar */}
        <div className="video-player__progress-container">
          <input
            ref={progressInputRef}
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleSeekChange}
            className="video-player__progress"
            aria-label="Seek video position"
            style={{
              background: `linear-gradient(to right, var(--coral) 0%, var(--coral) ${progressPercent}%, rgba(255, 255, 255, 0.3) ${progressPercent}%, rgba(255, 255, 255, 0.3) 100%)`,
            }}
          />
        </div>

        {/* Bottom controls row */}
        <div className="video-player__controls-row">
          <div className="video-player__left-controls">
            {/* Play/Pause */}
            <button
              type="button"
              className="video-player__btn"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause size={22} /> : <Play size={22} fill="#ffffff" />}
            </button>

            {/* Backward 10s */}
            <button
              type="button"
              className="video-player__btn"
              onClick={() => skip(-10)}
              aria-label="Backward 10 seconds"
            >
              <span className="video-skip-icon">
                <RotateCcw size={22} />
                <span className="video-skip-icon__text">10</span>
              </span>
            </button>

            {/* Forward 10s */}
            <button
              type="button"
              className="video-player__btn"
              onClick={() => skip(10)}
              aria-label="Forward 10 seconds"
            >
              <span className="video-skip-icon">
                <RotateCw size={22} />
                <span className="video-skip-icon__text">10</span>
              </span>
            </button>

            {/* Volume button (click to mute) + Volume slider */}
            <div className="video-player__volume-wrap">
              <button
                type="button"
                className="video-player__btn"
                onClick={toggleMute}
                aria-label={isMuted || volume === 0 ? "Unmute" : "Mute"}
              >
                {isMuted || volume === 0 ? <VolumeX size={22} /> : <Volume2 size={22} />}
              </button>
              <input
                ref={volumeInputRef}
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={currentVolumeValue}
                onChange={handleVolumeChange}
                className="video-player__volume-slider"
                aria-label="Volume slider"
                style={{
                  background: `linear-gradient(to right, var(--coral) 0%, var(--coral) ${
                    currentVolumeValue * 100
                  }%, rgba(255, 255, 255, 0.3) ${
                    currentVolumeValue * 100
                  }%, rgba(255, 255, 255, 0.3) 100%)`,
                }}
              />
            </div>

            {/* Elapsed and total time */}
            <div className="video-player__time" aria-live="off">
              <span>{formatTime(currentTime)}</span>
              <span className="video-player__time-sep">/</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="video-player__right-controls">
            {/* Fullscreen button */}
            <button
              type="button"
              className="video-player__btn"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            >
              {isFullscreen ? <Minimize size={22} /> : <Maximize size={22} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
