import { chromium } from 'playwright';
const b = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
await p.goto('file:///D:/my_know/游戏/逆反项目/几何课件/dist/afe-1207.html', { waitUntil: 'load' });
await p.waitForTimeout(1500);
const btns = await p.$$('button');
for (let i = 0; i < btns.length; i++) {
  const label = await btns[i].evaluate(e => ((e.textContent||'').trim()||e.id||'').slice(0,12));
  const t0 = Date.now();
  let done = false;
  const to = setTimeout(()=>{ if(!done) console.log('  ⏱ 卡在 [' + label + ']'); }, 6000);
  try { await btns[i].click({ timeout: 5000, force: true }); } catch(e) { console.log('  ✗ 点不到 [' + label + ']'); }
  done = true; clearTimeout(to);
  const dt = Date.now() - t0;
  if (dt > 1500) console.log('  慢 [' + label + '] ' + dt + 'ms');
}
console.log('按钮点完');
await b.close();
