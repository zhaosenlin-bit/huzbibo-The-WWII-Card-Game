/* 给 index.html 注入「组件卡组」界面：替换选阵营页 + 新增组卡页 + JS */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, '..', 'src', 'index.html');
let t = fs.readFileSync(F, 'utf8');
const rep = (o, n, tag) => {
  if (!t.includes(o)) { console.log('MISS ' + tag); return; }
  t = t.replace(o, n); console.log('OK   ' + tag);
};

/* ---------- 1. CSS ---------- */
rep(
`  .detail-bar{flex:0 0 auto;padding:12px 18px;border-top:1px solid var(--line);`,
`  /* 组卡界面 */
  .deck-wrap{flex:1;display:grid;grid-template-columns:1fr 300px;min-height:0}
  .deck-pool{display:flex;flex-direction:column;min-height:0;border-right:1px solid var(--line)}
  .deck-side{display:flex;flex-direction:column;min-height:0;background:var(--panel)}
  .deck-bar{display:flex;align-items:center;gap:10px;padding:9px 16px;
    border-bottom:1px solid var(--line);background:var(--panel);flex:0 0 auto}
  .deck-grid{flex:1;overflow:auto;padding:14px;display:grid;
    grid-template-columns:repeat(auto-fill,minmax(142px,1fr));gap:10px;align-content:start}
  .deck-list{flex:1;overflow:auto;padding:8px 12px}
  .dcard{position:relative;background:var(--panel2);border:1px solid var(--line);
    border-radius:6px;padding:6px 6px 21px;cursor:pointer;min-height:86px;
    display:flex;flex-direction:column;transition:.12s}
  .dcard:hover{border-color:var(--gold);transform:translateY(-2px)}
  .dcard .nm{font-size:12px;font-weight:600;margin-bottom:2px}
  .dcard .tx{font-size:10px;line-height:1.35;color:#c3cadb;flex:1;overflow:hidden}
  .dcard .cost{position:absolute;top:-6px;left:-6px;width:21px;height:21px;line-height:21px;
    text-align:center;border-radius:50%;background:#2f5cc4;color:#fff;font-weight:700;font-size:12px}
  .dcard .cnt{position:absolute;top:4px;right:7px;font-size:11px;font-weight:700;color:var(--gold2)}
  .dcard .atk,.dcard .hp{position:absolute;bottom:3px;width:20px;height:20px;line-height:20px;
    text-align:center;border-radius:50%;font-weight:700;font-size:12px;color:#fff}
  .dcard .atk{left:4px;background:#7a2b34}
  .dcard .hp{right:4px;background:#7a6224}
  .dcard .picked{border-color:var(--gold);box-shadow:inset 0 0 0 1px rgba(212,175,55,.45)}
  .dcard .picked .cnt{background:rgba(212,175,55,.22);border-radius:3px;padding:0 4px}
  .drow{display:flex;align-items:center;gap:8px;padding:4px 6px;font-size:12px;cursor:pointer;
    border-bottom:1px solid rgba(54,64,90,.35)}
  .drow:hover{background:rgba(255,255,255,.05)}
  .drow .nm{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .drow .ct{color:var(--gold2);font-weight:700}
  .drow .cl{color:var(--dim);font-size:11px}
  .nation-tab{background:var(--panel2);border:1px solid var(--line);color:var(--dim);
    padding:5px 12px;border-radius:20px;font-size:12px;cursor:pointer}
  .nation-tab.on{border-color:var(--gold);color:var(--gold2)}

  .detail-bar{flex:0 0 auto;padding:12px 18px;border-top:1px solid var(--line);`,

'CSS 组卡界面');

