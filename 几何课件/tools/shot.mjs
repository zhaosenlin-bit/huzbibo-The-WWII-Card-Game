/* ============================================================
   shot.mjs — 给某门课按指定参数截几张图，方便肉眼验收
   用法:
     node tools/shot.mjs loc-1305 "task=perp,step=4" "task=bisect,step=4"
   产物: shots/<id>-<n>.png（整页）
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const OUT = path.join(ROOT, 'shots');
fs.mkdirSync(OUT, { recursive: true });

const id = process.argv[2];
const specs = process.argv.slice(3);
if (!id) { console.error('用法: node tools/shot.mjs <courseId> ["k=v,k=v" ...]'); process.exit(1); }

const browser = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const page = await browser.newPage({ viewport: { width: 1500, height: 940 }, deviceScaleFactor: 1.4 });
const url = /^https?:\/\//.test(id) ? id : 'file:///' + path.join(ROOT, 'dist', id + '.html').replace(/\\/g, '/');
await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(1600);

let i = 0;
for (const spec of specs) {
  i++;
  const kv = {};
  for (const pair of spec.split(',')) {
    const [k, v] = pair.split('=');
    if (k) kv[k.trim()] = (v || '').trim();
  }
  await page.evaluate((kv) => {
    for (const [k, v] of Object.entries(kv)) {
      const el = document.querySelector('#p_' + k);
      if (!el) continue;
      el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, kv);
  // reveal=N：点 N 次「揭示」，让推理链和场景同步推进
  const rv = kv.reveal ? parseInt(kv.reveal, 10) : 0;
  for (let n = 0; n < rv; n++) {
    await page.evaluate(() => {
      const b = document.querySelector('#revealBtn');
      if (b) b.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    await page.waitForTimeout(160);
  }
  // panel=question|proof|params|tools：先切到对应面板再截图
  if (kv.panel) {
    await page.evaluate(p => {
      const b = document.querySelector('[data-panel="' + p + '"]');
      if (b) b.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }, kv.panel);
    await page.waitForTimeout(600);
  }
  // fill=xxx：往第一个填空框里填答案并提交（看判分反馈用）
  if (kv.fill != null) {
    await page.evaluate(v => {
      const inp = document.querySelector('.taskInput');
      if (!inp) return;
      inp.value = v;
      const btn = inp.parentElement.querySelector('.taskSubmit');
      if (btn) btn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }, kv.fill);
    await page.waitForTimeout(500);
  }
  // scroll=bottom|top：把侧面板滚到底（看最后的题目用）
  if (kv.scroll) {
    await page.evaluate(mode => {
      // 从题目区往上找第一个能滚的祖先
      let anchor = document.querySelector('.taskGrid') || document.querySelector('.sidePanel');
      let best = null;
      while (anchor) {
        if (anchor.scrollHeight > anchor.clientHeight + 20) { best = anchor; break; }
        anchor = anchor.parentElement;
      }
      if (best) best.scrollTop = (mode === 'bottom') ? best.scrollHeight : 0;
    }, kv.scroll);
    await page.waitForTimeout(400);
  }
  await page.waitForTimeout(700);
  const safe = id.replace(/^https?:\/\//, '').replace(/[^A-Za-z0-9._-]+/g, '_');
  const file = path.join(OUT, safe + '-' + i + '.png');
  await page.screenshot({ path: file });
  console.log('  ' + file + '   [' + spec + ']');
}

await browser.close();
