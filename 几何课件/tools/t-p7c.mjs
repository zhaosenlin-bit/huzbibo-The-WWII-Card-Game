import { chromium } from 'playwright';
const b = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('pageerror', e => console.log('  ERR', e.message, '||', (e.stack||'').split('\n')[1]));
await p.goto('file:///D:/my_know/游戏/逆反项目/几何课件/dist/afe-1207.html', { waitUntil: 'load' });
await p.waitForTimeout(1500);
const count = () => p.evaluate(() => document.querySelectorAll('#proofLines .proofStep').length);
console.log('初始', await count());
for (const v of ['SSS','SAS','ASA','AAS','HL','SSA']) {
  await p.evaluate(val => { const s = document.querySelector('#p_crit'); s.value = val;
    s.dispatchEvent(new Event('input', {bubbles:true})); s.dispatchEvent(new Event('change', {bubbles:true})); }, v);
  await p.waitForTimeout(250);
  console.log('切到', v, '→ 步数', await count(), '| tri1', await p.evaluate(()=> window.__scene.debugState ? JSON.stringify(window.__scene.debugState()).slice(0,60) : '?'));
}
await b.close();