/* ---------- 2. 选国家页 ---------- */
const oldSetup = t.match(/<div id="screen-setup"[\s\S]*?<\/div>\n<\/div>/);
if (oldSetup) {
  rep(oldSetup[0],
`<div id="screen-setup" class="page hidden">
  <div class="page-head">
    <button class="btn" id="setupBack">← 主菜单</button>
    <h2 id="setupTitle">选择国家组件</h2><div class="spacer"></div>
    <span class="stat" id="setupWho"></span>
  </div>
  <div class="setup-body" id="setupBody"></div>
  <div style="padding:13px 18px;border-top:1px solid var(--line);background:var(--panel);
              display:flex;gap:10px;align-items:center">
    <button class="btn primary" id="setupGo" disabled>下一步：组卡</button>
    <span class="stat" id="setupHint"></span>
  </div>
</div>

<div id="screen-deck" class="page hidden">
  <div class="page-head">
    <button class="btn" id="deckBack">← 国家选择</button>
    <h2 id="deckTitle">组件卡组</h2><div class="spacer"></div>
    <span class="stat" id="deckWho"></span>
  </div>
  <div class="deck-wrap">
    <div class="deck-pool">
      <div class="deck-bar">
        <span class="stat" id="poolLabel">卡池</span>
        <div class="spacer"></div>
        <button class="btn" id="deckAuto">自动填满</button>
        <button class="btn" id="deckClear">清空</button>
      </div>
      <div class="deck-grid" id="deckPool"></div>
    </div>
    <div class="deck-side">
      <div class="deck-bar">
        <span class="stat">牌组</span>
        <span class="stat" id="deckCount">0 / 48</span>
      </div>
      <div class="deck-list" id="deckList"></div>
    </div>
  </div>
  <div style="padding:13px 18px;border-top:1px solid var(--line);background:var(--panel);
              display:flex;gap:10px;align-items:center">
    <button class="btn primary" id="deckGo" disabled>开始对战</button>
    <span class="stat" id="deckHint"></span>
  </div>
</div>`,
'选国家页 + 组卡页');
} else console.log('MISS 选国家页');

