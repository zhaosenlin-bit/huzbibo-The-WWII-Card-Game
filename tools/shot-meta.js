/* 元游戏界面截图（自检用） */
'use strict';
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const OUT = path.join(__dirname, '..', 'tools', 'shots');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  await app.whenReady();
  const win = new BrowserWindow({ width: 1500, height: 950, show: false, backgroundColor: '#141821' });
  const errs = [];
  win.webContents.on('console-message', (_e, _l, msg) => {
    if (/Error|error|undefined/.test(msg)) errs.push(msg);
  });
  await win.loadFile(path.join(__dirname, '..', 'src', 'index.html'));
  await wait(1000);
  const js = c => win.webContents.executeJavaScript(c);
  const shot = async n => {
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(OUT, n + '.png'), img.toPNG());
    console.log('  📷 ' + n + '.png');
  };

  // 主菜单
  const menuVisible = await js('!document.getElementById("screen-menu").classList.contains("hidden")');
  console.log('  主菜单可见: ' + menuVisible);
  /* 布局断言：菜单必须真的占据视口顶部，而不是被挤到视口外 */
  const lay = await js(`(function(){
    var tb = document.getElementById('topbar');
    var sb = document.getElementById('sidenav');
    var st = document.getElementById('menustage');
    function r(e){ if(!e) return null; var b=e.getBoundingClientRect();
      return {t:Math.round(b.top),h:Math.round(b.height),w:Math.round(b.width)}; }
    return { topbar:r(tb), side:r(sb), stage:r(st), vh:innerHeight, vw:innerWidth };
  })()`);
  console.log('  布局: 顶栏 top=' + lay.topbar.t + ' h=' + lay.topbar.h +
              ' | 侧栏 top=' + lay.side.t + ' | 舞台 top=' + lay.stage.t +
              ' | 视口 ' + lay.vw + 'x' + lay.vh);
  console.log((lay.topbar.t === 0 && lay.topbar.h > 30 && lay.stage.h > 200)
    ? '  ✓ 菜单布局正常'
    : '  ✗ 菜单布局异常（可能被挤出视口）');

  const sideN = await js('document.querySelectorAll("#sidenav .side-btn").length');
  const tileN = await js('document.querySelectorAll("#menustage .mode-tile").length');
  const backN = await js('document.querySelectorAll("#menustage .cardback").length');
  console.log('  侧边栏 ' + sideN + ' 项 | 模式入口 ' + tileN + ' 个 | 卡背 ' + backN + ' 张');
  await shot('M1-menu');

  // 商店
  await js('document.querySelectorAll("#sidenav .side-btn")[2].click()');
  await wait(500);
  console.log('  商店商品: ' + await js('document.querySelectorAll("#metabody .shop-item").length'));
  await shot('M2-shop');

  // 任务
  await js('document.querySelectorAll("#sidenav .side-btn")[3].click()');
  await wait(400);
  console.log('  任务条数: ' + await js('document.querySelectorAll("#metabody .mission").length'));
  await shot('M3-missions');

  // 军需箱
  await js('document.querySelectorAll("#sidenav .side-btn")[4].click()');
  await wait(400);
  await shot('M4-crates');
  await js('document.querySelector(".crate-open").click()');
  await wait(1200);
  const pk = await js('document.querySelectorAll("#metabody .pk-card").length');
  console.log('  开箱得到 ' + pk + ' 张');
  await shot('M5-pack-open');

  // 卡牌收藏
  await js('document.querySelectorAll("#sidenav .side-btn")[1].click()');
  await wait(500);
  console.log('  收藏卡牌: ' + await js('document.querySelectorAll("#metabody .own-card").length'));
  await shot('M6-collection');

  console.log('\n  控制台错误: ' + (errs.length ? errs.slice(0, 4).join(' | ') : '无'));
  app.exit(0);
})();
