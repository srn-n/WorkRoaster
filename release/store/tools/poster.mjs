// Store screenshots in the studio's house style (as in Islam Everyday's
// tools/store-screenshots/poster.py): a headline and one line of caption on
// a soft background, and the real app screen inside a device frame.
//   phone  1080×1920 (9:16)  → final/phone/
//   tablet 2560×1440 (16:9)  → final/tab10/, and 1920×1080 → final/tab7/
// Needs raw shots from scenes.mjs + pdf-shot.mjs. node poster.mjs phone|tab
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const kind = process.argv[2] || 'phone';

// Background top, background bottom, headline ink, caption ink, status-bar ink.
const TH = {
  classic: ['#f9f4ea', '#e8d9bf', '#2b1e0f', '#7a5a32', '#1a1a1a'],
  sky: ['#eef3f8', '#cdd9e6', '#132c44', '#3d5a78', '#1a1a1a'],
  plum: ['#f8eef3', '#e7cfdc', '#3d1a2c', '#8a4d68', '#1a1a1a'],
  sage: ['#eef6f1', '#cbe2d4', '#0f3a26', '#3c6b52', '#1a1a1a'],
  classicDark: ['#2c251c', '#120f0b', '#f6ecda', '#cdb38d', '#f2f2f2'],
  skyDark: ['#16273f', '#070e1a', '#e8f1fc', '#9fbad8', '#f2f2f2'],
  plumDark: ['#2c1526', '#11070e', '#f9e8f1', '#d6a5bf', '#f2f2f2'],
  sageDark: ['#13281c', '#06110b', '#e6f5eb', '#9dcbae', '#f2f2f2'],
};
// File, theme, headline, caption. Four light themes, then the same four dark.
const P = [
  ['01-home', 'classic', 'Pay, at a glance', 'Hours, earnings and estimated tax for the current pay cycle, with one-tap clock-in.'],
  ['02-add-record', 'sky', 'Log a shift in seconds', 'Date, start, finish and breaks. The pay is worked out automatically.'],
  ['03-records', 'plum', 'Every pay cycle, in order', 'Records grouped by cycle and by job, ready to check against a payslip.'],
  ['04-guide', 'sage', 'A guide for every feature', 'Clear, step-by-step help for everything, built right in.'],
  ['05-jobs', 'classicDark', 'However the pay works', 'Hourly, per task, monthly or yearly, with weekend and overtime rates.'],
  ['06-export', 'skyDark', 'Export in a tap', 'PDF, Excel or image, with exactly the details that matter.'],
  ['07-pdf', 'plumDark', 'Reports ready to share', 'Clean, theme-matched PDF reports for any pay cycle.'],
  ['08-settings', 'sageDark', 'Four themes, light and dark', 'Plus currency, tax estimates for seven countries, and more.'],
];
const OUTNAME = {
  '01-home': '01-pay-at-a-glance', '02-add-record': '02-log-a-shift', '03-records': '03-pay-cycles', '04-guide': '04-guide',
  '05-jobs': '05-ways-to-be-paid', '06-export': '06-export', '07-pdf': '07-pdf-report', '08-settings': '08-themes-and-settings',
};
const b64 = (p) => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
function icons(ink) {
  const sig = `<svg viewBox="0 0 20 16" width="1.3em" height="1em"><g fill="${ink}"><rect x="1" y="11" width="3" height="4" rx=".6"/><rect x="6" y="8" width="3" height="7" rx=".6"/><rect x="11" y="5" width="3" height="10" rx=".6"/><rect x="16" y="1.5" width="3" height="13.5" rx=".6"/></g></svg>`;
  const wifi = `<svg viewBox="0 0 20 16" width="1.25em" height="1em"><path fill="${ink}" d="M10 15.2l-2.6-3.1a4 4 0 0 1 5.2 0zM3.6 7.6a9.8 9.8 0 0 1 12.8 0l-1.9 2.3a6.8 6.8 0 0 0-9 0zM.3 3.7a15 15 0 0 1 19.4 0l-1.9 2.3a12 12 0 0 0-15.6 0z"/></svg>`;
  const bat = `<svg viewBox="0 0 26 14" width="1.75em" height=".95em"><rect x=".8" y=".8" width="21.4" height="12.4" rx="3.2" fill="none" stroke="${ink}" stroke-width="1.4" opacity=".55"/><rect x="2.6" y="2.6" width="15.6" height="8.8" rx="1.8" fill="${ink}"/><rect x="23.2" y="4.6" width="2" height="4.8" rx="1" fill="${ink}" opacity=".55"/></svg>`;
  return wifi + sig + '<span class="pct">87%</span>' + bat;
}
async function topColour(page, file) {
  return page.evaluate(async (src) => {
    const img = new Image(); img.src = src; await img.decode();
    const c = document.createElement('canvas'); c.width = 4; c.height = 4;
    const x = c.getContext('2d'); x.drawImage(img, 6, 6, 4, 4, 0, 0, 4, 4);
    const d = x.getImageData(0, 0, 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`;
  }, b64(file));
}
function html(theme, title, sub, raw, bg) {
  const [t0, t1, ink, sink, sbInk] = TH[theme];
  const phone = kind === 'phone';
  const W = phone ? 1080 : 2560, H = phone ? 1920 : 1440;
  const dev = phone
    ? `<div class="dev phone"><div class="scr"><div class="sb"><span class="tm">3:42</span><span class="cam"></span><span class="ic">${icons(sbInk)}</span></div><img src="${b64(raw)}"></div><i class="btn b1"></i><i class="btn b2"></i></div>`
    : `<div class="dev tab"><span class="tcam"></span><div class="scr"><div class="sb"><span class="tm">3:42 &nbsp;Fri 20 Nov</span><span class="ic">${icons(sbInk)}</span></div><img src="${b64(raw)}"></div></div>`;
  const grid = ink + '0b';
  const textCss = phone
    ? `.txt{position:absolute;left:80px;right:80px;top:118px;text-align:center} .txt h1{font-size:${title.length <= 22 ? 88 : 76}px} .txt p{font-size:40px;margin-top:22px}`
    : `.txt{position:absolute;left:130px;width:640px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center} .txt h1{font-size:${title.length <= 22 ? 104 : 90}px} .txt p{font-size:46px;margin-top:30px}
       .tab{left:860px;top:${(1440 - 1010) / 2}px;width:1580px;height:1010px;border-radius:64px} .tab .scr{left:30px;top:30px;right:30px;bottom:30px;border-radius:36px} .tab .sb{height:38px;padding:0 40px;font-size:24px}
       .tcam{position:absolute;left:50%;top:12px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#26272c}`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box} html,body{width:${W}px;height:${H}px;overflow:hidden}
body{background:radial-gradient(120% 70% at 50% 0%, ${t0} 0%, ${t1} 100%);font-family:'Inter',sans-serif;position:relative}
body:before{content:"";position:absolute;inset:0;background-image:linear-gradient(${grid} 1px,transparent 1px),linear-gradient(90deg,${grid} 1px,transparent 1px);background-size:${Math.round(W / 14)}px ${Math.round(W / 14)}px;-webkit-mask:linear-gradient(#000,transparent 70%);mask:linear-gradient(#000,transparent 70%)}
h1{font-family:'Inter Display','Inter',sans-serif;color:${ink};font-weight:700;letter-spacing:-.025em;line-height:1.06}
p{color:${sink};line-height:1.32;font-weight:450}
.dev{position:absolute;background:#0d0d0f;box-shadow:0 0 0 2px #3a3b40,0 0 0 5px #8d9096,0 40px 90px rgba(10,12,16,.38),0 12px 30px rgba(10,12,16,.26)}
.scr{position:absolute;overflow:hidden;background:${bg}}
.scr img{display:block;width:100%}
.sb{display:flex;align-items:center;justify-content:space-between;background:${bg};color:${sbInk};font-weight:600;position:relative}
.sb .ic{display:flex;align-items:center;gap:.32em} .sb .pct{font-size:.92em;margin-left:.15em}
.btn{position:absolute;background:linear-gradient(90deg,#6e7176,#a3a6ab);border-radius:4px}
.phone{left:${(W - 880) / 2}px;top:470px;width:880px;height:1906px;border-radius:92px}
.phone .scr{left:13px;top:13px;right:13px;bottom:13px;border-radius:80px}
.phone .sb{height:76px;padding:0 54px 0 58px;font-size:27px}
.phone .cam{position:absolute;left:50%;top:50%;width:28px;height:28px;margin:-14px;border-radius:50%;background:#050505;box-shadow:inset 0 0 0 4px #15161a}
.phone .b1{right:-9px;top:330px;width:6px;height:150px} .phone .b2{right:-9px;top:520px;width:6px;height:90px}
${textCss}
</style></head><body><div class="txt"><h1>${title}</h1><p>${sub}</p></div>${dev}</body></html>`;
}
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
const W = kind === 'phone' ? 1080 : 2560, H = kind === 'phone' ? 1920 : 1440;
const page = await browser.newPage({ viewport: { width: W, height: H } });
const outs = kind === 'phone' ? ['phone'] : ['tab10', 'tab7'];
for (const o of outs) fs.mkdirSync(`${HERE}/final/${o}`, { recursive: true });
for (const [key, theme, title, sub] of P) {
  const raw = `${HERE}/raw/${kind}/${key}.png`;
  const bg = await topColour(page, raw);
  await page.setContent(html(theme, title, sub, raw, bg));
  await page.waitForTimeout(400);
  const out = `${HERE}/final/${outs[0]}/${OUTNAME[key]}.png`;
  await page.screenshot({ path: out });
  if (kind !== 'phone') {
    const small = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await small.setContent(`<img src="${b64(out)}" style="width:1920px;height:1080px;display:block">`);
    await small.waitForTimeout(200);
    await small.screenshot({ path: `${HERE}/final/tab7/${OUTNAME[key]}.png` });
    await small.close();
  }
  console.log('poster', kind, OUTNAME[key]);
}
await browser.close();
