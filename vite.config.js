import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

// The Content-Security-Policy normally arrives as an HTTP header from
// vercel.json. Anywhere the built files are opened without those headers
// (the Android app's WebView, a saved copy, another host) there would be no
// policy at all, so the production build also carries it as a <meta> tag.
// frame-ancestors / upgrade-insecure-requests only work as headers, so they
// stay in vercel.json only. Build-only: the dev server needs its own scripts.
const headerPolicy = JSON.parse(fs.readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'))
  .headers.flatMap((h) => h.headers)
  .find((h) => h.key === 'Content-Security-Policy').value;
const metaPolicy = headerPolicy
  .split(';')
  .map((d) => d.trim())
  .filter((d) => d && !/^(frame-ancestors|upgrade-insecure-requests|report-uri|report-to|sandbox)\b/.test(d))
  .join('; ');

// One version for the website, the Android app and the release tag: package.json.
const { version } = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

/*
 * Two builds from the same code:
 *   npm run build          → dist/          the website, installable (manifest,
 *                                           service worker, Install button)
 *   npm run build:android  → dist-android/  the Android app, without any of that
 * capacitor.config.json only knows dist-android/, so the website's build can't
 * be packaged into the app by mistake.
 */
const WEBSITE_ONLY_TAGS = /[ \t]*(?:<!-- Website only:[^>]*-->|<link rel="manifest" [^>]*>|<link rel="stylesheet" href="\/src\/install\.css"[^>]*>)\r?\n/g;

/** The other way round: the Android app's own styles stay out of the website. */
const APP_ONLY_TAGS = /[ \t]*(?:<!-- App only:[^>]*-->|<link rel="stylesheet" href="\/src\/android\.css"[^>]*>)\r?\n/g;

/** Android build: take the website-only files and tags back out. */
function androidOnly() {
  let outDir;
  return {
    name: 'workroaster-android-build',
    apply: 'build',
    configResolved(config) { outDir = path.resolve(config.root, config.build.outDir); },
    transformIndexHtml: { order: 'pre', handler: (html) => html.replace(WEBSITE_ONLY_TAGS, '') },
    closeBundle() { fs.rmSync(path.join(outDir, 'manifest.webmanifest'), { force: true }); },
  };
}

// Not needed to open the site: link-preview and crawler files, and the
// Android-only code the website never loads.
const NOT_OFFLINE = /^\/(og-image\.png|robots\.txt|sitemap\.xml|sw\.js|assets\/(native|web)-[^/]+\.js)$/;

/** Website build: write sw.js with this version's own file list (src/sw.js). */
function offlineFiles() {
  let outDir;
  return {
    name: 'workroaster-service-worker',
    apply: 'build',
    configResolved(config) { outDir = path.resolve(config.root, config.build.outDir); },
    closeBundle() {
      const files = fs.readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile())
        .map((f) => `/${path.relative(outDir, path.join(f.parentPath, f.name)).split(path.sep).join('/')}`)
        .filter((f) => !NOT_OFFLINE.test(f))
        .sort();
      const template = fs.readFileSync(new URL('./src/sw.js', import.meta.url), 'utf8');
      const hash = createHash('sha256').update(template);
      for (const f of files) hash.update(f).update(fs.readFileSync(path.join(outDir, f)));
      // The page is always requested as "/", never as "/index.html".
      const list = files.map((f) => (f === '/index.html' ? '/' : f));
      fs.writeFileSync(path.join(outDir, 'sw.js'), template
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace('__FILES__', JSON.stringify(list)));
    },
  };
}

export default defineConfig(({ mode }) => {
  const website = mode !== 'android';
  return {
    define: { __APP_VERSION__: JSON.stringify(version), __WEBSITE__: JSON.stringify(website) },
    build: { outDir: website ? 'dist' : 'dist-android' },
    plugins: [
      {
        name: 'workroaster-csp-meta',
        apply: 'build',
        transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: metaPolicy }, injectTo: 'head-prepend' }],
      },
      ...(website
        ? [{ name: 'workroaster-website-build', transformIndexHtml: { order: 'pre', handler: (html) => html.replace(APP_ONLY_TAGS, '') } }, offlineFiles()]
        : [androidOnly()]),
    ],
  };
});
