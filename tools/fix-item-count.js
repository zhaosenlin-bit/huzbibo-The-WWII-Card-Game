/* 修：道具重复计数 + 测试下标 */
'use strict';
const fs = require('fs');
const path = require('path');
const SRC = path.join(__dirname, '..', 'src');

/* ---------- game.js：道具只在真正装备成功时计一次 ---------- */
{
  const F = path.join(SRC, 'game.js');
  let t = fs.readFileSync(F, 'utf8').replace(/\r\n/g, '\n');
  const old = `    spend(p, card);
    p.itemsUsed++;
    aim = { kind: 'gear', card: card, handIdx: handIdx };`;
  const neu = `    spend(p, card);
    /* 计数放在 gearOn()：真正装备成功才算数，取消操作不计入 */
    aim = { kind: 'gear', card: card, handIdx: handIdx };`;
  if (t.includes(old)) { t = t.replace(old, neu); console.log('OK 去掉 playGear 里的重复计数'); }
  else console.log('MISS playGear 计数');
  fs.writeFileSync(F, t, 'utf8');
}

/* ---------- 测试：修正手牌下标 ---------- */
{
  const F = path.join(SRC, 'test-battle-flow.js');
  let t = fs.readFileSync(F, 'utf8');
  const old = `// 2) 出法术（狙击手：战吼选目标）`;
  const neu = `// 2) 出带战吼的兵种（狙击手：战吼选目标）—— 打出步兵后 hand = [a14, i10]，所以是下标 0`;
  if (t.includes(old)) { t = t.replace(old, neu); console.log('OK 注释'); }
  const old2 = `K.clickHand(0, 1);
ok('出法术后 cardsPlayed=2', p.cardsPlayed === 2, '实际 ' + p.cardsPlayed);`;
  const neu2 = `K.clickHand(0, 0);
ok('出狙击手后 cardsPlayed=2', p.cardsPlayed === 2, '实际 ' + p.cardsPlayed);`;
  if (t.includes(old2)) { t = t.replace(old2, neu2); console.log('OK 修正出牌下标'); }
  else console.log('MISS 出牌下标');
  const old3 = `p.hand = [K.clone(K.byId('i10'))];
p.mana = 10;
K.clickHand(0, 0);`;
  const neu3 = `p.hand = [K.clone(K.byId('i10'))];
p.mana = 10;
K.clickHand(0, 0);   // 装备铁丝钳（需选敌方随从）`;
  if (t.includes(old3)) { t = t.replace(old3, neu3); console.log('OK 道具段注释'); }
  fs.writeFileSync(F, t, 'utf8');
}
console.log('完成。');
