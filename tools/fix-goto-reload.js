/* 去掉 gotoGame 里的 location.reload()（销毁执行上下文导致竞态） */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, 'smoke.js');
let t = fs.readFileSync(F, 'utf8');

const old = `  async function gotoGame(natA, natB) {
    await js('location.reload()');
    await wait(900);
    await js('document.getElementById("btn-vsai").click()');`;
const neu = `  async function gotoGame(natA, natB) {
    /* 不做 location.reload()：它会销毁执行上下文，导致后续 js() 竞态。
       点入口按钮本身就会重置 setupPick / deckPicks */
    await wait(150);
    await js('document.getElementById("btn-vsai").click()');`;

if (!t.includes(old)) { console.log('MISS'); process.exit(1); }
t = t.replace(old, neu);
fs.writeFileSync(F, t, 'utf8');
console.log('OK 去掉 gotoGame 内的 reload');
