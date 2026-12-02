import { useEffect, useRef } from 'react';
import { env } from '../lib/device';
import { world } from '../lib/world';
import { createEngine } from './engine';

interface Props {
  onReady: () => void;
  onFail: () => void;
}

/** Lazy-loaded host for the WebGL scene. Three.js lives in this chunk only. */
export default function World({ onReady, onFail }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let engine: ReturnType<typeof createEngine> | null = null;
    let wait = 0;
    // Arriving mid-film (slow networks), the scene waits for the film to end:
    // compiling shaders and building geometry mid-shot would make it stutter.
    // It then fades in at rest instead.
    const start = () => {
      if (world.filming) {
        wait = window.setTimeout(start, 120);
        return;
      }
      try {
        engine = createEngine({
          canvas,
          tier: env.tier,
          reducedMotion: env.reducedMotion,
          onFirstFrame: () => {
            canvas.classList.add('is-ready');
            onReady();
          },
          onContextLost: onFail,
        });
      } catch {
        onFail();
      }
    };
    start();
    return () => {
      window.clearTimeout(wait);
      engine?.dispose();
    };
    // Mount once; callbacks are stable for the lifetime of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={canvasRef} className="world-canvas" aria-hidden="true" />;
}
