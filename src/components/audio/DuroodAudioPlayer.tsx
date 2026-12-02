'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Repeat,
  Headphones,
} from 'lucide-react';

interface DuroodAudioPlayerProps {
  audioUrl?: string;
  title?: string;
}

export const DuroodAudioPlayer: React.FC<DuroodAudioPlayerProps> = ({
  audioUrl = '/audio/durood/durood_e_taj.mp3',
  title = 'Durood-e-Taj Audio Recitation (درود تاج شریف - صوتی تلاوت)',
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const volumeWrapRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isVolumeOpen, setIsVolumeOpen] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const syncDuration = () => {
      if (audio.duration && isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      } else if (audio.seekable && audio.seekable.length > 0) {
        const end = audio.seekable.end(audio.seekable.length - 1);
        if (isFinite(end) && end > 0) {
          setDuration(end);
        }
      }
    };

    const updateTime = () => {
      setCurrentTime(audio.currentTime);
      syncDuration();
    };

    const onEnded = () => {
      if (!isLooping) {
        setIsPlaying(false);
        setCurrentTime(0);
      }
    };

    // Sync immediately if metadata was already loaded before listener attachment
    if (audio.readyState >= 1) {
      syncDuration();
    }

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', syncDuration);
    audio.addEventListener('durationchange', syncDuration);
    audio.addEventListener('canplay', syncDuration);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', syncDuration);
      audio.removeEventListener('durationchange', syncDuration);
      audio.removeEventListener('canplay', syncDuration);
      audio.removeEventListener('ended', onEnded);
    };
  }, [isLooping]);

  // Close volume slider popover when clicking outside
  useEffect(() => {
    if (!isVolumeOpen) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (volumeWrapRef.current && !volumeWrapRef.current.contains(e.target as Node)) {
        setIsVolumeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [isVolumeOpen]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.warn('Playback error or user gesture required:', err);
        });
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const skipSeconds = (seconds: number) => {
    if (audioRef.current) {
      const target = Math.min(Math.max(audioRef.current.currentTime + seconds, 0), duration || 9999);
      audioRef.current.currentTime = target;
      setCurrentTime(target);
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      const nextMute = !isMuted;
      audioRef.current.muted = nextMute;
      setIsMuted(nextMute);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val;
      if (val === 0) {
        audioRef.current.muted = true;
        setIsMuted(true);
      } else if (isMuted) {
        audioRef.current.muted = false;
        setIsMuted(false);
      }
    }
  };

  const toggleLoop = () => {
    const next = !isLooping;
    setIsLooping(next);
    if (audioRef.current) {
      audioRef.current.loop = next;
    }
  };

  const toggleSpeed = () => {
    const speeds = [1, 1.25, 1.5, 0.75];
    const nextSpeed = speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
    setPlaybackRate(nextSpeed);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextSpeed;
    }
  };

  const formatTime = (timeInSec: number) => {
    if (isNaN(timeInSec) || !isFinite(timeInSec) || timeInSec < 0) return '00:00';
    const m = Math.floor(timeInSec / 60);
    const s = Math.floor(timeInSec % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const effectiveDuration = duration > 0 ? duration : 0;
  const progressPercent = effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0;
  const effectiveVolume = isMuted ? 0 : volume;
  const volumePercent = Math.round(effectiveVolume * 100);
  const titleMatch = title.match(/^(.*?)\s*\(([^)]+)\)$/);
  const primaryTitle = titleMatch ? titleMatch[1].trim() : title;
  const subtitleUrdu = titleMatch ? titleMatch[2].trim() : null;

  return (
    <div className="durood-player-card">
      {/* Hidden native audio element */}
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      {/* Header bar */}
      <div className="durood-player-header">
        <div className="durood-player-meta">
          <div className="durood-player-badge-icon">
            <Headphones size={18} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="durood-player-title">{primaryTitle}</div>
            <div className="durood-player-subtitle">
              {subtitleUrdu ? (
                <>
                  Direct Audio Recitation <span aria-hidden="true">•</span>{' '}
                  <span dir="rtl">{subtitleUrdu}</span>
                </>
              ) : (
                'Direct High-Quality Audio Recitation'
              )}
            </div>
          </div>
        </div>

        <span className={`durood-player-status ${isPlaying ? 'is-playing' : ''}`}>
          <span className="durood-player-status-dot" />
          {isPlaying ? 'Playing' : 'Ready'}
        </span>
      </div>

      {/* Progress & Scrubber */}
      <div className="durood-player-scrubber">
        <input
          type="range"
          min={0}
          max={effectiveDuration || 100}
          step={0.1}
          value={currentTime}
          onChange={handleSeek}
          aria-label="Audio timeline"
          className="mulk-range-slider"
          style={{
            background: `linear-gradient(90deg, var(--brand-primary) ${progressPercent}%, var(--slider-track-bg, rgba(30, 58, 47, 0.22)) ${progressPercent}%)`,
          }}
        />
        <div className="durood-player-times">
          <span>{formatTime(currentTime)}</span>
          <span>{effectiveDuration > 0 ? formatTime(effectiveDuration) : '--:--'}</span>
        </div>
      </div>

      {/* Main Controls (All on one compact row; Volume toggles from Volume button) */}
      <div className="durood-player-controls-row">
        <div className="durood-player-transport">
          <button
            type="button"
            className="durood-ctrl-btn"
            onClick={() => skipSeconds(-10)}
            title="Rewind 10 seconds"
            aria-label="Rewind 10 seconds"
          >
            <RotateCcw size={17} />
          </button>

          <button
            type="button"
            className="durood-player-play-btn"
            onClick={togglePlay}
            title={isPlaying ? 'Pause' : 'Play'}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause size={21} fill="#ffffff" /> : <Play size={21} fill="#ffffff" style={{ marginLeft: 2 }} />}
          </button>

          <button
            type="button"
            className="durood-ctrl-btn"
            onClick={() => skipSeconds(10)}
            title="Fast forward 10 seconds"
            aria-label="Fast forward 10 seconds"
          >
            <RotateCw size={17} />
          </button>

          <button
            type="button"
            className={`durood-ctrl-btn durood-player-speed-btn ${playbackRate !== 1 ? 'is-active' : ''}`}
            onClick={toggleSpeed}
            title="Change Playback Speed"
            aria-label="Playback Speed"
          >
            {playbackRate}x
          </button>

          <button
            type="button"
            className={`durood-ctrl-btn ${isLooping ? 'is-active' : ''}`}
            onClick={toggleLoop}
            title={isLooping ? 'Disable Loop' : 'Enable Loop'}
            aria-label="Loop Audio"
          >
            <Repeat size={16} />
          </button>

          {/* Volume Toggle Button + Popover Slider */}
          <div className="durood-vol-anchor" ref={volumeWrapRef}>
            <button
              type="button"
              className={`durood-ctrl-btn ${isVolumeOpen ? 'is-active' : ''}`}
              onClick={() => setIsVolumeOpen((prev) => !prev)}
              title="Toggle Volume"
              aria-label="Toggle Volume"
              aria-expanded={isVolumeOpen}
            >
              {isMuted || volume === 0 ? (
                <VolumeX size={17} style={{ color: isVolumeOpen ? '#ffffff' : '#ef4444' }} />
              ) : (
                <Volume2 size={17} />
              )}
            </button>

            {isVolumeOpen && (
              <div className="durood-vol-popover" role="dialog" aria-label="Volume Slider">
                <button
                  type="button"
                  className="durood-vol-mute-btn"
                  onClick={toggleMute}
                  title={isMuted ? 'Unmute' : 'Mute'}
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX size={16} style={{ color: '#ef4444' }} />
                  ) : (
                    <Volume2 size={16} />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={effectiveVolume}
                  onChange={handleVolumeChange}
                  aria-label="Volume"
                  className="mulk-range-slider durood-player-vol-range"
                  style={{
                    background: `linear-gradient(90deg, var(--brand-primary) ${volumePercent}%, var(--slider-track-bg, rgba(30, 58, 47, 0.22)) ${volumePercent}%)`,
                  }}
                />
                <span className="durood-vol-pct">{volumePercent}%</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
