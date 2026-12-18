// Renders images/og-card.jpg (1200x630), the card that LinkedIn and X show for cv.daniel.tools.
// Usage: node scripts/build-og.mjs   (run it when the hero line, the job title or the photo changes)
// The tagline is read from the hero line of index.html, so the card cannot drift from the page.
import { readFileSync, writeFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';

const html = readFileSync('index.html', 'utf8');
const sub = /<p class="hero-sub">(.*?)<\/p>/s.exec(html);
const eyebrow = /<p class="eyebrow">(.*?)<\/p>/s.exec(html);
if (!sub || !eyebrow) throw new Error('hero line or eyebrow not found in index.html');
const topics = [...sub[1].matchAll(/<span class="nowrap">(.*?)<\/span>/g)].map((m) => m[1]);
if (!topics.length) throw new Error('no topics in the hero line');

const b64 = (p) => readFileSync(p).toString('base64');
const page_html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: "Archivo"; font-weight: 400 800; font-stretch: 100% 125%; src: url(data:font/woff2;base64,${b64('assets/fonts/archivo-latin-var.woff2')}) format("woff2"); }
* { margin: 0; padding: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #f6f7f9; color: #16181d; font-family: "Archivo", sans-serif; position: relative; overflow: hidden; }
.eyebrow { position: absolute; left: 80px; top: 102px; font-size: 26px; font-weight: 500; color: #454b59; }
.name { position: absolute; left: 80px; top: 154px; font-size: 127px; font-weight: 800; font-stretch: 125%; line-height: .92; letter-spacing: -.035em; text-transform: uppercase; }
.sub { position: absolute; left: 80px; top: 456px; font-size: 30px; font-weight: 600; font-stretch: 110%; white-space: nowrap; }
.sub i { font-style: normal; color: #cfd4dc; margin: 0 14px; }
.host { position: absolute; left: 80px; top: 526px; font-size: 24px; color: #646b7a; }
img { position: absolute; left: 789px; top: 150px; width: 330px; height: 330px; border-radius: 46px; object-fit: cover; }
</style></head><body>
<p class="eyebrow">${eyebrow[1]}</p>
<p class="name">Daniel<br>López</p>
<p class="sub">${topics.join('<i>/</i>')}</p>
<p class="host">cv.daniel.tools</p>
<img src="data:image/jpeg;base64,${b64('images/profile.jpg')}" alt="">
</body></html>`;

const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new' });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
await page.setContent(page_html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const box = await page.evaluate(() => {
  const r = (s) => document.querySelector(s).getBoundingClientRect();
  return { subRight: Math.round(r('.sub').right), photoLeft: Math.round(r('img').left) };
});
writeFileSync('images/og-card.jpg', await page.screenshot({ type: 'jpeg', quality: 90 }));
await browser.close();
console.log(`wrote images/og-card.jpg: "${topics.join(' / ')}" ends at x=${box.subRight}, photo starts at x=${box.photoLeft}`);
if (box.subRight > box.photoLeft - 24) console.warn('WARNING: the tagline reaches the photo; shorten it or change the layout');
