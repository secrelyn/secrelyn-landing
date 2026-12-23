// Draws the favicon, touch icon and share image from the logo and writes them to public/.
// Run `pnpm images` after the logo, its tile or the share text changes; the results are committed.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const ICE = "#ddf2f6";
const PLUM = "#411b4b";
const mark = readFileSync("src/assets/brand/logo-mark.svg", "utf8");
const font = readFileSync(
  "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  "base64",
);
const paths = mark.replace(/<\/?svg[^>]*>/g, "").trim();

// 60% wide and centered, like the tile in LogoMark.astro.
writeFileSync(
  "public/favicon.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="${ICE}"/>` +
    `<g transform="translate(20 22.73) scale(.27273)">${paths.replace(/\n/g, "")}</g></svg>\n`,
);

const css = `@font-face{font-family:Inter;src:url(data:font/woff2;base64,${font});font-weight:100 900}
*{margin:0;box-sizing:border-box}body{font-family:Inter;height:100vh;display:grid;place-items:center;background:${ICE}}
.og{background:${PLUM};color:#fff;width:100%;height:100%;display:flex;align-items:center;gap:72px;padding:0 88px}
.tile{background:${ICE};border-radius:22%;width:300px;height:300px;display:grid;place-items:center;flex:none}
.tile svg{width:60%;height:auto}h1{font-size:100px;letter-spacing:-.035em;line-height:1.1}p{font-size:42px;line-height:1.35;margin-top:16px;color:#ddf2f6}`;

const browser = await chromium.launch({ channel: "chrome" });
async function render(file: string, width: number, height: number, body: string) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`<style>${css}</style>${body}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: file });
}
// iOS rounds the corners itself, so the touch icon is a full square.
await render(
  "public/apple-touch-icon.png",
  180,
  180,
  mark.replace(/width="220" height="200"/, 'width="108"'),
);
await render(
  "public/og.png",
  1200,
  630,
  `<div class="og"><div class="tile">${mark}</div><div><h1>Secrelyn</h1><p>A password manager<br>in development</p></div></div>`,
);
await browser.close();
