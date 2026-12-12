/* 抓 UI 报错的堆栈 */
'use strict';
const { app, BrowserWindow } = require('electron');
const path = require('path');
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  await app.whenReady();
  const win = new BrowserWindow({ width: 1400, height: 900, show: false, backgroundColor: '#141821' });
  const errs = [];
  win.webContents.on('console-message', (_e, _l, msg, line, src) => {
    if (/Error|error|undefined/.test(msg)) errs.push(msg + '  @' + (src || '').split('/').pop() + ':' + line);
  });
  await win.loadFile(path.join(__dirname, '..', 'src', 'index.html'));
  await wait(900);
  const js = c => win.webContents.executeJavaScript(c);

  const probe = async (label, code) => {
    const r = await js(`(function(){
      try { ${code}; return 'ok'; }
      catch (e) { return 'ERR: ' + e.message + ' | ' + (e.stack||'').split('\\n').slice(0,3).join(' // '); }
    })()`);
    console.log('  ' + label.padEnd(22) + r);
    return r;
  };

  await js('document.getElementById("btn-vs").click()'); await wait(400);
  await probe('选 ally+axis', 'document.querySelector(\'.fpick[data-f="ally"]\').click(); document.querySelector(\'.fpick[data-f="axis"]\').click();');
  await wait(300);
  await probe('选 ussr+uk', 'document.querySelector(\'.fpick[data-f="ussr"]\').click(); document.querySelector(\'.fpick[data-f="uk"]\').click();');
  await wait(300);
  await probe('setupGo', 'document.getElementById("setupGo").click()');
  await wait(600);
  await probe('deckAuto#1', 'document.getElementById("deckAuto").click()');
  await wait(400);
  await probe('切到玩家2', 'document.querySelectorAll(".nation-tab")[1].click()');
  await wait(300);
  await probe('deckAuto#2', 'document.getElementById("deckAuto").click()');
  await wait(400);
  await probe('deckGo', 'document.getElementById("deckGo").click()');
  await wait(800);
  await probe('读状态', 'return KARDS.getState().G ? "G ok" : "G null"');

  console.log('\n--- 捕获的控制台错误 ---');
  errs.slice(0, 6).forEach(e => console.log('  ' + e));
  if (!errs.length) console.log('  (无)');
  app.exit(0);
})();
