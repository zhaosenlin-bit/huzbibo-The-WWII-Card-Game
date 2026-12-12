/* 修 CSS 乱码 + 补齐侧边栏/开箱/存档桥接接线 */
'use strict';
const fs = require('fs');
const path = require('path');
const SRC = path.join(__dirname, '..', 'src');

function edit(file, pairs) {
  const F = path.join(SRC, file);
  let t = fs.readFileSync(F, 'utf8');
  for (const [o, n, tag] of pairs) {
    if (!t.includes(o)) { console.log('MISS ' + file + ' :: ' + tag); continue; }
    t = t.replace(o, n); console.log('OK   ' + file + ' :: ' + tag);
  }
  fs.writeFileSync(F, t, 'utf8');
}

/* ---------- index.html ---------- */
edit('index.html', [
  ['.side-btn.on{background:linear-gradient(180deg,#3b4considered,#222a3a);border-color:var(--gold);color:var(--gold2)}',
   '.side-btn.on{background:linear-gradient(180deg,#3b4459,#222a3a);border-color:var(--gold);color:var(--gold2)}',
   'side-btn.on 渐变'],
  ['  .mb-crate{font-size:30px;color:#c9a martial}\n  .mb-crate{font-size:30px;color:#c9a24a}',
   '  .mb-crate{font-size:30px;color:#c9a24a}',
   'mb-crate 颜色'],
  [`  KARDS_META.onMenuAction = function (id) {
    if (id === 'play') { KARDS_META.openMeta('brawl'); }
    else if (id === 'collection') { KARDS_META.openMeta('collection'); }
    else if (id === 'shop') { KARDS_META.openMeta('shop'); }
    else if (id === 'missions') { KARDS_META.openMeta('missions'); }
    else if (id === 'crates') { KARDS_META.openMeta('crates'); }
  };`,
   `  window.KARDS_META_ACTION = function (id) {
    if (id === 'collection') KARDS_META.openMeta('collection');
    else if (id === 'shop') KARDS_META.openMeta('shop');
    else if (id === 'missions') KARDS_META.openMeta('missions');
    else if (id === 'crates') KARDS_META.openMeta('crates');
    else if (id === 'play') KARDS_META.openMeta('brawl');
  };`,
   '侧边栏动作路由'],
]);

/* ---------- ui-meta.js ---------- */
edit('ui-meta.js', [
  [`      b.onclick = function () { menuSel = it.id; renderMenu(); };`,
   `      b.onclick = function () {
        if (it.id === 'play') { menuSel = 'play'; renderMenu(); }
        else if (window.KARDS_META_ACTION) window.KARDS_META_ACTION(it.id);
      };`,
   '侧边栏点击路由'],
  [`      '<button class="btn primary crate-open"' + (s.packs ? '' : ' disabled') + '>开启一个</button>');`,
   `      '<button class="btn primary crate-open"' + (s.packs ? '' : ' disabled') + '>开启一个</button>');
    var openBtn = head.querySelector('.crate-open');
    if (openBtn) openBtn.onclick = function () { API.doOpenPack(); };`,
   '开箱按钮'],
]);

/* ---------- main.js：存档 IPC ---------- */
{
  const F = path.join(__dirname, '..', 'main.js');
  let t = fs.readFileSync(F, 'utf8');
  const rep = (o, n, tag) => {
    if (!t.includes(o)) { console.log('MISS main.js :: ' + tag); return; }
    t = t.replace(o, n); console.log('OK   main.js :: ' + tag);
  };
  rep(`const { app, BrowserWindow } = require('electron');
const path = require('path');`,
`const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

/* ---------- 存档：写在 userData/profile.json ---------- */
function profilePath() { return path.join(app.getPath('userData'), 'profile.json'); }
ipcMain.handle('profile:load', () => {
  try { return JSON.parse(fs.readFileSync(profilePath(), 'utf8')); }
  catch (e) { return null; }
});
ipcMain.handle('profile:save', (_e, data) => {
  try {
    fs.mkdirSync(path.dirname(profilePath()), { recursive: true });
    fs.writeFileSync(profilePath(), JSON.stringify(data), 'utf8');
    return true;
  } catch (e) { return false; }
});`, '存档 IPC');
  rep(`    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }`,
`    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, 'src', 'preload.js')
    }`, 'preload 路径');
  fs.writeFileSync(F, t, 'utf8');
}

/* ---------- preload.js ---------- */
{
  const F = path.join(SRC, 'preload.js');
  fs.writeFileSync(F, `// 存档桥接：渲染进程通过 contextBridge 读写 userData/profile.json
'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('KARDS_BRIDGE', {
  load: () => ipcRenderer.invoke('profile:load'),
  save: (data) => ipcRenderer.invoke('profile:save', data)
});
`, 'utf8');
  console.log('OK   preload.js :: 新建');
}

console.log('完成。');
