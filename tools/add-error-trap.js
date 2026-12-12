/* 在页面最前面装全局错误处理，把报错写进窗口标题（抓屏可见）+ 写日志文件 */
'use strict';
const fs = require('fs');
const path = require('path');

// 1) index.html：在 <head> 最前面插入错误捕获脚本
{
  const F = path.join(__dirname, '..', 'src', 'index.html');
  let t = fs.readFileSync(F, 'utf8');
  if (t.includes('__kardsErrTrap')) { console.log('已存在错误捕获，跳过'); }
  else {
    const trap = `<meta charset="utf-8">
<script>
/* 早期错误捕获：把报错写进标题和 localStorage，便于诊断 */
window.__kardsErrTrap = [];
function __kardsTrap(msg) {
  try {
    window.__kardsErrTrap.push(String(msg));
    document.title = 'ERR: ' + String(msg).slice(0, 120);
    try { localStorage.setItem('kards.lastError', String(msg)); } catch (e) {}
  } catch (e) {}
}
window.addEventListener('error', function (e) {
  __kardsTrap((e.message || e.error) + ' @ ' + String(e.filename || '').split('/').pop() + ':' + e.lineno);
}, true);
window.addEventListener('unhandledrejection', function (e) {
  __kardsTrap('unhandled rejection: ' + (e.reason && (e.reason.message || e.reason)));
});
</script>`;
    const m = t.match(/<meta charset="utf-8">/);
    if (m) { t = t.replace(m[0], trap); fs.writeFileSync(F, t, 'utf8'); console.log('OK 错误捕获已插入'); }
    else console.log('MISS meta charset');
  }
}

// 2) main.js：把渲染进程日志写到文件
{
  const F = path.join(__dirname, '..', 'main.js');
  let t = fs.readFileSync(F, 'utf8');
  if (t.includes('renderer.log')) { console.log('main.js 日志已存在'); }
  else {
    const old = `  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, 'src', 'index.html'));`;
    const neu = `  win.setMenuBarVisibility(false);

  /* 渲染进程日志（诊断白屏等问题用） */
  const LOG = path.join(app.getPath('userData'), 'renderer.log');
  try { fs.writeFileSync(LOG, '--- launch ' + new Date().toISOString() + ' ---\\n'); } catch (e) {}
  win.webContents.on('console-message', (_e, _lvl, msg, line, src) => {
    try { fs.appendFileSync(LOG, '[' + new Date().toISOString() + '] ' + msg + '  @' + String(src).split('/').pop() + ':' + line + '\\n'); } catch (e) {}
  });
  win.webContents.on('render-process-gone', (_e, d) => {
    try { fs.appendFileSync(LOG, 'RENDER-GONE ' + JSON.stringify(d) + '\\n'); } catch (e) {}
  });
  win.webContents.on('preload-error', (_e, p, err) => {
    try { fs.appendFileSync(LOG, 'PRELOAD-ERROR ' + p + ' ' + err + '\\n'); } catch (e) {}
  });
  win.webContents.on('did-fail-load', (_e, code, desc, url) => {
    try { fs.appendFileSync(LOG, 'DID-FAIL-LOAD ' + code + ' ' + desc + ' ' + url + '\\n'); } catch (e) {}
  });

  win.loadFile(path.join(__dirname, 'src', 'index.html'));`;
    if (t.includes(old)) { t = t.replace(old, neu); fs.writeFileSync(F, t, 'utf8'); console.log('OK main.js 日志'); }
    else console.log('MISS main.js');
  }
}
console.log('完成。');
