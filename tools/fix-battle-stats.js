/* 引擎：补齐战斗统计（伤害 / 出牌 / 用道具），让任务与锦标赛可结算 */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, '..', 'src', 'game.js');
let t = fs.readFileSync(F, 'utf8');
const rep = (o, n, tag) => {
  if (!t.includes(o)) { console.log('MISS ' + tag); return; }
  t = t.replace(o, n); console.log('OK   ' + tag);
};

/* 1) 玩家身上加统计字段 */
rep(
`  function makePlayer(i, deck, isAI, name, nations) {
      var nats = nations || [];
      return {
        i: i, nations: nats, faction: nats[0] || 'neutral',
        isAI: !!isAI, hp: HERO_HP, maxMana: 0, mana: 0, fatigue: 0,
        deck: deck, hand: [], board: [], name: name
      };
    }`,
`  function makePlayer(i, deck, isAI, name, nations) {
      var nats = nations || [];
      return {
        i: i, nations: nats, faction: nats[0] || 'neutral',
        isAI: !!isAI, hp: HERO_HP, maxMana: 0, mana: 0, fatigue: 0,
        deck: deck, hand: [], board: [], name: name,
        /* 本局统计：出牌数 / 道具数 / 造成伤害 */
        cardsPlayed: 0, itemsUsed: 0, dmgDealt: 0
      };
    }`,
'玩家统计字段');

/* 2) 英雄伤害计入统计（dmgHero 增加来源参数） */
rep(
`  function dmgHero(p, n) { p.hp -= n; }`,
`  /* 对英雄造成伤害，并计入来源方的伤害统计 */
  function dmgHero(p, n, fromSide) {
    p.hp -= n;
    if (fromSide !== undefined && G && G.players[fromSide]) G.players[fromSide].dmgDealt += n;
  }`,
'dmgHero 统计');

/* 3) 各伤害点带上来源方 */
rep(`    dmgHero(foe(side), 1);`, `    dmgHero(foe(side), 1, side);`, '爆破伤害来源');
rep(`    case 'dmg2': if (tgt === 'hero') dmgHero(f, 2); else tgt.h -= 2; break`,
    `    case 'dmg2': if (tgt === 'hero') dmgHero(f, 2, p.i); else tgt.h -= 2; break`, 'dmg2 来源');
rep(`    case 'dmg3': if (tgt === 'hero') dmgHero(f, 3); else tgt.h -= 3; break`,
    `    case 'dmg3': if (tgt === 'hero') dmgHero(f, 3, p.i); else tgt.h -= 3; break`, 'dmg3 来源');
rep(`    case 'dmg4': if (tgt === 'hero') dmgHero(f, 4); else tgt.h -= 4; break`,
    `    case 'dmg4': if (tgt === 'hero') dmgHero(f, 4, p.i); else tgt.h -= 4; break`, 'dmg4 来源');
rep(`    case 'gBurn': dmgHero(f, 2); note('燃烧瓶：' + f.name + ' 受到 2 点伤害', f.i); break;`,
    `    case 'gBurn': dmgHero(f, 2, p.i); note('燃烧瓶：' + f.name + ' 受到 2 点伤害', f.i); break;`, 'gBurn 来源');
rep(`    dmgHero(f, m.a);`, `    dmgHero(f, m.a, side);`, 'swing 伤害来源');

/* 4) 出牌 / 装备计数 */
rep(
`  function playUnit(p, card) {
    if (p.board.length >= BOARD_MAX) { onEvent({ type: 'toast', text: '战场已满（上限 7）' }); return false; }
    spend(p, card);`,
`  function playUnit(p, card) {
    if (p.board.length >= BOARD_MAX) { onEvent({ type: 'toast', text: '战场已满（上限 7）' }); return false; }
    spend(p, card);
    p.cardsPlayed++;`,
'出牌计数(兵种)');
rep(
`  function playSpell(p, card, handIdx) {
    if (aim) return false;
    spend(p, card);`,
`  function playSpell(p, card, handIdx) {
    if (aim) return false;
    spend(p, card);
    p.cardsPlayed++;`,
'出牌计数(法术)');
rep(
`  function playGear(p, card, handIdx) {
    if (aim) return false;
    if (!canTarget('gear', card)) {`,
`  function playGear(p, card, handIdx) {
    if (aim) return false;
    if (!canTarget('gear', card)) {`,
'playGear 前置');
rep(
`    spend(p, card);
    aim = { kind: 'gear', card: card, handIdx: handIdx };
    return true;
  }`,
`    spend(p, card);
    p.itemsUsed++;
    aim = { kind: 'gear', card: card, handIdx: handIdx };
    return true;
  }`,
'道具计数');

/* 5) 对外暴露本局统计 */
rep(
`    getState: getState, setHook: setHook,`,
`    getState: getState, setHook: setHook,
    getMatchStats: function () {
      if (!G) return null;
      return G.players.map(function (p) {
        return { dmg: p.dmgDealt, cards: p.cardsPlayed, items: p.itemsUsed };
      });
    },`,
'导出 getMatchStats');

fs.writeFileSync(F, t, 'utf8');
console.log('完成。');
