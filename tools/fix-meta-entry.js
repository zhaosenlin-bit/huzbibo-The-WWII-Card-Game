/* 保留原有入口 + 对战结算发奖 */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, '..', 'src', 'ui-meta.js');
let t = fs.readFileSync(F, 'utf8');
const rep = (o, n, tag) => {
  if (!t.includes(o)) { console.log('MISS ' + tag); return; }
  t = t.replace(o, n); console.log('OK   ' + tag);
};

/* 右侧模式入口：保留双人对战 / 人机对战 + 新增锦标赛 / 卡包 */
rep(
`      /* 右侧模式入口 */
      var right = el('div', 'menu-right');
      var brawl = el('button', 'mode-tile brawl',
        '<div class="tile-art">✦</div><div class="tile-txt">乱斗锦标赛</div>');
      brawl.onclick = function () { openMeta('brawl'); };
      right.appendChild(brawl);

      var pack = el('button', 'mode-tile pack',
        '<div class="tile-art">▣</div><div class="tile-txt">打开卡包</div>');
      pack.onclick = function () { openMeta('crates'); };
      right.appendChild(pack);
      stage.appendChild(right);`,
`      /* 右侧模式入口 —— 原有对战入口保留 */
      var right = el('div', 'menu-right');
      var mkTile = function (cls, art, txt, fn) {
        var b = el('button', 'mode-tile ' + cls,
          '<div class="tile-art">' + art + '</div><div class="tile-txt">' + txt + '</div>');
        b.onclick = fn;
        right.appendChild(b);
      };
      mkTile('vs', '▶', '双人对战', function () { startBattle(false); });
      mkTile('ai', '⚔', '人机对战', function () { startBattle(true); });
      mkTile('brawl', '✦', '乱斗锦标赛', function () { openMeta('brawl'); });
      mkTile('pack', '▣', '打开卡包', function () { openMeta('crates'); });
      stage.appendChild(right);`,
'保留对战入口');

/* startBattle 桥：交给 index.html 的 KARDS_META_ACTION 处理 */
rep(
`  /* ---------------- 对外接口 ---------------- */`,
`  /* 启动对战（由 index.html 注入的实现） */
  function startBattle(ai, tier) {
    if (window.KARDS_START_BATTLE) window.KARDS_START_BATTLE(ai, tier);
  }

  /* ---------------- 对外接口 ---------------- */`,
'startBattle 桥');

fs.writeFileSync(F, t, 'utf8');

/* ---------- index.html：注入 startBattle 实现 + 结算发奖 ---------- */
{
  const G = path.join(__dirname, '..', 'src', 'index.html');
  let u = fs.readFileSync(G, 'utf8');
  const rep2 = (o, n, tag) => {
    if (!u.includes(o)) { console.log('MISS index.html :: ' + tag); return; }
    u = u.replace(o, n); console.log('OK   index.html :: ' + tag);
  };

  rep2(
`  window.KARDS_META_ACTION = function (id) {`,
`  window.KARDS_START_BATTLE = function (ai, tier) {
    vsAI = ai; setupPick = [[], []]; setupTurn = 0;
    window.KARDS_BRAWL = tier || null;
    go('setup'); renderSetup();
  };
  window.KARDS_META_ACTION = function (id) {`,
'startBattle 实现');

  /* 对战结束 -> 结算奖励 */
  rep2(
`    else if (ev.type === 'over') {
      setTimeout(function () {`,
`    else if (ev.type === 'over') {
      /* 结算：发放星章 / 经验 / 军需箱 */
      try {
        var win = ev.winner === 0;
        var rs = KARDS_META.settle({
          win: win, dmg: 0, cardsPlayed: 0, itemsUsed: 0,
          brawl: !!(window.KARDS_BRAWL && window.KARDS_BRAWL.tier)
        });
        var rw = rs.reward || {};
        var parts = [];
        if (rw.coins) parts.push(rw.coins + ' 星章');
        if (rw.gems) parts.push(rw.gems + ' 钻石');
        if (rw.packs) parts.push(rw.packs + ' 个军需箱');
        if (parts.length) KARDS_META.toast('胜利奖励：' + parts.join('、'));
      } catch (e) { console.log('结算失败', e); }
      setTimeout(function () {`,
'结算发奖');

  fs.writeFileSync(G, u, 'utf8');
}
console.log('完成。');
