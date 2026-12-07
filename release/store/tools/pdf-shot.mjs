// Slide 7: an exported PDF (plum light) as a phone/tablet PDF viewer shows it.
// Make raw/pdf-page.png first: export a pay cycle as PDF in the app (plum, light)
// and run `pdftoppm -r 220 -png -singlefile <file>.pdf raw/pdf-page`.
import fs from 'node:fs';
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEV = { phone: { w: 360, h: 640, dsf: 3 }, tab7: { w: 600, h: 900, dsf: 2 }, tab10: { w: 1024, h: 608, dsf: 2.5 } };
const device = process.argv[2] || 'phone';
const D = DEV[device];
const page64 = fs.readFileSync(`${HERE}/raw/pdf-page.png`).toString('base64');
const PW = 2573, PH = 1819; // pdf-page.png size
const crop = (x, y, w, h, outW) => { const s = outW / w; return `<div class="zoom" style="width:${outW}px;height:${Math.round(h * s)}px"><img src="data:image/png;base64,${page64}" style="width:${Math.round(PW * s)}px;left:${-Math.round(x * s)}px;top:${-Math.round(y * s)}px"></div>`; };
const portrait = device !== 'tab10';
const inner = D.w - 32;
const body = portrait
  ? `<div class="sheet"><img src="data:image/png;base64,${page64}" style="width:${inner}px"></div>
     <div class="label">Zoomed in</div>
     ${crop(90, 40, 1060, 570, inner)}
     ${crop(110, 620, 1450, 500, inner)}
     ${crop(90, 1690, 640, 80, inner)}`
  : `<div class="sheet center"><img src="data:image/png;base64,${page64}" style="height:${D.h - 84}px"></div>`;
const html = `<!doctype html><html><head><style>
  html,body{margin:0;width:${D.w}px;height:${D.h}px;overflow:hidden;background:#1f1d22;font-family:'Inter',sans-serif;color:#eee}
  .bar{height:52px;display:flex;align-items:center;gap:12px;padding:0 16px;background:#29262d;border-bottom:1px solid #38343d;font-size:14px}
  .bar .name{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}
  .bar .pg{color:#aaa;font-size:13px}
  .bar svg{width:20px;height:20px;stroke:#ddd;fill:none;stroke-width:2}
  .wrap{padding:16px}
  .sheet img{display:block;box-shadow:0 8px 28px rgba(0,0,0,.45);border-radius:2px}
  .center{display:flex;justify-content:center}
  .label{margin:20px 0 10px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#a99fb0}
  .zoom{position:relative;overflow:hidden;border-radius:10px;margin-bottom:12px;box-shadow:0 8px 28px rgba(0,0,0,.45)}
  .zoom img{position:absolute;display:block}
</style></head><body>
  <div class="bar"><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg><span class="name">WorkRoaster_All_Records_2026-11-16_to_2026-11-29.pdf</span><span class="pg">1 / 1</span></div>
  <div class="wrap">${body}</div>
</body></html>`;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
const p = await browser.newPage({ viewport: { width: D.w, height: D.h }, deviceScaleFactor: D.dsf });
await p.setContent(html); await p.waitForTimeout(300);
await p.screenshot({ path: `${HERE}/raw/${device}/07-pdf.png` });
await browser.close();
console.log('pdf', device);
