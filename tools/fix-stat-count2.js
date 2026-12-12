/* 统计计数：先把文件行尾归一化为 LF，再替换（避免 CRLF 匹配失败） */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, '..', 'src', 'game.js');

let raw = fs.readFileSync(F, 'utf8');
const hadCRLF = /\r\n/.test(raw);
let t = raw.replace(/\r\n/g, '\n');
console.log('归一化行尾: ' + (hadCRLF ? 'CRLF -> LF' : '本来就是 LF'));

const rep = (o, n, tag) => {
  if (!t.includes(o)) { console.log('MISS ' + tag); return; }
  t = t.replace(o, n); console.log('OK   ' + tag);
};

rep(
`    isAI: !!isAI, hp: HERO_HP, maxMana: 0, mana: 0, fatigue: 0,
    deck: deck, hand: [], board: [], name: name
  };`,
`    isAI: !!isAI, hp: HERO_HP, maxMana: 0, mana: 0, fatigue: 0,
    deck: deck, hand: [], board: [], name: name,
    /* 本局统计：出牌数 / 道具数 / 造成伤害 */
    cardsPlayed: 0, itemsUsed: 0, dmgDealt: 0
  };`,
'玩家统计字段');

rep(
`    if (p.board.length >= BOARD_MAX) { onEvent({ type: 'toast', text: '战场已满（上限 7）' }); return false; }
    spend(p, card);
    p.board.push({`,
`    if (p.board.length >= BOARD_MAX) { onEvent({ type: 'toast', text: '战场已满（上限 7）' }); return false; }
    spend(p, card);
    p.cardsPlayed++;
    p.board.push({`,
'出牌计数(兵种)');

rep(
`    spend(p, card);
    if (card.need) { aim = { kind: 'spell', card: card, handIdx: handIdx }; return true; }`,
`    spend(p, card);
    p.cardsPlayed++;
    if (card.need) { aim = { kind: 'spell', card: card, handIdx: handIdx }; return true; }`,
'出牌计数(法术)');

rep(
`  function gearOn(p, m, item) {
    if (!m || !item) return false;`,
`  function gearOn(p, m, item) {
    if (!m || !item) return false;
    if (p) p.itemsUsed++;`,
'道具计数(装备成功时)');

fs.writeFileSync(F, t, 'utf8');
console.log('完成。');
