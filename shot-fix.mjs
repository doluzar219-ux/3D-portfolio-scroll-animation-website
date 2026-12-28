import { chromium } from 'playwright';
import { pathToFileURL } from 'url';
const browser = await chromium.launch({ args: ['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errors=[];
page.on('console',m=>{ if(['error','warning'].includes(m.type())) errors.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror',e=>errors.push(`[pageerror] ${e.message}`));
await page.goto(pathToFileURL(process.cwd() + '/dist/index.html').href);
await page.waitForFunction(() => { const el = document.querySelector('.fixed.inset-0.z-\\[100\\]'); return !el || getComputedStyle(el).display === 'none'; }, null, { timeout: 40000 });
await page.waitForTimeout(3500);
for (const [name,y] of [['hero',0],['fly',1930],['about',2430]]) {
  await page.evaluate(yy => window.scrollTo(0, yy), y);
  await page.waitForTimeout(1600);
  await page.screenshot({ path: `shots/${name}-fix.png` });
}
console.log(errors.join('\n') || 'no errors');
await browser.close();
