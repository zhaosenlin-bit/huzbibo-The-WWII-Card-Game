/* 修 index.html：buildDeck -> autoDeck，并加入「选满 2 国自动切换玩家」 */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, '..', 'src', 'index.html');
let t = fs.readFileSync(F, 'utf8');

const rep = (o, n, tag) => {
  if (!t.includes(o)) { console.log('MISS ' + tag); return; }
  t = t.replace(o, n); console.log('OK   ' + tag);
};

rep("var dc = KARDS.buildDeck('ally');", "var dc = KARDS.autoDeck(['ally']);", 'buildDeck->autoDeck');

rep(
`      if (arr.length >= 2) { toast('每人最多选 2 个国家'); return; }
      arr.push(nid);
    }
    renderSetup();`,
`      if (arr.length >= 2) { toast('每人最多选 2 个国家'); return; }
      arr.push(nid);
      /* 选满 2 个后自动切到另一位玩家 */
      if (!vsAI && arr.length === 2 && setupPick[flip(who)].length === 0) setupTurn = flip(who);
    }
    renderSetup();`,
'自动切换玩家');

fs.writeFileSync(F, t, 'utf8');
console.log('完成。');
