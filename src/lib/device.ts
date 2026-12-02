/**
 * Device capability snapshot, taken once at startup.
 * Animations that must react live to preference changes use gsap.matchMedia instead.
 */
export type Tier = 'high' | 'mid' | 'low';

const mq = (q: string) => typeof window !== 'undefined' && window.matchMedia(q).matches;

function detectTier(): Tier {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return 'low';
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  if (cores <= 2 || memory <= 2) return 'low';
  const touchFirst = !mq('(hover: hover) and (pointer: fine)');
  if (touchFirst || mq('(max-width: 820px)') || cores <= 4) return 'mid';
  return 'high';
}

const params = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();

/** `?forcegl` in the URL skips the software-renderer check (handy for headless testing). */
export const forceGL = params.has('forcegl');

/** `?quality=high|mid|low` pins the tier, for testing a specific budget on any machine. */
const qualityOverride = params.get('quality');
const pinnedTier = qualityOverride === 'high' || qualityOverride === 'mid' || qualityOverride === 'low' ? qualityOverride : null;

function detectWebGL2(): { ok: boolean; software: boolean } {
  try {
    const canvas = document.createElement('canvas');
    // Software rendering (no GPU, or a blocklisted one) would crawl, so treat it as no WebGL.
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: !forceGL });
    if (!gl) return { ok: false, software: false };

    // A forced context can still be a software rasteriser (headless, VMs,
    // remote desktops). Ask the driver: if the whole scene has to be shaded on
    // the CPU, run it at the low budget instead of dropping to a slideshow.
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const device = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    const software = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(device) && !pinnedTier;

    // Release the probe context right away; browsers cap live contexts.
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { ok: true, software };
  } catch {
    return { ok: false, software: false };
  }
}

const gl = detectWebGL2();

/** Slow or metered connection, where the browser tells us (Chromium's Network Information API). */
function detectSlowNetwork() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!c && (c.saveData === true || ['slow-2g', '2g', '3g'].includes(c.effectiveType ?? ''));
}

export const env = {
  reducedMotion: mq('(prefers-reduced-motion: reduce)'),
  finePointer: mq('(hover: hover) and (pointer: fine)'),
  tier: pinnedTier ?? (gl.software ? ('low' as Tier) : detectTier()),
  webgl: gl.ok,
  slowNetwork: detectSlowNetwork(),
};

/** Breakpoint shared by CSS and GSAP matchMedia. Keep in sync with the CSS files. */
export const DESKTOP = '(min-width: 900px)';
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
