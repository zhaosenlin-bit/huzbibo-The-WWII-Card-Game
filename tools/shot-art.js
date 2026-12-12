/* 卡面美术快速截图（自检用） */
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
  await win.loadFile(path.join(__dirname, '..', 'src', 'index.html'));
  await wait(900);
  const js = c => win.webContents.executeJavaScript(c);
  const shot = async n => {
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(OUT, n + '.png'), img.toPNG());
    console.log('  📷 ' + n + '.png');
  };

  // 图鉴
  await js('document.getElementById("btn-lib").click()');
  await wait(500);
  const artN = await js('document.querySelectorAll("#libGrid .card .art").length');
  const cardN = await js('document.querySelectorAll("#libGrid .card").length');
  console.log('  图鉴卡牌 ' + cardN + ' 张，带画面 ' + artN + ' 张');
  await shot('A-library-art');

  // 选中一张看详情
  await js('document.querySelector("#libGrid .card").click()');
  await wait(300);
  await shot('B-library-detail');

  // 对局
  await js('document.getElementById("libBack").click()'); await wait(300);
  await js('document.getElementById("btn-vsai").click()'); await wait(400);
  await js('document.querySelector(\'.fpick[data-f="ussr"]\').click()'); await wait(200);
  await js('document.querySelector(\'.fpick[data-f="uk"]\').click()'); await wait(200);
  await js('document.getElementById("setupGo").click()'); await wait(500);
  await shot('C-deck-art');
  await js('document.getElementById("deckAuto").click()'); await wait(500);
  await js('document.getElementById("deckGo").click()'); await wait(800);
  const battleArt = await js('document.querySelectorAll("#hand1 .card .art").length');
  console.log('  战场手牌带画面 ' + battleArt + ' 张');
  await shot('D-battle-art');

  // 悬停 3D 效果
  await js('document.querySelector("#hand1 .card").dispatchEvent(new MouseEvent("mouseover", {bubbles:true}))');
  await wait(300);
  await shot('E-battle-hover');

  console.log('\n  完成');
  app.exit(0);
})();