/* ---------- 3. JS ---------- */
const oldJs = t.match(/  function updateSetup\(\) \{[\s\S]*?\n  \}\n\n  function startMatch\(\) \{[\s\S]*?\n  \}\n/);
if (oldJs) {
  rep(oldJs[0],
`  /* ---------------- 选国家（每人 2 个） ---------------- */
  var setupPick = [[], []];      // 每人选的国家
  var setupTurn = 0;             // 当前为谁选
  var deckPicks = [{}, {}];      // 每人牌组 {cardId: count}
  var deckTab = 0;               // 组卡界面的当前玩家

  function renderSetup() {
    var body = $('setupBody'); body.innerHTML = '';
    var who = vsAI ? 0 : setupTurn;
    K.NATION_IDS.forEach(function (nid) {
      var n = K.NATIONS[nid];
      var d = mk('div', 'fpick');
      d.style.borderLeft = '4px solid ' + n.color;
      var pickedBy = [];
      for (var pi = 0; pi < 2; pi++) {
        if (setupPick[pi].indexOf(nid) >= 0) pickedBy.push('玩家' + (pi + 1));
      }
      var mine = setupPick[who].indexOf(nid) >= 0;
      var lk = pickedBy.length ? pickedBy.join(' + ') : (K.nationPool(nid).length + ' 张卡');
      d.innerHTML = '<h3 style="color:' + n.color + '">' + n.name + '</h3>' +
        '<div class="desc">' + n.desc + '</div>' +
        '<div class="lock" style="color:' + (mine ? 'var(--gold2)' : 'var(--dim)') + '">' +
        (mine ? '✔ 已选（点击取消）' : lk) + '</div>';
      if (mine) d.style.borderColor = n.color;
      d.onclick = function () { toggleNation(nid); };
      body.appendChild(d);
    });
    $('setupTitle').textContent = vsAI ? '选择你的两个国家' : '选择国家组件';
    $('setupWho').textContent = vsAI ? '你是玩家 1，电脑随机' : (setupTurn ? '轮到玩家 2' : '轮到玩家 1');
    $('setupHint').textContent = '每人选 2 个国家作为卡组组件 · 牌库 60 张（48 张国家卡 + 12 件道具）';
    var ready = vsAI ? setupPick[0].length === 2 : (setupPick[0].length === 2 && setupPick[1].length === 2);
    $('setupGo').disabled = !ready;
  }

  function toggleNation(nid) {
    var who = vsAI ? 0 : setupTurn;
    var arr = setupPick[who];
    var i = arr.indexOf(nid);
    if (i >= 0) arr.splice(i, 1);
    else {
      if (arr.length >= 2) { toast('每人最多选 2 个国家'); return; }
      arr.push(nid);
    }
    renderSetup();
  }

  /* ---------------- 组卡界面 ---------------- */
  function renderDeck() {
    var pi = deckTab;
    var nations = setupPick[pi];
    var picks = deckPicks[pi];
    var pool = K.combinedPool(nations);
    $('deckTitle').textContent = '组件卡组';
    $('deckWho').innerHTML = '';
    for (var q = 0; q < (vsAI ? 1 : 2); q++) {
      var tab = mk('span', 'nation-tab' + (q === deckTab ? ' on' : ''),
        '玩家 ' + (q + 1) + '：' + (setupPick[q].map(function (x) { return K.NATIONS[x].name; }).join(' + ') || '未选'));
      tab.onclick = function () { deckTab = q; renderDeck(); };
      $('deckWho').appendChild(tab);
    }
    $('poolLabel').textContent = '卡池 · ' + nations.map(function (x) { return K.NATIONS[x].name; }).join(' + ') +
      '（' + pool.length + ' 张，每种最多 2 份）';

    // 卡池
    var g = $('deckPool'); g.innerHTML = '';
    pool.slice().sort(function (a, b) { return a.c - b.c || a.n.localeCompare(b.n, 'zh'); })
      .forEach(function (c) {
        var d = mk('div', 'dcard');
        var cnt = picks[c.id] || 0;
        if (cnt > 0) d.classList.add('picked');
        d.innerHTML = '<div class="cost">' + c.c + '</div>' +
          (cnt > 0 ? '<div class="cnt">×' + cnt + '</div>' : '') +
          '<div class="nm">' + c.n + '</div>' +
          '<div class="tx">' + (c.d || '') + '</div>' +
          (c.t === 'u' ? '<div class="atk">' + c.a + '</div><div class="hp">' + c.h + '</div>' : '');
        d.onclick = function () {
          if (K.picksTotal(picks) >= K.NATION_SLOTS && !picks[c.id]) { toast('牌组已满（48 张国家卡）'); return; }
          K.togglePick(picks, c.id, K.MAX_COPIES);
          renderDeck();
        };
        g.appendChild(d);
      });

    // 牌组清单
    var l = $('deckList'); l.innerHTML = '';
    var ids = Object.keys(picks).sort(function (a, b) {
      var ca = K.byId(a), cb = K.byId(b);
      return ca.c - cb.c || ca.n.localeCompare(cb.n, 'zh');
    });
    ids.forEach(function (id) {
      var c = K.byId(id);
      var r = mk('div', 'drow');
      r.innerHTML = '<span class="nm">' + c.n + '</span>' +
        '<span class="ct">×' + picks[id] + '</span>' +
        '<span class="cl">' + c.c + '费</span>';
      r.onclick = function () { K.togglePick(picks, id, K.MAX_COPIES); renderDeck(); };
      l.appendChild(r);
    });
    if (!ids.length) l.appendChild(mk('div', 'hint', '从左侧卡池点击加入牌组'));

    var total = K.picksTotal(picks);
    $('deckCount').textContent = total + ' / ' + K.NATION_SLOTS + ' 国家卡（+12 道具 = ' + (total + 12) + '/60）';
    var okAll = K.picksTotal(deckPicks[0]) === K.NATION_SLOTS &&
                (vsAI || K.picksTotal(deckPicks[1]) === K.NATION_SLOTS);
    $('deckGo').disabled = !okAll;
    $('deckHint').textContent = okAll ? '双方牌组已就绪' :
      ('玩家 ' + (deckTab + 1) + ' 还差 ' + (K.NATION_SLOTS - total) + ' 张');
  }

  function autoFill() {
    var picks = deckPicks[deckTab];
    var nations = setupPick[deckTab];
    var pool = K.combinedPool(nations);
    picks = {};
    var counts = {}, deck = [], maxLen = 0;
    pool.forEach(function (c) { if (c.c > maxLen) maxLen = c.c; });
    var order = pool.slice().sort(function (a, b) { return a.c - b.c; });
    var guard = 0;
    while (deck.length < K.NATION_SLOTS && guard++ < 40) {
      var moved = false;
      for (var j = 0; j < order.length && deck.length < K.NATION_SLOTS; j++) {
        var c = order[j];
        if ((counts[c.id] || 0) < K.MAX_COPIES) {
          counts[c.id] = (counts[c.id] || 0) + 1; deck.push(c.id); moved = true;
        }
      }
      if (!moved) break;
    }
    deck.forEach(function (id) { picks[id] = (picks[id] || 0) + 1; });
    deckPicks[deckTab] = picks;
    renderDeck();
  }

  function startMatch() {
    clearTimeout(aiTimer);
    var nat0 = setupPick[0];
    var nat1 = vsAI ? randomNations() : setupPick[1];
    var deck0 = K.picksToDeck(deckPicks[0]);
    var deck1 = vsAI ? K.autoDeck(nat1) : K.picksToDeck(deckPicks[1]);
    K.makeGame(deck0, deck1, vsAI, nat0, nat1);
    $('log').innerHTML = '';
    go('game');
    K.beginTurn(0);
  }

  function randomNations() {
    var pool = K.NATION_IDS.slice();
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    return [pool[0], pool[1]];
  }
`,
'JS 选国家 + 组卡');
} else console.log('MISS JS');

