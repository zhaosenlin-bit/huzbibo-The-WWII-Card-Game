/* 多尺寸渲染复现：找出哪个尺寸下菜单跑出视口 */
'use strict';
const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const OUT = path.join(__dirname, '..', 'tools', 'shots');
const wait = ms => new Promise(r => setTimeout(r, ms));

const SIZES = [
  { w: 1240, h: 880, tag: 'default' },
  { w: 1500, h: 975, tag: 'user' },
  { w: 1920, h: 1040, tag: 'wide' },
  { w: 1024, h: 700, tag: 'small' }
];

(async () => {
  await app.whenReady();
  for (const s of SIZES) {
    const win = new BrowserWindow({ width: s.w, height: s.h, show: false, backgroundColor: '#141821' });
    await win.loadFile(path.join(__dirname, '..', 'src', 'index.html'));
    await wait(900);
    const js = c => win.webContents.executeJavaScript(c);
    const r = await js(`(function(){
      var men = document.getElementById('screen-menu');
      var tb  = document.getElementById('topbar');
      var sb  = document.getElementById('sidenav');
      var st  = document.getElementById('menustage');
      function rect(e){ if(!e) return null; var b=e.getBoundingClientRect();
        return {t:Math.round(b.top),l:Math.round(b.left),w:Math.round(b.width),h:Math.round(b.height)}; }
      return {
        win: [innerWidth, innerHeight],
        menu: rect(men), topbar: rect(tb), sidenav: rect(sb), stage: rect(st),
        menuVisible: men ? getComputedStyle(men).display : null,
        stageChildren: st ? st.children.length : 0,
        backCount: document.querySelectorAll('#menustage .cardback').length,
        sideCount: document.querySelectorAll('#sidenav .side-btn').length,
        tileCount: document.querySelectorAll('#menustage .mode-tile').length,
        topbarSegs: document.querySelectorAll('#topbar .tb-seg').length
      };
    })()`);
    console.log('[' + s.tag + ' ' + s.w + 'x' + s.h + '] ' + JSON.stringify(r));
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(OUT, 'SIZE-' + s.tag + '.png'), img.toPNG());
    win.destroy();
    await wait(600);
  }
  app.exit(0);
})();
