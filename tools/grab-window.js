/* 抓取指定窗口（PrintWindow，不需要窗口在前台）
   用法: node tools/grab-window.js <进程名关键字> <输出png> [宽 高] */
'use strict';
const { app, BrowserWindow, screen } = require('electron');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const KEY = process.argv[2] || 'KARDS';
const OUT = path.argv[3] || path.join(__dirname, '..', 'tools', 'shots', 'grab.png');
const W = Number(process.argv[4] || 0), H = Number(process.argv[5] || 0);

(async () => {
  await app.whenReady();
  const { desktopCapturer } = require('electron');
  const sources = await desktopCapturer.getSources({
    types: ['window'],
    thumbnailSize: { width: W || 1600, height: H || 1000 }
  });
  const hits = sources.filter(s => (s.name || '').indexOf(KEY) >= 0);
  if (!hits.length) {
    console.log('没找到窗口: ' + KEY);
    console.log('可用窗口:');
    sources.forEach(s => console.log('   ' + s.name));
    app.exit(1);
    return;
  }
  for (const h of hits) {
    const img = h.thumbnail;
    const png = img.toPNG();
    const name = OUT.replace(/\.png$/, '-' + h.name.replace(/[^\w一-龥]+/g, '_') + '.png');
    fs.writeFileSync(name, png);
    console.log('抓到: ' + h.name + '  ->  ' + name + '  (' + img.getSize().width + 'x' + img.getSize().height + ')');
  }
  app.exit(0);
})();
