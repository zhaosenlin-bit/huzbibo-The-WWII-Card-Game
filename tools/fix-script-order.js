/* 修脚本加载顺序 + 主菜单初始可见 */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, '..', 'src', 'index.html');
let t = fs.readFileSync(F, 'utf8');
const rep = (o, n, tag) => {
  if (!t.includes(o)) { console.log('MISS ' + tag); return; }
  t = t.replace(o, n); console.log('OK   ' + tag);
};

/* 1) 顺序：game.js 必须最先（它定义 window.KARDS） */
rep(
`<script src="nations.js"></script>
<script src="art.js"></script>
<script src="profile.js"></script>
<script src="ui-meta.js"></script>
<script src="game.js"></script>`,
`<script src="game.js"></script>
<script src="nations.js"></script>
<script src="art.js"></script>
<script src="profile.js"></script>
<script src="ui-meta.js"></script>`,
'脚本加载顺序');

/* 2) 主菜单初始可见 */
rep('<div id="screen-menu" class="page hidden">', '<div id="screen-menu" class="page">', '主菜单初始可见');

fs.writeFileSync(F, t, 'utf8');
console.log('完成。');
