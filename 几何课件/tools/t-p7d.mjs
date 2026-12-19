import { chromium } from 'playwright';
const b = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('pageerror', e => console.log('  ERR', e.message));
await p.goto('file:///D:/my_know/游戏/逆反项目/几何课件/dist/afe-1207.html', { waitUntil: 'load' });
await p.waitForTimeout(1500);
const count = () => p.evaluate(() => document.querySelectorAll('#proofLines .proofStep').length);
console.log('载入后:', await count());
// 阶段1：一次性点完全部按钮
await p.evaluate(() => { document.querySelectorAll('button').forEach(b => {
  const l = ((b.textContent||'').trim()||b.id||'');
  if (l.includes('全屏')||l.includes('导出')) return;
  b.dispatchEvent(new MouseEvent('click',{bubbles:true}));
}); });
await p.waitForTimeout(400);
console.log('点完全部按钮后:', await count());
// 阶段2：下拉
for (const o of ['SSS','SAS','ASA','AAS','HL','SSA']) {
  await p.evaluate(v => { const s=document.querySelector('#p_crit'); s.value=v;
    s.dispatchEvent(new Event('input',{bubbles:true})); s.dispatchEvent(new Event('change',{bubbles:true})); }, o);
  await p.waitForTimeout(200);
  console.log('  下拉', o, '→', await count());
}
// 阶段3：滑杆
for (const id of ['#p_angA','#p_angB','#p_sideC']) {
  const r = await p.$(id);
  if (!r) continue;
  for (const v of [20,120,70]) {
    await r.evaluate((el,val)=>{ el.value=val; el.dispatchEvent(new Event('input',{bubbles:true})); }, v);
    await p.waitForTimeout(180);
    console.log('  滑杆', id, v, '→', await count());
  }
}
await b.close();
