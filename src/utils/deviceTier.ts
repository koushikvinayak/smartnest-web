export type PerfTier = 'low' | 'medium' | 'high';

export interface DevicePerfProfile {
  tier: PerfTier;
  isMobile: boolean;
  isLowEnd: boolean;
  saveData: boolean;
  reducedMotion: boolean;
  maxDpr: number;
  shadowMapSize: number;
  shadowsEnabled: boolean;
  antialias: boolean;
  targetFps: number;
  powerPreference: 'default' | 'low-power' | 'high-performance';
  enableBlur: boolean;
  enableContinuousWaves: boolean;
  skipIntro: boolean;
}

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

interface NavigatorPerfLike extends Navigator {
  deviceMemory?: number;
  connection?: NetworkInformationLike;
}

let cachedProfile: DevicePerfProfile | null = null;

/**
 * Classifies client hardware & network conditions once per session so
 * 3D rendering, SVG animations, shadows, and intro choreography adapt
 * seamlessly across mobile browsers and low-end or high-end laptops.
 */
export function getDevicePerfProfile(): DevicePerfProfile {
  if (cachedProfile) return cachedProfile;
  if (typeof window === 'undefined') {
    return {
      tier: 'high',
      isMobile: false,
      isLowEnd: false,
      saveData: false,
      reducedMotion: false,
      maxDpr: 2,
      shadowMapSize: 2048,
      shadowsEnabled: true,
      antialias: true,
      targetFps: 60,
      powerPreference: 'high-performance',
      enableBlur: true,
      enableContinuousWaves: true,
      skipIntro: false,
    };
  }

  const nav = navigator as NavigatorPerfLike;
  const isMobile =
    Boolean(window.matchMedia?.('(max-width: 767px)').matches) ||
    navigator.maxTouchPoints > 1;
  const reducedMotion = Boolean(
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const saveData = Boolean(nav.connection?.saveData);
  const effectiveType = nav.connection?.effectiveType ?? '';
  const slowNet = effectiveType === 'slow-2g' || effectiveType === '2g' || effectiveType === '3g';
  const memory = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined;
  const cores =
    typeof navigator.hardwareConcurrency === 'number'
      ? navigator.hardwareConcurrency
      : undefined;

  const isVeryConstrained =
    saveData ||
    slowNet ||
    (memory !== undefined && memory <= 2) ||
    (cores !== undefined && cores <= 2);

  const isLow =
    isVeryConstrained ||
    reducedMotion ||
    (memory !== undefined && memory <= 4) ||
    (cores !== undefined && cores <= 4);

  const isMedium =
    !isLow &&
    (isMobile ||
      (memory !== undefined && memory <= 6) ||
      (cores !== undefined && cores <= 6));

  const tier: PerfTier = isLow ? 'low' : isMedium ? 'medium' : 'high';

  cachedProfile = {
    tier,
    isMobile,
    isLowEnd: tier === 'low',
    saveData,
    reducedMotion,
    maxDpr: tier === 'low' ? 1.25 : tier === 'medium' ? 1.5 : 2,
    shadowMapSize: tier === 'low' ? 512 : tier === 'medium' ? 1024 : 2048,
    shadowsEnabled: !isVeryConstrained,
    antialias: tier === 'high' && !isMobile,
    targetFps: tier === 'low' ? 30 : tier === 'medium' ? 45 : 60,
    powerPreference:
      tier === 'low' ? 'low-power' : tier === 'medium' ? 'default' : 'high-performance',
    enableBlur: tier !== 'low' && !isMobile,
    enableContinuousWaves: !reducedMotion && tier !== 'low',
    skipIntro: reducedMotion || saveData || (memory !== undefined && memory <= 2),
  };

  return cachedProfile;
}

/**
 * Tags the root element with the detected performance tier for CSS containment
 * and disabling expensive compositor filters on constrained devices.
 */
export function applyDeviceTierAttribute(): DevicePerfProfile {
  const profile = getDevicePerfProfile();
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.perfTier = profile.tier;
  }
  return profile;
}
