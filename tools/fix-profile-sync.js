/* 修：存档桥接改同步 IPC（profile.js 是同步 API，invoke 返回 Promise 导致读档永远失败） */
'use strict';
const fs = require('fs');
const path = require('path');
const SRC = path.join(__dirname, '..', 'src');

/* ---------- preload.js：invoke -> sendSync ---------- */
{
  const F = path.join(SRC, 'preload.js');
  let t = fs.readFileSync(F, 'utf8');
  const old = `contextBridge.exposeInMainWorld('KARDS_BRIDGE', {
  load: () => ipcRenderer.invoke('profile:load'),
  save: (data) => ipcRenderer.invoke('profile:save', data)
});`;
  const neu = `/* 同步 IPC：profile.js 的 load/save 是同步 API，
   用 invoke（异步）会导致读档永远拿不到 Promise 对象。 */
contextBridge.exposeInMainWorld('KARDS_BRIDGE', {
  load: () => ipcRenderer.sendSync('profile:load'),
  save: (data) => ipcRenderer.sendSync('profile:save', data)
});`;
  if (t.includes(old)) { t = t.replace(old, neu); fs.writeFileSync(F, t, 'utf8'); console.log('OK preload 改同步'); }
  else console.log('MISS preload');
}

/* ---------- main.js：handle -> on + returnValue ---------- */
{
  const F = path.join(__dirname, '..', 'main.js');
  let t = fs.readFileSync(F, 'utf8');
  const old = `ipcMain.handle('profile:load', () => {
  try { return JSON.parse(fs.readFileSync(profilePath(), 'utf8')); }
  catch (e) { return null; }
});
ipcMain.handle('profile:save', (_e, data) => {
  try {
    fs.mkdirSync(path.dirname(profilePath()), { recursive: true });
    fs.writeFileSync(profilePath(), JSON.stringify(data), 'utf8');
    return true;
  } catch (e) { return false; }
});`;
  const neu = `ipcMain.on('profile:load', (e) => {
  try { e.returnValue = JSON.parse(fs.readFileSync(profilePath(), 'utf8')); }
  catch (err) { e.returnValue = null; }
});
ipcMain.on('profile:save', (e, data) => {
  try {
    fs.mkdirSync(path.dirname(profilePath()), { recursive: true });
    fs.writeFileSync(profilePath(), JSON.stringify(data), 'utf8');
    e.returnValue = true;
  } catch (err) { e.returnValue = false; }
});`;
  if (t.includes(old)) { t = t.replace(old, neu); fs.writeFileSync(F, t, 'utf8'); console.log('OK main.js 改同步'); }
  else console.log('MISS main.js');
}
console.log('完成。');
