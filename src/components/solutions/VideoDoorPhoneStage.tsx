import React, { useEffect, useRef, useState } from 'react';
import { Bell, PhoneCall, PhoneOff, Volume2 } from 'lucide-react';

const SMARTNEST_LOGO_SRC = '/assets/smartnest-logo-circle.png';

/**
 * Pixel-faithful interactive replica of the attached OneTouch Video Door Phone kit:
 * - Left: Matte-black top camera module + brushed silver lower plate with circular call button + "onetouch" trim
 * - Right: Horizontal 7-inch matte-black monitor bezel with centered "onetouch" bottom logo
 * Pressing the outdoor call button wakes the screen and displays the SmartNest company logo.
 */
export const VideoDoorPhoneStage: React.FC<{ onEvent?: (msg: string) => void }> = ({
  onEvent,
}) => {
  const [callState, setCallState] = useState<'idle' | 'ringing' | 'answered'>('idle');
  const [callSeconds, setCallSeconds] = useState(0);
  const timerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = audioCtxRef.current ?? new AudioCtx();
      audioCtxRef.current = ctx;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const now = ctx.currentTime;
      const notes = [659.25, 523.25]; // classic warm E5 -> C5 ding-dong chime
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.28);
        gain.gain.setValueAtTime(0.001, now + i * 0.28);
        gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.28 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.28 + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.28);
        osc.stop(now + i * 0.28 + 0.7);
      });
    } catch {
      // Safe fallback when browser restricts Web Audio
    }
  };

  useEffect(() => {
    if (callState === 'answered') {
      setCallSeconds(0);
      timerRef.current = window.setInterval(() => {
        setCallSeconds((s) => s + 1);
      }, 1000);
    } else if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [callState]);

  const handleRing = () => {
    playChime();
    setCallState('ringing');
    onEvent?.('OneTouch outdoor doorbell rung — indoor screen displaying SmartNest logo');
  };

  const handleAnswer = () => {
    setCallState('answered');
    onEvent?.('Video Door Phone call answered on 7" OneTouch indoor monitor');
  };

  const handleEnd = () => {
    setCallState('idle');
    setCallSeconds(0);
    onEvent?.('Video Door Phone monitor returned to standby');
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Studio Showcase Surface replicating the exact OneTouch outdoor bell + 7" indoor monitor */}
      <div className="relative overflow-hidden rounded-sm border border-border-subtle bg-gradient-to-br from-[#edeae2] via-[#f5f2ec] to-[#e4dfd5] px-5 py-10 sm:px-10 sm:py-12">
        {/* Subtle architectural wall lighting vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(255,255,255,0.72),transparent_68%)]"
        />

        <style>{`
          @keyframes ot-ring-pulse {
            0% { transform: scale(1); opacity: 0.78; }
            100% { transform: scale(1.65); opacity: 0; }
          }
          @keyframes ot-logo-reveal {
            0% { transform: scale(0.86); opacity: 0; }
            100% { transform: scale(1); opacity: 1; }
          }
        `}</style>

        <div className="relative z-10 grid grid-cols-1 items-center justify-items-center gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
          {/* ─── LEFT: EXACT REPLICA ONETOUCH OUTDOOR DOORBELL STATION ─── */}
          <div className="flex flex-col items-center gap-4">
            <div className="relative flex w-[170px] flex-col overflow-hidden rounded-[8px] border border-[#1d1f22] [box-shadow:0_26px_42px_rgba(24,22,20,0.34),0_4px_10px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.2)]">
              {/* Upper Matte-Black Camera Housing */}
              <div className="relative flex h-[154px] w-full flex-col items-center justify-center [background:linear-gradient(155deg,#25272b_0%,#111214_58%,#090a0c_100%)]">
                {/* Subtle speaker micro-slit above camera */}
                <div className="absolute top-3.5 h-[2px] w-10 rounded-full bg-[#07080a] shadow-[0_1px_0_rgba(255,255,255,0.08)]" />

                {/* Large Recessed Wide-Angle CMOS Lens */}
                <div className="relative flex h-[74px] w-[74px] items-center justify-center rounded-full border-[3px] border-[#2e3136] [background:radial-gradient(circle_at_35%_30%,#383b41_0%,#0f1012_62%,#040506_100%)] [box-shadow:inset_0_4px_10px_rgba(0,0,0,0.9),0_2px_6px_rgba(0,0,0,0.6)]">
                  <div className="relative flex h-[48px] w-[48px] items-center justify-center rounded-full border border-[#444850] [background:radial-gradient(circle_at_40%_35%,#1f2937_0%,#080a0e_68%,#000_100%)]">
                    {/* Inner optic glass */}
                    <div className="relative h-[22px] w-[22px] rounded-full border border-white/15 [background:radial-gradient(circle_at_30%_30%,#38bdf8_0%,#1e3a8a_30%,#020617_75%)]">
                      {/* Signature white corner glare matching attached photo */}
                      <span
                        aria-hidden="true"
                        className="absolute left-1 top-1 h-2 w-2 rounded-full bg-white/80 blur-[0.4px]"
                      />
                    </div>
                  </div>
                  {/* Tiny green active LED indicator on camera ring when ringing/answered */}
                  {callState !== 'idle' && (
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-3 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_2px_rgba(52,211,153,0.9)]"
                    />
                  )}
                </div>
              </div>

              {/* Lower Brushed Silver Call Button Plate */}
              <div className="relative flex h-[126px] w-full flex-col items-center justify-center border-t border-white/40 [background:linear-gradient(108deg,#d8dde2_0%,#edf0f3_38%,#c7cdd4_72%,#b7bec6_100%)]">
                {/* Fine horizontal brushed-metal texture */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20 [background:repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(0,0,0,0.14)_2px,rgba(0,0,0,0.14)_3px)]"
                />

                {/* Expanding ring ripple while ringing */}
                {callState === 'ringing' && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute h-[58px] w-[58px] rounded-full border-2 border-emerald-500"
                    style={{ animation: 'ot-ring-pulse 1.1s ease-out infinite' }}
                  />
                )}

                {/* Tactile Circular Ring/Call Button */}
                <button
                  type="button"
                  onClick={handleRing}
                  aria-label="Ring OneTouch video door phone"
                  className={`relative z-10 flex h-[56px] w-[56px] cursor-pointer items-center justify-center rounded-full border transition-all duration-150 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    callState === 'ringing'
                      ? 'border-emerald-500 bg-gradient-to-b from-[#e8f5ee] to-[#c4e8d5] shadow-[0_0_18px_rgba(16,185,129,0.55),inset_0_2px_4px_rgba(255,255,255,0.9)]'
                      : 'border-[#8f97a0] bg-gradient-to-b from-[#eef1f4] to-[#c9cfd6] shadow-[0_2px_6px_rgba(0,0,0,0.22),inset_0_2px_3px_rgba(255,255,255,0.9)] hover:brightness-105'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full border ${
                      callState === 'ringing'
                        ? 'border-emerald-600/50 text-emerald-700'
                        : 'border-[#9ca3af] text-[#555c64]'
                    }`}
                  >
                    <Bell className={`h-4 w-4 ${callState === 'ringing' ? 'animate-bounce' : ''}`} />
                  </span>
                </button>
              </div>

              {/* Bottom Anodized Strip with exact "onetouch" Logo */}
              <div className="flex h-[34px] w-full items-center justify-center border-t border-[#9fa6ae] [background:linear-gradient(180deg,#d3d8de_0%,#aeb5bd_100%)]">
                <span className="font-body text-[11px] font-semibold tracking-[0.04em] text-[#555b63]">
                  onetouch
                </span>
              </div>
            </div>

            <div className="text-center">
              <span className="block font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-text">
                Outdoor Bell Station
              </span>
              <button
                type="button"
                onClick={handleRing}
                className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-sm bg-primary px-4 py-2 font-label text-[11px] font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                <Bell className="h-3.5 w-3.5" /> Press Doorbell to Ring
              </button>
            </div>
          </div>

          {/* ─── RIGHT: EXACT REPLICA ONETOUCH 7-INCH INDOOR MONITOR SCREEN ─── */}
          <div className="flex w-full max-w-[540px] flex-col items-center gap-4">
            {/* Sleek Horizontal Matte-Black Housing matching attached photo */}
            <div className="relative w-full rounded-[12px] border border-[#0b0c0e] p-[18px] pb-[44px] [background:linear-gradient(155deg,#25272b_0%,#141518_48%,#0a0b0d_100%)] [box-shadow:0_30px_54px_rgba(24,22,20,0.38),0_6px_14px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.16)]">
              {/* 7" TFT/IPS Display Surface */}
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] border border-[#050607] bg-[#060709] [box-shadow:inset_0_0_24px_rgba(0,0,0,0.95)]">
                {/* Diagonal glossy tempered glass sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-tr from-transparent via-white/[0.025] to-white/[0.09]"
                />

                {callState === 'idle' ? (
                  <div className="flex h-full w-full flex-col items-center justify-center px-4 text-center">
                    <span className="h-2 w-2 rounded-full bg-white/15" />
                    <p className="mt-3 font-label text-[10px] uppercase tracking-[0.22em] text-white/30">
                      Standby · Press Outdoor Bell
                    </p>
                  </div>
                ) : (
                  <div
                    className="relative z-10 flex h-full w-full flex-col items-center justify-between bg-[radial-gradient(ellipse_at_50%_40%,#132638_0%,#09121a_68%,#05080c_100%)] p-5 text-white"
                    style={{ animation: 'ot-logo-reveal 0.35s cubic-bezier(0.22,1,0.36,1)' }}
                  >
                    {/* Top Incoming Call Status Bar */}
                    <div className="flex w-full items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 font-label text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                        {callState === 'ringing'
                          ? 'Incoming Call · Main Door'
                          : `Connected · ${formatTimer(callSeconds)}`}
                      </span>
                      <span className="inline-flex items-center gap-1 font-label text-[10px] text-white/60">
                        <Volume2 className="h-3 w-3" /> HD Audio
                      </span>
                    </div>

                    {/* CENTER: SMARTNEST COMPANY LOGO */}
                    <div className="flex flex-col items-center justify-center">
                      <div className="relative flex items-center justify-center">
                        {callState === 'ringing' && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 rounded-full border-2 border-[#d8b865]/70"
                            style={{ animation: 'ot-ring-pulse 1.3s ease-out infinite' }}
                          />
                        )}
                        <img
                          src={SMARTNEST_LOGO_SRC}
                          alt="SmartNest logo displayed on OneTouch indoor screen"
                          className="h-28 w-28 rounded-full border border-white/15 bg-white/95 object-contain p-2 shadow-[0_0_32px_rgba(216,184,101,0.32)] sm:h-32 sm:w-32"
                        />
                      </div>
                    </div>

                    {/* Bottom Call Controls */}
                    <div className="flex items-center gap-3">
                      {callState === 'ringing' && (
                        <button
                          type="button"
                          onClick={handleAnswer}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 font-label text-[11px] font-semibold text-white shadow-lg transition-colors hover:bg-emerald-500"
                        >
                          <PhoneCall className="h-3.5 w-3.5" /> Answer
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleEnd}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-red-600 px-5 py-2 font-label text-[11px] font-semibold text-white shadow-lg transition-colors hover:bg-red-500"
                      >
                        <PhoneOff className="h-3.5 w-3.5" /> End Call
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Exact Lower Bezel Branding: "onetouch" centered */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[44px] items-center justify-center">
                <span className="font-body text-[14px] font-semibold tracking-[0.04em] text-white/90">
                  onetouch
                </span>
              </div>
            </div>

            <span className="font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-text">
              7&quot; Indoor Monitor · Shows Company Logo on Ring
            </span>
          </div>
        </div>
      </div>

      {/* Product Specification Description Strip under VDP Stage */}
      <div className="grid grid-cols-1 gap-4 border-t border-border-subtle pt-6 md:grid-cols-2">
        <div className="rounded-sm border border-border-subtle bg-surface p-5">
          <span className="font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-text">
            OneTouch Outdoor Station
          </span>
          <h3 className="mt-1 font-headline text-lg text-on-surface">
            Anodized Silver &amp; Black Wide-Angle Bell
          </h3>
          <p className="mt-1.5 font-body text-xs leading-relaxed text-on-surface-muted">
            Weatherproof IP65 outdoor video doorbell with recessed HD CMOS wide-angle camera lens, night-vision illumination, tactile circular call button, and brushed metallic faceplate.
          </p>
        </div>
        <div className="rounded-sm border border-border-subtle bg-surface p-5">
          <span className="font-label text-[10px] font-semibold uppercase tracking-[0.18em] text-primary-text">
            OneTouch 7&quot; Indoor Monitor
          </span>
          <h3 className="mt-1 font-headline text-lg text-on-surface">
            High-Resolution Matte-Black Intercom Screen
          </h3>
          <p className="mt-1.5 font-body text-xs leading-relaxed text-on-surface-muted">
            Wakes instantly when visitors press the outdoor ring button with clear two-way audio, live video feed, snapshot/recording support, and remote door unlock control.
          </p>
        </div>
      </div>
    </div>
  );
};
