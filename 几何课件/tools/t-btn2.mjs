import { chromium } from 'playwright';
const b = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
await p.goto(process.argv[2], { waitUntil: 'load' });
await p.waitForTimeout(1200);
const r = await p.evaluate(() => {
  const rb = document.querySelector('#revealBtn');
  const cs = getComputedStyle(rb);
  const rect = rb.getBoundingClientRect();
  return { 文字: rb.textContent, cls: rb.className, disabled: rb.disabled,
           bg: cs.backgroundImage.slice(0,60), color: cs.color, opacity: cs.opacity,
           rect: [Math.round(rect.left), Math.round(rect.top), Math.round(rect.width), Math.round(rect.height)] };
});
console.log(JSON.stringify(r, null, 2));
await b.close();
