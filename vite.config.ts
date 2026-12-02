import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves this site under /about-me1/; Vercel serves it from the
// domain root. Vercel sets VERCEL=1 during its builds, so one config fits both.
const BASE = process.env.VERCEL ? '/' : '/about-me1/';

/**
 * Preloads Mona Sans, the face of the hero title. Without this it is only discovered after the
 * JavaScript has run and React has rendered, and then queue behind the 3D
 * chunk, which is what used to hold the opening back. Filenames are hashed,
 * so the links are written from the final bundle.
 */
function preloadCriticalFonts(): Plugin {
  // Geist Mono is requested at first paint by the boot card anyway; preloading
  // it too only competed with the JavaScript for bandwidth on slow networks.
  const critical = /mona-sans-latin-wdth-normal-[\w-]+\.woff2$/;
  return {
    name: 'preload-critical-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        return Object.keys(ctx.bundle ?? {})
          .filter((file) => critical.test(file))
          .map((file) => ({
            tag: 'link',
            attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: BASE + file, crossorigin: '' },
            injectTo: 'head-prepend' as const,
          }));
      },
    },
  };
}

// GitHub Pages serves this repo at https://blazerkai.github.io/about-me1/
// so every asset URL must be prefixed with the repo name.
export default defineConfig({
  base: BASE,
  plugins: [react(), preloadCriticalFonts()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    sourcemap: false,
    chunkSizeWarningLimit: 800,
  },
});
