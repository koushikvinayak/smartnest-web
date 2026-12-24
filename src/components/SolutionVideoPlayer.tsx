import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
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

/**
 * Stamp muted + inline HTML attributes directly on the DOM node before paint
 * so iOS Safari, Android Chrome, and WebViews allow muted inline autoplay.
 */
function prepareInlineMutedVideo(video: HTMLVideoElement | null) {
  if (!video) return;
  video.defaultMuted = true;
  video.muted = true;
  video.volume = 0;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('webkit-playsinline', '');
}

export const SolutionVideoPlayer: React.FC<SolutionVideoPlayerProps> = ({
  src,
  poster,
  alt,
  active,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const userPausedRef = useRef(false);
  const playInFlightRef = useRef(false);

  const isLocalAsset = src.startsWith('/assets/aistudio/');
  const [availability, setAvailability] = useState<'checking' | 'ready' | 'missing'>(
    isLocalAsset ? 'ready' : 'checking'
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const setVideoNode = useCallback((node: HTMLVideoElement | null) => {
    videoRef.current = node;
    prepareInlineMutedVideo(node);
  }, []);

  // Verify non-bundled remote/public video paths exist and return video/* (avoids SPA HTML fallbacks)
  useEffect(() => {
    let cancelled = false;
    userPausedRef.current = false;
    playInFlightRef.current = false;
    setIsPlaying(false);
    setAutoplayBlocked(false);
    setCurrentTime(0);
    setDuration(0);

    if (src.startsWith('/assets/aistudio/')) {
      setAvailability('ready');
      return;
    }

    setAvailability('checking');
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

  useLayoutEffect(() => {
    prepareInlineMutedVideo(videoRef.current);
  }, [availability, src]);

  const attemptPlay = useCallback(() => {
    const video = videoRef.current;
    if (
      !video ||
      !active ||
      availability !== 'ready' ||
      userPausedRef.current ||
      !video.paused ||
      playInFlightRef.current
    ) {
      return;
    }

    prepareInlineMutedVideo(video);
    playInFlightRef.current = true;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          playInFlightRef.current = false;
          setIsPlaying(true);
          setAutoplayBlocked(false);
        })
        .catch((err: unknown) => {
          playInFlightRef.current = false;
          const name = err instanceof Error ? err.name : '';
          // Only mark autoplay blocked when the browser explicitly denies it (e.g. Low Power Mode / Data Saver)
          if (name === 'NotAllowedError') {
            setIsPlaying(false);
            setAutoplayBlocked(true);
          }
        });
    } else {
      playInFlightRef.current = false;
    }
  }, [active, availability]);

  // Attempt autoplay once mounted (never call video.load() here, which aborts autoplay in Chrome)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (active && availability === 'ready') {
      userPausedRef.current = false;
      prepareInlineMutedVideo(video);
      attemptPlay();
    } else if (!active) {
      video.pause();
      video.currentTime = 0;
      setIsPlaying(false);
      setCurrentTime(0);
    }
  }, [active, availability, src, attemptPlay]);

  // Pause strictly on unmount
  useEffect(() => {
    return () => {
      const video = videoRef.current;
      if (video) {
        video.pause();
      }
    };
  }, []);

  // Resume playback when returning to the mobile browser tab/app
  useEffect(() => {
    if (!active || availability !== 'ready') return;
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && !userPausedRef.current) {
        attemptPlay();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [active, availability, attemptPlay]);

  // Smooth 60fps progress updates during playback (paired with onTimeUpdate fallback for throttled mobile tabs)
  useEffect(() => {
    if (!isPlaying || isDragging || availability !== 'ready') return;
    let rafId = 0;
    const tick = () => {
      const video = videoRef.current;
      if (video && !video.paused) {
        setCurrentTime(video.currentTime);
        if (video.duration && video.duration !== duration) {
          setDuration(video.duration);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, isDragging, availability, duration]);

  // Synchronous user-gesture play/pause toggle (crucial for mobile Chrome & iOS Safari)
  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || availability !== 'ready') return;
    if (video.paused || video.ended) {
      userPausedRef.current = false;
      prepareInlineMutedVideo(video);
      if (video.ended) {
        video.currentTime = 0;
      }
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
            setAutoplayBlocked(false);
          })
          .catch(() => {
            setIsPlaying(false);
          });
      }
    } else {
      userPausedRef.current = true;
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
      <div className="relative z-0 aspect-[16/9] w-full overflow-hidden bg-warm-sand">
        <video
          key={src}
          ref={setVideoNode}
          src={src}
          poster={poster}
          autoPlay={active}
          muted
          loop
          controls={false}
          preload="auto"
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          onClick={togglePlay}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration || 0);
            attemptPlay();
          }}
          onLoadedData={attemptPlay}
          onCanPlay={attemptPlay}
          onCanPlayThrough={attemptPlay}
          onPlaying={() => {
            setIsPlaying(true);
            setAutoplayBlocked(false);
          }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={(e) => {
            if (!userPausedRef.current) {
              e.currentTarget.currentTime = 0;
              attemptPlay();
            } else {
              setIsPlaying(false);
            }
          }}
          onTimeUpdate={(e) => {
            if (!isDragging) {
              setCurrentTime(e.currentTarget.currentTime);
            }
          }}
          onError={() => setAvailability('missing')}
          className="block h-full w-full cursor-pointer touch-manipulation object-cover"
        />

        {/* Single-tap play button shown only when mobile OS explicitly denies autoplay */}
        {autoplayBlocked && !isPlaying && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label="Tap to play video"
            className="absolute inset-0 flex cursor-pointer touch-manipulation items-center justify-center bg-on-surface/15 transition-colors duration-state-change hover:bg-on-surface/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-primary"
          >
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-white/70 bg-surface-white/95 text-[#102a43] shadow-sm">
              <svg
                width="16"
                height="18"
                viewBox="0 0 13 14"
                fill="none"
                aria-hidden="true"
                className="translate-x-[1.5px]"
              >
                <path
                  d="M2.2 1.45C1.53 1.06 0.7 1.54 0.7 2.31V11.69C0.7 12.46 1.53 12.94 2.2 12.55L10.32 7.86C10.99 7.47 10.99 6.53 10.32 6.14L2.2 1.45Z"
                  fill="currentColor"
                />
              </svg>
            </span>
          </button>
        )}
      </div>

      {/* Minimalist circular pause button + single straight progress bar directly below the video */}
      <div className="flex items-center gap-4 border-t border-border-subtle bg-surface-white px-gutter-md py-4 sm:gap-5 md:px-gutter-lg">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
          className="inline-flex h-11 w-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[#d3e5e6] bg-surface-white text-[#102a43] transition-colors duration-state-change hover:border-primary hover:bg-primary-tint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:h-12 md:w-12"
        >
          {isPlaying ? (
            <span className="flex items-center gap-[3.5px]" aria-hidden="true">
              <span className="block h-[13px] w-[4.5px] rounded-[1.5px] bg-[#102a43]" />
              <span className="block h-[13px] w-[4.5px] rounded-[1.5px] bg-[#102a43]" />
            </span>
          ) : (
            <svg
              width="13"
              height="14"
              viewBox="0 0 13 14"
              fill="none"
              aria-hidden="true"
              className="translate-x-[1px]"
            >
              <path
                d="M2.2 1.45C1.53 1.06 0.7 1.54 0.7 2.31V11.69C0.7 12.46 1.53 12.94 2.2 12.55L10.32 7.86C10.99 7.47 10.99 6.53 10.32 6.14L2.2 1.45Z"
                fill="currentColor"
              />
            </svg>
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
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // ignore if capture unavailable
            }
            setIsDragging(true);
            seekByClientX(e.clientX);
          }}
          onPointerUp={(e) => {
            try {
              e.currentTarget.releasePointerCapture(e.pointerId);
            } catch {
              // ignore
            }
            setIsDragging(false);
          }}
          onKeyDown={(e) => {
            const video = videoRef.current;
            if (!video || !duration) return;
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              e.stopPropagation();
              video.currentTime = Math.min(duration, video.currentTime + 2);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              e.stopPropagation();
              video.currentTime = Math.max(0, video.currentTime - 2);
            }
          }}
          className="flex h-9 flex-1 cursor-pointer touch-none items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <div className="relative h-[10px] w-full overflow-hidden rounded-full bg-[#d3e5e6]">
            <div
              className="h-full rounded-full bg-[#087e8b]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
