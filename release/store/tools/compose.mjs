// Frames each raw screenshot with a headline for the Play listing.
import fs from 'node:fs';
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const device = process.argv[2] || 'phone';
const SIZES = { phone: { w: 1080, h: 2160, band: 400, pad: 90 }, tab7: { w: 1200, h: 1920, band: 330, pad: 80 }, tab10: { w: 2560, h: 1600, band: 290, pad: 70 } };
const S = SIZES[device];
const THEME = {
  classic: { bg: 'linear-gradient(160deg,#f6efe3 0%,#e9d9bf 100%)', ink: '#2a1d0e', sub: '#6b5236', accent: '#9a682b' },
  classicDark: { bg: 'linear-gradient(160deg,#2a231b 0%,#120f0c 100%)', ink: '#f6ecdc', sub: '#cdb38c', accent: '#c7924d' },
  sky: { bg: 'linear-gradient(160deg,#eaf3fd 0%,#c9def6 100%)', ink: '#0d2340', sub: '#3d5a80', accent: '#2a6fdb' },
  skyDark: { bg: 'linear-gradient(160deg,#13243a 0%,#070d16 100%)', ink: '#e8f1fb', sub: '#9fb9d9', accent: '#6aa8ff' },
  sage: { bg: 'linear-gradient(160deg,#eef6ee 0%,#cfe5d2 100%)', ink: '#11301a', sub: '#3f6a4b', accent: '#2f7d4a' },
  sageDark: { bg: 'linear-gradient(160deg,#152a1c 0%,#08120c 100%)', ink: '#e6f4ea', sub: '#a3cdb0', accent: '#5fbf82' },
  plum: { bg: 'linear-gradient(160deg,#fbeef4 0%,#efcfe0 100%)', ink: '#3a0f2a', sub: '#7a3d63', accent: '#a23b7c' },
  plumDark: { bg: 'linear-gradient(160deg,#33162a 0%,#140810 100%)', ink: '#fbe8f2', sub: '#dba7c6', accent: '#f07bbf' },
};
const SLIDES = [
  ['01-home', 'classic', 'Your pay at a glance', 'Hours, pay and tax for this cycle, with one-tap clock in.'],
  ['02-add-record', 'sky', 'Log a shift in seconds', 'Date, start, finish and break. The pay is worked out for you.'],
  ['03-records', 'plum', 'Every record, neatly kept', 'Grouped by pay cycle, then by job.'],
  ['04-guide', 'sage', 'A guide for every feature', 'Simple steps for everything, right inside the app.'],
  ['05-jobs', 'classicDark', 'However you get paid', 'Hourly, per task, monthly or yearly salary, with weekend rates.'],
  ['06-export', 'skyDark', 'Export in a tap', 'PDF, Excel or image. Choose exactly what goes in.'],
  ['07-pdf', 'plumDark', 'Reports ready to share', 'A clean PDF of any pay cycle, in your theme.'],
  ['08-settings', 'sageDark', 'Made to fit you', 'Four themes in light and dark, plus currency, tax and more.'],
];
const OUT = `${HERE}/final/${device}`;
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: S.w, height: S.h }, deviceScaleFactor: 1 });
for (const [name, theme, title, sub] of SLIDES) {
  const t = THEME[theme];
  const raw = `${HERE}/raw/${device}/${name}.png`;
  if (!fs.existsSync(raw)) continue;
  const b64 = fs.readFileSync(raw).toString('base64');
  const titleSize = device === 'tab10' ? 92 : device === 'tab7' ? 74 : 76;
  const subSize = device === 'tab10' ? 46 : device === 'tab7' ? 36 : 38;
  const imgH = S.h - S.band - S.pad;
  await page.setContent(`<!doctype html><html><head><style>
    html,body{margin:0;width:${S.w}px;height:${S.h}px;overflow:hidden}
    body{background:${t.bg};font-family:'Inter',sans-serif;display:flex;flex-direction:column;align-items:center}
    .cap{height:${S.band}px;box-sizing:border-box;padding:0 ${Math.round(S.w * 0.08)}px;display:flex;flex-direction:column;justify-content:center;text-align:center}
    h1{margin:0;text-wrap:balance;font-family:'Inter Display','Inter',sans-serif;font-weight:800;font-size:${titleSize}px;line-height:1.05;letter-spacing:-0.02em;color:${t.ink}}
    p{text-wrap:balance;margin:${Math.round(subSize * 0.55)}px 0 0;font-size:${subSize}px;line-height:1.3;font-weight:500;color:${t.sub}}
    .frame{height:${imgH}px;border-radius:${device === 'tab10' ? 36 : 48}px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.28),0 0 0 ${device === 'phone' ? 14 : 16}px rgba(20,16,12,.92);margin-top:${device === 'phone' ? 14 : 16}px}
    .frame img{height:100%;display:block}
    .dot{display:inline-block;width:${Math.round(subSize * 0.35)}px;height:${Math.round(subSize * 0.35)}px;border-radius:50%;background:${t.accent};margin-right:12px;vertical-align:middle}
  </style></head><body>
    <div class="cap"><h1>${title}</h1><p>${sub}</p></div>
    <div class="frame"><img src="data:image/png;base64,${b64}"></div>
  </body></html>`);
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log('framed', device, name);
}
await browser.close();
