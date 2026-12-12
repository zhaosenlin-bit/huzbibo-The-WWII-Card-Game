/* 覆盖旧的 #screen-menu 布局规则（ID 选择器，必须放在样式表最后） */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, '..', 'src', 'index.html');
let t = fs.readFileSync(F, 'utf8');

const css = `
  /* ===== 主菜单布局覆盖（必须在最后，压过旧的 #screen-menu 规则） ===== */
  #screen-menu{position:fixed;inset:0;display:flex;flex-direction:column;
    align-items:stretch;justify-content:flex-start;gap:0;
    background:radial-gradient(1400px 820px at 45% 16%,#2e2b22 0%,#15171c 72%)}
  #screen-menu .menu-body{flex:1;display:flex;min-height:0;
    background:radial-gradient(1100px 700px at 42% 30%,rgba(255,240,200,.05),transparent 70%)}
  #screen-menu .topbar{width:100%}
  #screen-menu .sidenav{width:132px}
  #screen-menu .menustage{flex:1;min-width:0}
`;

const marker = '</style>';
const i = t.lastIndexOf(marker);
if (i < 0) { console.log('MISS </style>'); process.exit(1); }
if (t.includes('主菜单布局覆盖')) { console.log('已存在，跳过'); process.exit(0); }
t = t.slice(0, i) + css + '\n' + t.slice(i);
fs.writeFileSync(F, t, 'utf8');
console.log('OK 主菜单布局覆盖已插入');
