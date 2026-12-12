// 存档桥接：渲染进程通过 contextBridge 读写 userData/profile.json
'use strict';
const { contextBridge, ipcRenderer } = require('electron');

/* 同步 IPC：profile.js 的 load/save 是同步 API，
   用 invoke（异步）会导致读档永远拿不到 Promise 对象。 */
contextBridge.exposeInMainWorld('KARDS_BRIDGE', {
  load: () => ipcRenderer.sendSync('profile:load'),
  save: (data) => ipcRenderer.sendSync('profile:save', data)
});
