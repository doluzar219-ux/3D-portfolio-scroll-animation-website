import { chromium } from 'playwright';
import { pathToFileURL } from 'url';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errors=[];
page.on('console',m=>{ if(['error','warning'].includes(m.type())) errors.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror',e=>errors.push(`[pageerror] ${e.message}`));
await page.goto(pathToFileURL(process.cwd() + '/dist/index.html').href);
// Wait a very short amount of time so we catch the preloader in the middle of filling
await page.waitForTimeout(600);
await page.screenshot({ path: `shots/preload-mid.png` });
console.log(errors.join('\n') || 'no errors');
await browser.close();
