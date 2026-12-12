// KARDS Mini - Electron main process
// Loads the static frontend in src/index.html.
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

/* ---------- 存档：写在 userData/profile.json ---------- */
function profilePath() { return path.join(app.getPath('userData'), 'profile.json'); }
ipcMain.on('profile:load', (e) => {
  try { e.returnValue = JSON.parse(fs.readFileSync(profilePath(), 'utf8')); }
  catch (err) { e.returnValue = null; }
});
ipcMain.on('profile:save', (e, data) => {
  try {
    fs.mkdirSync(path.dirname(profilePath()), { recursive: true });
    fs.writeFileSync(profilePath(), JSON.stringify(data), 'utf8');
    e.returnValue = true;
  } catch (err) { e.returnValue = false; }
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1240,
    height: 880,
    minWidth: 900,
    minHeight: 600,
    title: 'KARDS Mini',
    icon: path.join(__dirname, 'build', 'icon.ico'),
    backgroundColor: '#1a1f2c',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, 'src', 'preload.js')
    }
  });

  win.setMenuBarVisibility(false);

  /* 渲染进程日志（诊断白屏等问题用） */
  const LOG = path.join(app.getPath('userData'), 'renderer.log');
  try { fs.writeFileSync(LOG, '--- launch ' + new Date().toISOString() + ' ---\n'); } catch (e) {}
  win.webContents.on('console-message', (_e, _lvl, msg, line, src) => {
    try { fs.appendFileSync(LOG, '[' + new Date().toISOString() + '] ' + msg + '  @' + String(src).split('/').pop() + ':' + line + '\n'); } catch (e) {}
  });
  win.webContents.on('render-process-gone', (_e, d) => {
    try { fs.appendFileSync(LOG, 'RENDER-GONE ' + JSON.stringify(d) + '\n'); } catch (e) {}
  });
  win.webContents.on('preload-error', (_e, p, err) => {
    try { fs.appendFileSync(LOG, 'PRELOAD-ERROR ' + p + ' ' + err + '\n'); } catch (e) {}
  });
  win.webContents.on('did-fail-load', (_e, code, desc, url) => {
    try { fs.appendFileSync(LOG, 'DID-FAIL-LOAD ' + code + ' ' + desc + ' ' + url + '\n'); } catch (e) {}
  });

  win.loadFile(path.join(__dirname, 'src', 'index.html'));
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