/* ---------- 4. 事件绑定 ---------- */
rep(
`  $('setupGo').onclick = function () { newMatch(); };`,
`  $('setupGo').onclick = function () {
    if (vsAI) setupPick[1] = randomNations();
    deckPicks = [{}, {}];
    deckTab = 0;
    go('deck');
    renderDeck();
  };
  $('deckBack').onclick = function () { go('setup'); renderSetup(); };
  $('deckAuto').onclick = autoFill;
  $('deckClear').onclick = function () { deckPicks[deckTab] = {}; renderDeck(); };
  $('deckGo').onclick = function () { startMatch(); };`,
'事件绑定');

/* ---------- 5. 入口按钮 ---------- */
rep(
`  $('btn-vs').onclick = function () { vsAI = false; setupPick = [null, null]; setupTurn = 0; go('setup'); updateSetup(); };
  $('btn-vsai').onclick = function () { vsAI = true; setupPick = [null, null]; setupTurn = 0; go('setup'); updateSetup(); };`,
`  $('btn-vs').onclick = function () { vsAI = false; setupPick = [[], []]; setupTurn = 0; go('setup'); renderSetup(); };
  $('btn-vsai').onclick = function () { vsAI = true; setupPick = [[], []]; setupTurn = 0; go('setup'); renderSetup(); };`,
'入口按钮');

/* ---------- 6. go() 增加 deck 屏 ---------- */
rep(
`  var m = { menu: 'screen-menu', lib: 'screen-lib', help: 'screen-help',
             setup: 'screen-setup', game: 'screen-game' };`,
`  var m = { menu: 'screen-menu', lib: 'screen-lib', help: 'screen-help',
             setup: 'screen-setup', deck: 'screen-deck', game: 'screen-game' };`,
'go() 屏幕表');

fs.writeFileSync(F, t, 'utf8');
console.log('\n写入完成。');
