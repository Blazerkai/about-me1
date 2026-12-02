import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, SpotifyLogo, X } from './icons';
import { music } from '../data/music';
import './MusicPlayer.css';

/*
 * Floating music player built on Spotify's official embed + iFrame API.
 * https://developer.spotify.com/documentation/embeds/references/iframe-api
 *
 * - No login, no API keys, nothing loaded until the visitor opens the player.
 * - The official Spotify player stays visible inside the panel; our controls
 *   drive it through the API and mirror its playback state.
 * - Visitors not logged in to Spotify hear 30-second previews (Spotify's rule).
 */

interface PlaybackUpdate {
  data: { isPaused: boolean; isBuffering: boolean; duration: number; position: number };
}
interface SpotifyController {
  togglePlay(): void;
  play(): void;
  pause(): void;
  loadUri(uri: string): void;
  destroy(): void;
  addListener(event: 'ready', cb: () => void): void;
  addListener(event: 'playback_update', cb: (e: PlaybackUpdate) => void): void;
}
interface SpotifyIFrameAPI {
  createController(el: HTMLElement, opts: { uri: string; width?: string | number; height?: number }, cb: (c: SpotifyController) => void): void;
}
declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIFrameAPI) => void;
  }
}

let apiPromise: Promise<SpotifyIFrameAPI> | null = null;
function loadSpotifyApi() {
  if (!apiPromise) {
    apiPromise = new Promise((resolve, reject) => {
      window.onSpotifyIframeApiReady = (api) => resolve(api);
      const s = document.createElement('script');
      s.src = 'https://open.spotify.com/embed/iframe-api/v1';
      s.async = true;
      s.onerror = () => {
        apiPromise = null;
        reject(new Error('Spotify iFrame API failed to load'));
      };
      document.head.appendChild(s);
    });
  }
  return apiPromise;
}

interface Meta {
  title: string;
  artwork?: string;
}

const fmt = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export default function MusicPlayer() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [playing, setPlaying] = useState(false);
  const [meta, setMeta] = useState<Meta>({ title: music.fallbackTitle });
  const controller = useRef<SpotifyController | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const toggleBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const pendingPlay = useRef(false);

  // Load Spotify only on first open.
  const boot = useCallback(() => {
    if (status !== 'idle') return;
    setStatus('loading');

    fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(music.url)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { title?: string; thumbnail_url?: string }) => setMeta({ title: d.title || music.fallbackTitle, artwork: d.thumbnail_url }))
      .catch(() => {
        /* keep the fallback title */
      });

    loadSpotifyApi()
      .then((api) => {
        const mount = document.createElement('div');
        host.current?.appendChild(mount);
        api.createController(mount, { uri: music.uri, width: '100%', height: 80 }, (c) => {
          controller.current = c;
          c.addListener('ready', () => {
            setStatus('ready');
            if (pendingPlay.current) {
              pendingPlay.current = false;
              c.play();
            }
          });
          c.addListener('playback_update', (e) => {
            const { isPaused, duration, position } = e.data;
            setPlaying(!isPaused);
            const p = duration > 0 ? position / duration : 0;
            // Continuous values go straight to the DOM, not through React state.
            if (bar.current) bar.current.style.transform = `scaleX(${p})`;
            if (ring.current) ring.current.style.strokeDashoffset = String(1 - p);
            if (time.current) time.current.textContent = `${fmt(position)} / ${fmt(duration)}`;
          });
        });
      })
      .catch(() => setStatus('error'));
  }, [status]);

  useEffect(() => () => controller.current?.destroy(), []);

  // Focus management + Escape to close.
  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>('.mp-play')?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleBtn.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const toggleOpen = () => {
    boot();
    setOpen((o) => !o);
  };

  const togglePlay = () => {
    const c = controller.current;
    if (c && status === 'ready') c.togglePlay();
    else {
      pendingPlay.current = true;
      boot();
    }
  };

  return (
    <div className="mp" data-open={open} data-playing={playing}>
      <div
        ref={panel}
        id="music-panel"
        className="mp-panel"
        data-tone="slag"
        role="region"
        aria-label="Music player"
        hidden={status === 'idle'}
        inert={!open}
      >
        <div className="mp-head">
          <div className="mp-art" aria-hidden="true">
            {meta.artwork ? <img src={meta.artwork} alt="" width={64} height={64} /> : <span className="mp-art-fallback" />}
          </div>
          <div className="mp-titles">
            <p className="mp-kicker mono">{playing ? 'Now playing' : 'Soundtrack'}</p>
            <p className="mp-title">{meta.title}</p>
            <p className="mp-sub">{music.fallbackSubtitle}</p>
          </div>
          <button type="button" className="mp-close" onClick={() => setOpen(false)} aria-label="Close music player">
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="mp-controls">
          <button
            type="button"
            className="mp-play"
            onClick={togglePlay}
            aria-label={playing ? 'Pause' : 'Play'}
            disabled={status === 'error'}
          >
            {playing ? <Pause size={18} weight="fill" aria-hidden="true" /> : <Play size={18} weight="fill" aria-hidden="true" />}
          </button>
          <div className="mp-progress">
            <span className="mp-bar" aria-hidden="true">
              <span ref={bar} />
            </span>
            <span ref={time} className="mp-time mono">
              {status === 'loading' ? 'Loading' : status === 'error' ? 'Spotify unavailable' : '0:00'}
            </span>
          </div>
          <a className="mp-spotify" href={music.url} target="_blank" rel="noopener noreferrer" aria-label="Open in Spotify">
            <SpotifyLogo size={20} weight="fill" aria-hidden="true" />
          </a>
        </div>

        <div className="mp-embed" data-status={status}>
          <div ref={host} className="mp-embed-host" />
          {status === 'loading' && <div className="mp-embed-skeleton" aria-hidden="true" />}
        </div>
        <p className="mp-note">Log in to Spotify in this browser for full tracks. Otherwise Spotify plays 30-second previews.</p>
      </div>

      <button
        ref={toggleBtn}
        type="button"
        className="mp-toggle"
        onClick={toggleOpen}
        aria-expanded={open}
        aria-controls="music-panel"
        aria-label={open ? 'Hide music player' : 'Open music player'}
        data-cursor="link"
      >
        <svg className="mp-ring" viewBox="0 0 56 56" aria-hidden="true">
          <circle cx="28" cy="28" r="26" pathLength={1} />
          <circle ref={ring} cx="28" cy="28" r="26" pathLength={1} className="mp-ring-fill" />
        </svg>
        <span className="mp-eq" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </span>
      </button>
    </div>
  );
}
