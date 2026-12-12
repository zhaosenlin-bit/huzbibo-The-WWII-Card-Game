/* 补：顶栏加「卡牌图鉴 / 规则说明」入口 + 接线加 null 保护 */
'use strict';
const fs = require('fs');
const path = require('path');
const SRC = path.join(__dirname, '..', 'src');

/* ---------- ui-meta.js：顶栏右侧加两个入口 ---------- */
{
  const F = path.join(SRC, 'ui-meta.js');
  let t = fs.readFileSync(F, 'utf8');
  const old = "    bar.appendChild(seg('tb-right', '<span class=\"tb-ic ic-gear\"></span>'));";
  const neu = `    var right = seg('tb-right', '');
    var mkMini = function (label, fn) {
      var b = mk('button', 'tb-mini', label);
      b.onclick = fn;
      right.appendChild(b);
    };
    mkMini('卡牌图鉴', function () { if (window.KARDS_GO_LIB) window.KARDS_GO_LIB(); });
    mkMini('规则说明', function () { if (window.KARDS_GO_HELP) window.KARDS_GO_HELP(); });
    right.appendChild(mk('span', 'tb-ic ic-gear'));
    bar.appendChild(right);`;
  if (t.includes(old)) { t = t.replace(old, neu); console.log('OK 顶栏入口'); }
  else console.log('MISS 顶栏入口');
  fs.writeFileSync(F, t, 'utf8');
}

/* ---------- index.html：接线 + 样式 ---------- */
{
  const F = path.join(SRC, 'index.html');
  let t = fs.readFileSync(F, 'utf8');
  const rep = (o, n, tag) => {
    if (!t.includes(o)) { console.log('MISS ' + tag); return; }
    t = t.replace(o, n); console.log('OK   ' + tag);
  };

  rep(`  $('metaBack').onclick = function () { go('menu'); KARDS_META.renderMenu(); };
  $('btn-lib').onclick = function () { go('lib'); renderLib(); };
  $('btn-help').onclick = function () { go('help'); };`,
`  $('metaBack').onclick = function () { go('menu'); KARDS_META.renderMenu(); };
  window.KARDS_GO_LIB = function () { go('lib'); renderLib(); };
  window.KARDS_GO_HELP = function () { go('help'); };`,
'接线改走顶栏入口');

  rep(`  .tb-right{margin-left:auto;border-right:none;border-left:1px solid rgba(255,255,255,.07)}`,
`  .tb-right{margin-left:auto;border-right:none;border-left:1px solid rgba(255,255,255,.07);gap:6px}
  .tb-mini{background:rgba(255,255,255,.05);border:1px solid #3d4658;color:#c3cbdb;
    padding:6px 13px;border-radius:5px;font-size:12.5px;letter-spacing:1px}
  .tb-mini:hover{background:rgba(255,255,255,.1);border-color:var(--gold);color:var(--gold2)}`,
'tb-mini 样式');

  fs.writeFileSync(F, t, 'utf8');
}
console.log('完成。');
