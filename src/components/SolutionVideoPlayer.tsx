import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { ArchitecturalImage } from './ArchitecturalImage';

interface SolutionVideoPlayerProps {
  src: string;
  poster: string;
  alt: string;
  active: boolean;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const SolutionVideoPlayer: React.FC<SolutionVideoPlayerProps> = ({
  src,
  poster,
  alt,
  active,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [availability, setAvailability] = useState<'checking' | 'ready' | 'missing'>('checking');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Verify the file actually exists and returns video/* (avoids SPA index.html 200 fallbacks)
  useEffect(() => {
    let cancelled = false;
    setAvailability('checking');
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);

    fetch(src, { method: 'HEAD' })
      .then((res) => {
        if (cancelled) return;
        const type = res.headers.get('content-type') || '';
        if (res.ok && type.startsWith('video/')) {
          setAvailability('ready');
        } else {
          setAvailability('missing');
        }
      })
      .catch(() => {
        if (!cancelled) setAvailability('missing');
      });

    return () => {
      cancelled = true;
    };
  }, [src]);

  // Stop & reset video whenever popup closes or unmounts
  useEffect(() => {
    const video = videoRef.current;
    if (!active && video) {
      video.pause();
      video.currentTime = 0;
      setIsPlaying(false);
      setCurrentTime(0);
    }
    return () => {
      if (video) {
        video.pause();
        video.currentTime = 0;
      }
    };
  }, [active]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || availability !== 'ready') return;
    if (video.paused || video.ended) {
      video.play().catch(() => {
        setIsPlaying(false);
      });
    } else {
      video.pause();
    }
  }, [availability]);

  const seekByClientX = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      const video = videoRef.current;
      if (!track || !video || !duration) return;
      const rect = track.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const nextTime = ratio * duration;
      video.currentTime = nextTime;
      setCurrentTime(nextTime);
    },
    [duration]
  );

  useEffect(() => {
    if (!isDragging) return;
    const handleMove = (e: PointerEvent) => {
      seekByClientX(e.clientX);
    };
    const handleUp = () => {
      setIsDragging(false);
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [isDragging, seekByClientX]);

  if (availability !== 'ready') {
    return (
      <div className="aspect-[16/9] w-full overflow-hidden border-b border-border-subtle bg-warm-sand">
        <ArchitecturalImage
          src={poster}
          alt={alt}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={`${alt} video player`}
      onKeyDown={(e) => {
        if (e.code === 'Space') {
          e.preventDefault();
          togglePlay();
        }
      }}
      className="border-b border-border-subtle bg-surface-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-primary"
    >
      <div className="aspect-[16/9] w-full overflow-hidden bg-warm-sand">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          preload="metadata"
          playsInline
          onClick={togglePlay}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration || 0);
          }}
          onTimeUpdate={(e) => {
            if (!isDragging) {
              setCurrentTime(e.currentTarget.currentTime);
            }
          }}
          onError={() => setAvailability('missing')}
          className="h-full w-full cursor-pointer object-cover"
        />
      </div>

      {/* Controls bar sitting BELOW the video, styled to match player-reference.png */}
      <div className="flex items-center gap-gutter-md border-t border-border-subtle bg-surface px-gutter-md py-3 md:px-gutter-lg">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
          className="inline-flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-primary-text bg-surface-white text-primary transition-colors duration-state-change hover:border-primary hover:bg-primary-tint hover:text-primary-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:h-14 md:w-14"
        >
          {isPlaying ? (
            <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="h-5 w-5 translate-x-[1px] fill-current" aria-hidden="true" />
          )}
        </button>

        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label="Seek video progress"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          onPointerDown={(e) => {
            setIsDragging(true);
            seekByClientX(e.clientX);
          }}
          onKeyDown={(e) => {
            const video = videoRef.current;
            if (!video || !duration) return;
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              e.stopPropagation();
              video.currentTime = Math.min(duration, video.currentTime + 5);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              e.stopPropagation();
              video.currentTime = Math.max(0, video.currentTime - 5);
            }
          }}
          className="group relative flex h-8 flex-1 cursor-pointer touch-none items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <div className="relative h-3 w-full overflow-hidden rounded-full border border-border-subtle bg-surface-white">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-75"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <span className="shrink-0 font-label text-body-sm tabular-nums text-on-surface-muted">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>

      <p className="border-t border-border-subtle bg-surface-white px-gutter-md py-2 text-right font-body text-body-sm text-on-surface-muted md:px-gutter-lg">
        AI-generated illustration
      </p>
    </div>
  );
};
