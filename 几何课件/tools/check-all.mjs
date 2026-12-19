/* ============================================================
   串行验收全部课程（共用一个浏览器实例，省内存——这台机器只有 5.9GB）

   踩过的坑：无头软件渲染下，页面被 rAF 打满，Playwright 的真实点击等不到
   元素「稳定」就超时（真浏览器有 GPU 不会这样）。所以这里用 dispatchEvent
   直接派发点击，异步抛出的错误由 pageerror 捕获。
   ============================================================ */
import { chromium } from 'playwright';

const NAMES = process.argv.slice(2);
const browser = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
let bad = 0;

for (const name of NAMES) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 140)); });

  let info = {};
  try {
    await page.goto('file:///D:/my_know/游戏/逆反项目/几何课件/dist/' + name + '.html', { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(1200);

    /* --- 1. 所有按钮点一遍 --- */
    const syncErr = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll('button').forEach(b => {
        const label = ((b.textContent || '').trim() || b.id || '').slice(0, 12);
        if (label.includes('全屏') || label.includes('导出')) return;
        try { b.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
        catch (e) { out.push([label, String(e.message).slice(0, 120)]); }
      });
      return out;
    });
    await page.waitForTimeout(400);
    syncErr.forEach(([l, m]) => console.log('  ✗ [' + l + '] ' + m));

    /* --- 2. 下拉选项全试 --- */
    for (const s of await page.$$('select')) {
      const id = await s.evaluate(e => e.id);
      if (id === 'inkWidth') continue;
      const opts = await s.evaluate(e => Array.from(e.options).map(o => o.value));
      for (const o of opts) {
        const n = errs.length;
        // 不能用 selectOption：有些课点过「演示」后会留下永久 rAF 循环，
        // 软件渲染下页面假死，selectOption 等不到元素可交互就超时。
        await s.evaluate((el, v) => {
          el.value = v;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }, o).catch(() => { });
        await page.waitForTimeout(200);
        if (errs.length > n) console.log('  ✗ [下拉 ' + id + '=' + o + '] ' + errs[errs.length - 1]);
      }
    }

    /* --- 3. 滑杆扫一遍 --- */
    for (const r of await page.$$('input[type=range]')) {
      const id = await r.evaluate(e => e.id);
      const mn = await r.evaluate(e => parseFloat(e.min)), mx = await r.evaluate(e => parseFloat(e.max));
      for (const v of [mn, mx, (mn + mx) / 2]) {
        const n = errs.length;
        await r.evaluate((el, val) => { el.value = val; el.dispatchEvent(new Event('input', { bubbles: true })); }, v);
        await page.waitForTimeout(160);
        if (errs.length > n) console.log('  ✗ [滑杆 ' + id + '=' + v + '] ' + errs[errs.length - 1]);
      }
    }

    info = await page.evaluate(() => ({
      教具图: document.querySelectorAll('#figureBox svg *').length,
      推理步: document.querySelectorAll('#proofLines .proofStep').length,
      题目: document.querySelectorAll('#taskGrid > div').length,
      遮罩: document.querySelector('#canvasError') ? !document.querySelector('#canvasError').hidden : false
    }));
  } catch (e) {
    console.log('  ✗ 加载失败：' + e.message.split('\n')[0]);
    errs.push('加载失败');
  }

  const uniq = [...new Set(errs)];
  const ok = uniq.length === 0;
  if (!ok) bad++;
  console.log((ok ? '✅ ' : '❌ ') + name.padEnd(10) +
    ' 教具图 ' + String(info.教具图 || 0).padStart(3) +
    ' | 推理步 ' + String(info.推理步 || 0).padStart(2) +
    ' | 题目 ' + String(info.题目 || 0).padStart(2) +
    ' | 遮罩 ' + (info.遮罩 ? '有' : '无') +
    (ok ? '' : '  → ' + uniq.slice(0, 3).join(' ; ')));
  await page.close();
}

console.log(bad ? ('❌ ' + bad + ' 课有问题') : '✅ 全部通过');
await browser.close();
process.exit(bad ? 1 : 0);
