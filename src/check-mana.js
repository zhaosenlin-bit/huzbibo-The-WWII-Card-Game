/* 法力账目完整性检查：法力在任何时刻都不能为负，且不能超上限 */
'use strict';
var K = require('./game.js');

function hookMana(g, bad) {
  ['log', 'toast', 'render', 'turnStart', 'over'].forEach(function () { });
  K.setHook(function (ev) {
    if (!g || !ev) return;
    if (ev.type === 'render' || ev.type === 'turnStart') {
      g.players.forEach(function (p) {
        if (p.mana < 0) bad.push('法力为负 ' + p.name + ' mana=' + p.mana);
        /* 法术可以「本回合 +N 法力」（前线补给 / 补给车队 / 停战协定），
           所以上限是 maxMana + manaBonus，而不是 maxMana。 */
        if (p.mana > p.maxMana + (p.manaBonus || 0)) bad.push('法力超上限 ' + p.name + ' ' + p.mana + '/' + p.maxMana);
      });
    }
  });
}

var bad = [];
var games = 300;
for (var n = 0; n < games; n++) {
  var g = K.makeGame(n % 2 ? 'ally' : 'axis', n % 2 ? 'axis' : 'ally', false);
  hookMana(g, bad);
  K.beginTurn(0);
  var guard = 0;
  while (!g.over && guard++ < 300) {
    if (g.turn === 1) { K.aiTurn(); continue; }
    var p = g.players[0];
    var opts = p.hand.filter(function (c) { return c.c <= p.mana; })
                     .sort(function (a, b) { return b.c - a.c; });
    if (opts.length) {
      var c = opts[0];
      if (c.t === 'u') {
        K.playUnit(p, c);
        var amu = K.getState().aim;
        if (amu && amu.kind === 'snipe') {
          var sj2 = g.players[1].board.findIndex(function (m) { return !K.has(m, 'stealth') && m.a <= 3; });
          if (sj2 >= 0) g.players[1].board.splice(sj2, 1);
          K._clearAim();
        }
      }
      else if (c.t === 's') {
        if (K.playSpell(p, c, 0)) {
          var am = K.getState().aim;
          if (am) {
            var need = am.card.need, tg = null, got = false;
            if (need === 'own' && p.board.length) { tg = p.board[0]; got = true; }
            else if (need === 'foe') {
              var i1 = g.players[1].board.findIndex(function (m) { return !K.has(m, 'stealth'); });
              if (i1 >= 0) { tg = g.players[1].board[i1]; got = true; }
            } else if (need === 'any') {
              var i2 = g.players[1].board.findIndex(function (m) { return !K.has(m, 'stealth'); });
              tg = i2 >= 0 ? g.players[1].board[i2] : 'hero'; got = true;
            }
            if (got) K.spellFx(p, am.card, tg);
            K._clearAim();
          }
        }
      } else {
        if (K.playGear(p, c, 0)) {
          var tm = null;
          if (c.need === 'foe') {
            var ei = g.players[1].board.findIndex(function (m) { return !K.has(m, 'stealth'); });
            if (ei >= 0) tm = g.players[1].board[ei];
          } else if (p.board.length) tm = p.board[0];
          if (tm) K.gearOn(p, tm, c);
          K._clearAim();
        }
      }
      K.flush();
      if (K.getState().aim) bad.push('P0 残留 aim');
      K.endTurn();
    } else {
      for (var bi = p.board.length - 1; bi >= 0; bi--) {
        if (!K.canSwing(p.board[bi])) continue;
        var tk = K.tauntIdx(g.players[1]);
        if (tk >= 0) K.swing(0, bi, tk); else K.swing(0, bi, 'hero');
      }
      K.flush();
      K.endTurn();
    }
  }
}
K.setHook(function () {});

console.log('对局数: ' + games);
if (!bad.length) console.log('法力账目正常：无负值、无超上限');
else {
  var uniq = {};
  bad.forEach(function (b) { uniq[b.replace(/-?\d+/g, 'N')] = (uniq[b.replace(/-?\d+/g, 'N')] || 0) + 1; });
  console.log('发现 ' + bad.length + ' 处异常：');
  Object.keys(uniq).forEach(function (k) { console.log('  ' + k + '  x' + uniq[k]); });
  console.log('样例: ' + bad.slice(0, 5).join(' | '));
}
