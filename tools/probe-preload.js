/* 模拟打包版环境：启用 preload + sandbox，定位白屏原因 */
'use strict';
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  await app.whenReady();
  // 复刻 main.js 的 IPC
  ipcMain.handle('profile:load', () => {
    try { return JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'profile.json'), 'utf8')); }
    catch (e) { return null; }
  });
  ipcMain.handle('profile:save', (_e, d) => {
    try {
      fs.mkdirSync(path.join(app.getPath('userData')), { recursive: true });
      fs.writeFileSync(path.join(app.getPath('userData'), 'profile.json'), JSON.stringify(d), 'utf8');
      return true;
    } catch (e) { return false; }
  });

  const PRELOAD = path.join(__dirname, '..', 'dist', 'win-unpacked', 'resources', 'app.asar', 'src', 'preload.js');
  console.log('preload 存在: ' + fs.existsSync(PRELOAD));

  for (const usePreload of [true]) {
    const win = new BrowserWindow({
      width: 1240, height: 880, show: false, backgroundColor: '#141821',
      webPreferences: {
        contextIsolation: true, nodeIntegration: false, sandbox: true,
        preload: usePreload ? path.join(__dirname, '..', 'dist', 'win-unpacked', 'resources', 'app.asar', 'src', 'preload.js') : undefined
      }
    });
    const logs = [];
    win.webContents.on('console-message', (_e, _l, msg, line, src) => {
      logs.push(msg + ' @' + String(src).split('/').pop() + ':' + line);
    });
    win.webContents.on('render-process-gone', (_e, d) => logs.push('RENDER-GONE ' + JSON.stringify(d)));
    win.webContents.on('preload-error', (_e, p, err) => logs.push('PRELOAD-ERROR ' + p + ' ' + err));

    await win.loadFile(path.join(__dirname, '..', 'dist', 'win-unpacked', 'resources', 'app.asar', 'src', 'index.html'));
    await wait(1200);
    const js = c => win.webContents.executeJavaScript(c);
    const state = await js(`(function(){
      var m = document.getElementById('screen-menu');
      var tb = document.getElementById('topbar');
      return {
        hasKARDS: typeof KARDS !== 'undefined',
        cards: (typeof KARDS!=='undefined') ? KARDS.CARDS.length : -1,
        hasBridge: typeof KARDS_BRIDGE !== 'undefined',
        hasMeta: typeof KARDS_META !== 'undefined',
        menuHidden: m ? m.classList.contains('hidden') : null,
        menuH: m ? Math.round(m.getBoundingClientRect().height) : null,
        topbarKids: tb ? tb.children.length : null,
        sideBtns: document.querySelectorAll('#sidenav .side-btn').length,
        backs: document.querySelectorAll('#menustage .cardback').length,
        bodyText: document.body.innerText.slice(0, 60)
      };
    })()`);
    console.log('\n=== preload ' + (usePreload ? '开启' : '关闭') + ' ===');
    console.log(JSON.stringify(state));
    if (logs.length) { console.log('日志:'); logs.slice(0, 6).forEach(l => console.log('   ' + l)); }
    else console.log('日志: 无');
    win.destroy();
    await wait(400);
  }
  app.exit(0);
})();
