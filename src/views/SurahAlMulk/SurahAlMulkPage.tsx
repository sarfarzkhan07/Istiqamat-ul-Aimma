import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { BackArrowButton } from '../../components/common/BackArrowButton';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Repeat,
  Moon,
  Volume2,
  VolumeX,
  Timer,
  Clock,
  Check,
  ChevronDown,
} from 'lucide-react';

export const SurahAlMulkPage: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const [selectedReciter, setSelectedReciter] = useState('alafasy');
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | 'end' | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [volume, setVolume] = useState(85);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const reciters = [
    {
      id: 'alafasy',
      name: 'Sheikh Mishary Rashid Alafasy',
      audioUrl: 'https://server8.mp3quran.net/afs/067.mp3',
      riwayah: 'Hafs an Asim',
    },
    {
      id: 'husary',
      name: 'Sheikh Mahmoud Khalil Al-Husary',
      audioUrl: 'https://server13.mp3quran.net/husr/067.mp3',
      riwayah: 'Murattal',
    },
    {
      id: 'abdulbasit',
      name: 'Sheikh Abdul Basit Abdul Samad',
      audioUrl: 'https://server7.mp3quran.net/basit/067.mp3',
      riwayah: 'Murattal',
    },
    {
      id: 'ghamdi',
      name: 'Sheikh Saad Al-Ghamdi',
      audioUrl: 'https://server7.mp3quran.net/ghamdi/067.mp3',
      riwayah: 'Hafs an Asim',
    },
  ];

  const currentReciterObj = reciters.find((r) => r.id === selectedReciter) || reciters[0];

  useEffect(() => {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: 'Surah Al-Mulk (سورة الملك)',
        artist: currentReciterObj.name,
        album: 'The Noble Quran • Sleep Recitation',
        artwork: [
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      });

      navigator.mediaSession.setActionHandler('play', () => {
        audioRef.current?.play();
        setIsPlaying(true);
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        audioRef.current?.pause();
        setIsPlaying(false);
      });
      navigator.mediaSession.setActionHandler('seekbackward', () => {
        if (audioRef.current) audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10);
      });
      navigator.mediaSession.setActionHandler('seekforward', () => {
        if (audioRef.current) audioRef.current.currentTime = Math.min(duration, audioRef.current.currentTime + 10);
      });
    }
  }, [currentReciterObj, duration]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  useEffect(() => {
    if (sleepTimerMinutes === null || sleepTimerMinutes === 'end') {
      setRemainingSeconds(null);
      return;
    }

    setRemainingSeconds(sleepTimerMinutes * 60);

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          if (audioRef.current) {
            audioRef.current.pause();
          }
          setIsPlaying(false);
          setSleepTimerMinutes(null);
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [sleepTimerMinutes]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleEnded = () => {
    if (isLooping && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    } else {
      setIsPlaying(false);
      if (sleepTimerMinutes === 'end') {
        setSleepTimerMinutes(null);
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const handleSkip = (seconds: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.min(Math.max(0, audioRef.current.currentTime + seconds), duration);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    if (audioRef.current) {
      audioRef.current.volume = newVol / 100;
    }
    if (newVol > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || !isFinite(seconds)) return '00:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="mulk-page-container">
      <audio
        ref={audioRef}
        src={currentReciterObj.audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleTimeUpdate}
        onEnded={handleEnded}
      />

      {/* Main Botanical Sanctuary Audio Player Card */}
      <Card highlighted className="mulk-player-card">
        {/* Top Metadata Header */}
        <div className="mulk-header-meta">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <BackArrowButton to="/" title="Back to Dashboard" />
            <span className="mulk-meta-caption">Surah 67 • 30 Verses • Meccan</span>
          </div>
          <Badge variant="emerald">
            <Moon size={11} /> Nightly Sunnah
          </Badge>
        </div>

        {/* Centered Arabic Surah Title */}
        <div className="mulk-title-block">
          <h2 className="mulk-arabic-title" dir="rtl" lang="ar">
            سُورَةُ المُلْكِ
          </h2>
          <p className="mulk-reciter-caption">
            Reciter: <strong>{currentReciterObj.name}</strong>
          </p>
        </div>

        {/* Clean Styled Reciter Dropdown */}
        <div className="mulk-reciter-select-wrap">
          <select
            className="mulk-reciter-select"
            value={selectedReciter}
            aria-label="Select Reciter"
            onChange={(e) => {
              setSelectedReciter(e.target.value);
              setIsPlaying(false);
            }}
          >
            {reciters.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.riwayah})
              </option>
            ))}
          </select>
          <ChevronDown size={16} className="mulk-reciter-chevron" aria-hidden="true" />
        </div>

        {/* Audio Scrubber Track */}
        <div className="mulk-scrubber-wrap">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            aria-label="Audio Seek"
            className="mulk-range-slider"
            style={{
              background: `linear-gradient(90deg, var(--brand-primary) ${progressPct}%, var(--slider-track-bg, rgba(30, 58, 47, 0.22)) ${progressPct}%)`,
            }}
          />
          <div className="mulk-time-row">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="mulk-transport-row">
          <button
            type="button"
            className={`mulk-ctrl-btn ${isLooping ? 'is-active' : ''}`}
            onClick={() => setIsLooping(!isLooping)}
            title={isLooping ? 'Repeat Enabled' : 'Enable Repeat'}
            aria-label="Loop Surah"
          >
            <Repeat size={18} />
          </button>

          <button
            type="button"
            className="mulk-ctrl-btn"
            onClick={() => handleSkip(-10)}
            title="Rewind 10 Seconds"
            aria-label="Rewind 10 Seconds"
          >
            <RotateCcw size={18} />
          </button>

          <button
            type="button"
            className="mulk-play-btn"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause size={26} /> : <Play size={26} style={{ marginLeft: 3 }} />}
          </button>

          <button
            type="button"
            className="mulk-ctrl-btn"
            onClick={() => handleSkip(10)}
            title="Forward 10 Seconds"
            aria-label="Forward 10 Seconds"
          >
            <RotateCw size={18} />
          </button>
        </div>

        {/* Sleep Timer Section - Balanced 3x2 Grid */}
        <div className="mulk-sleep-section">
          <div className="mulk-sleep-label">
            <Timer size={14} style={{ color: 'var(--brand-gold)' }} />
            <span>Sleep Timer</span>
          </div>

          <div className="mulk-timer-grid">
            {[
              { label: '10 min', val: 10 },
              { label: '20 min', val: 20 },
              { label: '30 min', val: 30 },
              { label: '45 min', val: 45 },
              { label: '60 min', val: 60 },
              { label: 'End of Surah', val: 'end' as const },
            ].map((opt) => {
              const isSelected = sleepTimerMinutes === opt.val;
              return (
                <button
                  key={opt.label}
                  type="button"
                  className={`mulk-timer-pill ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => setSleepTimerMinutes(isSelected ? null : opt.val)}
                >
                  {isSelected && <Check size={12} />}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          {remainingSeconds !== null && (
            <Badge variant="gold" style={{ marginTop: 6 }}>
              <Clock size={12} /> Stops automatically in {Math.floor(remainingSeconds / 60)}m {remainingSeconds % 60}s
            </Badge>
          )}
        </div>

        {/* Volume Control Bar */}
        <div className="mulk-volume-row">
          <button
            type="button"
            className="mulk-vol-btn"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={isMuted ? 0 : volume}
            onChange={(e) => handleVolumeChange(Number(e.target.value))}
            aria-label="Volume"
            className="mulk-range-slider mulk-vol-slider"
            style={{
              background: `linear-gradient(90deg, var(--brand-gold) ${isMuted ? 0 : volume}%, var(--slider-track-bg, rgba(30, 58, 47, 0.22)) ${isMuted ? 0 : volume}%)`,
            }}
          />
          <span className="mulk-vol-pct">{isMuted ? '0%' : `${volume}%`}</span>
        </div>
      </Card>

      {/* Authentic Virtue & Sunnah Card */}
      <Card className="mulk-sunnah-card">
        <div className="mulk-sunnah-inner">
          <div className="mulk-sunnah-icon">
            <Moon size={18} />
          </div>
          <div>
            <h3 className="mulk-sunnah-title">Sunnah of Recitation Before Sleep</h3>
            <p className="mulk-sunnah-text">
              The Prophet ﷺ said: <em>&ldquo;There is a Surah of thirty verses in the Quran which will intercede for a man until he is forgiven: &lsquo;Blessed is He in whose hand is the Sovereignty&rsquo; [Surah Al-Mulk].&rdquo;</em>
            </p>
            <span className="mulk-sunnah-ref">
              Jami‘ at-Tirmidhi 2891 • Sunan Abi Dawud 1400
            </span>
            <p style={{ margin: '10px 0 0', fontSize: '0.88rem', display: 'flex', flexWrap: 'wrap', gap: '6px 14px' }}>
              <Link
                to="/quran?surah=67"
                style={{
                  color: 'var(--brand-primary)',
                  fontWeight: 600,
                  textDecoration: 'underline',
                  textUnderlineOffset: '3px',
                }}
              >
                Read Surah Al-Mulk in Quran
              </Link>
              <a
                href="/blog/surah-mulk-benefits"
                style={{
                  color: 'var(--brand-primary)',
                  fontWeight: 600,
                  textDecoration: 'underline',
                  textUnderlineOffset: '3px',
                }}
              >
                Read: Surah Mulk Benefits and Hadith
              </a>
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};
