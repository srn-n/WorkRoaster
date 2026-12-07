import { open, OUT } from './capture.mjs';
const { browser, page } = await open({ visual: 'classic' });
await page.screenshot({ path: `${OUT}/x-full.png`, fullPage: true });
console.log(await page.evaluate(() => [...document.querySelectorAll('section, .card, h2, h3')].slice(0,40).map(e => `${e.tagName}.${e.className.split(' ')[0]} ${Math.round(e.getBoundingClientRect().top+scrollY)} ${e.textContent.trim().slice(0,30)}`).join('\n')));
await browser.close();
