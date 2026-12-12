/* 补：冒烟测试断言菜单「真的布局出来了」（白屏也骗得过 hidden 检查） */
'use strict';
const fs = require('fs');
const path = require('path');

/* ---------- shot-meta.js：加布局断言 ---------- */
{
  const F = path.join(__dirname, 'shot-meta.js');
  let t = fs.readFileSync(F, 'utf8');
  const old = `  const sideN = await js('document.querySelectorAll("#sidenav .side-btn").length');`;
  const neu = `  /* 布局断言：菜单必须真的占据视口顶部，而不是被挤到视口外 */
  const lay = await js(\`(function(){
    var tb = document.getElementById('topbar');
    var sb = document.getElementById('sidenav');
    var st = document.getElementById('menustage');
    function r(e){ if(!e) return null; var b=e.getBoundingClientRect();
      return {t:Math.round(b.top),h:Math.round(b.height),w:Math.round(b.width)}; }
    return { topbar:r(tb), side:r(sb), stage:r(st), vh:innerHeight, vw:innerWidth };
  })()\`);
  console.log('  布局: 顶栏 top=' + lay.topbar.t + ' h=' + lay.topbar.h +
              ' | 侧栏 top=' + lay.side.t + ' | 舞台 top=' + lay.stage.t +
              ' | 视口 ' + lay.vw + 'x' + lay.vh);
  console.log((lay.topbar.t === 0 && lay.topbar.h > 30 && lay.stage.h > 200)
    ? '  ✓ 菜单布局正常'
    : '  ✗ 菜单布局异常（可能被挤出视口）');

  const sideN = await js('document.querySelectorAll("#sidenav .side-btn").length');`;
  if (t.includes(old)) { t = t.replace(old, neu); fs.writeFileSync(F, t, 'utf8'); console.log('OK shot-meta 布局断言'); }
  else console.log('MISS shot-meta');
}

/* ---------- smoke.js：同样的断言 ---------- */
{
  const F = path.join(__dirname, 'smoke.js');
  let t = fs.readFileSync(F, 'utf8');
  const old = `  check('主菜单可见', await js('!document.getElementById("screen-menu").classList.contains("hidden")'));`;
  const neu = `  check('主菜单可见', await js('!document.getElementById("screen-menu").classList.contains("hidden")'));
  /* 白屏防线：菜单必须真的布局在视口顶部 */
  const lay = await js(\`(function(){
    var tb=document.getElementById('topbar'), st=document.getElementById('menustage');
    function r(e){ if(!e) return {t:0,h:0}; var b=e.getBoundingClientRect(); return {t:Math.round(b.top),h:Math.round(b.height)}; }
    return { tb:r(tb), st:r(st), vh:innerHeight };
  })()\`);
  check('主菜单已布局（顶栏在顶部且有高度）', lay.tb.t === 0 && lay.tb.h > 30, JSON.stringify(lay));
  check('舞台区有高度', lay.st.h > 150, JSON.stringify(lay));`;
  if (t.includes(old)) { t = t.replace(old, neu); fs.writeFileSync(F, t, 'utf8'); console.log('OK smoke 布局断言'); }
  else console.log('MISS smoke');
}
console.log('完成。');
