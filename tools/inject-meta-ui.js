/* 注入元游戏界面：主菜单重构 + 元游戏屏 + 样式 */
'use strict';
const fs = require('fs');
const path = require('path');
const F = path.join(__dirname, '..', 'src', 'index.html');
let t = fs.readFileSync(F, 'utf8');
const rep = (o, n, tag) => {
  if (!t.includes(o)) { console.log('MISS ' + tag); return; }
  t = t.replace(o, n); console.log('OK   ' + tag);
};

/* ---------- 1. 主菜单 markup ---------- */
rep(
`<div id="screen-menu">
  <div class="crest">K</div>
  <h1>KARDS</h1>
  <div class="tag">个 人 二 战 卡 牌</div>
  <div class="menu-list">
    <button class="menu-btn" id="btn-vs">双人对战<small>同一台电脑，轮流操作</small></button>
    <button class="menu-btn" id="btn-vsai">人机对战<small>你 vs 电脑</small></button>
    <button class="menu-btn" id="btn-lib">卡牌图鉴<small id="libCount"></small></button>
    <button class="menu-btn" id="btn-help">规则说明</small></button>
  </div>
  <div class="menu-foot">原创卡牌与规则 · 仅供个人学习使用</div>
</div>`,
`<div id="screen-menu" class="page hidden">
  <div id="topbar" class="topbar"></div>
  <div class="menu-body">
    <nav id="sidenav" class="sidenav"></nav>
    <div id="menustage" class="menustage"></div>
  </div>
</div>

<div id="screen-meta" class="page hidden">
  <div class="page-head">
    <button class="btn" id="metaBack">← 主菜单</button>
    <h2 id="metahead">我的卡牌</h2><div class="spacer"></div>
  </div>
  <div id="metabody" class="metabody"></div>
</div>`,
'主菜单 markup');

/* ---------- 2. 样式 ---------- */
rep(
`  .detail-bar{flex:0 0 auto;padding:12px 18px;border-top:1px solid var(--line);`,
`  /* ===== 元游戏界面 ===== */
  .topbar{flex:0 0 auto;display:flex;align-items:stretch;gap:0;height:64px;
    background:linear-gradient(180deg,#2a3142,#171c27);border-bottom:2px solid #0d1017}
  .tb-seg{display:flex;align-items:center;gap:8px;padding:0 18px;
    border-right:1px solid rgba(255,255,255,.07)}
  .tb-seg.tb-id{padding-right:26px}
  .tb-avatar{width:38px;height:38px;border-radius:6px;background:linear-gradient(160deg,#4a5570,#222a3a);
    border:2px solid #6a7690;display:flex;align-items:center;justify-content:center;position:relative}
  .tb-lv{font-size:15px;font-weight:700;color:var(--gold2)}
  .tb-name{font-size:13px;font-weight:600}
  .tb-tag{font-size:10px;color:var(--dim);letter-spacing:1px}
  .tb-res b{font-size:17px;font-weight:700}
  .tb-lab{font-size:11px;color:var(--dim)}
  .tb-ic{width:20px;height:20px;border-radius:4px;display:inline-block;position:relative}
  .ic-card{background:linear-gradient(145deg,#e8eaf0,#9aa2b4);clip-path:polygon(50% 0,100% 22%,100% 100%,0 100%,0 22%)}
  .ic-star{background:radial-gradient(circle at 35% 30%,#ffe07a,#c98f18);border-radius:50%}
  .ic-gem{background:linear-gradient(145deg,#bfe6ff,#3f8fc0);clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}
  .ic-fleur{background:#e8eaf0;clip-path:polygon(50% 0,60% 32%,100% 30%,68% 50%,80% 90%,50% 64%,20% 90%,32% 50%,0 30%,40% 32%)}
  .ic-gear{background:#aab2c4;border-radius:50%}
  .tb-right{margin-left:auto;border-right:none;border-left:1px solid rgba(255,255,255,.07)}

  .menu-body{flex:1;display:flex;min-height:0;
    background:radial-gradient(1200px 700px at 40% 20%,#2b2a24 0%,#14161a 70%)}
  .sidenav{flex:0 0 132px;display:flex;flex-direction:column;gap:10px;padding:16px 12px;
    background:linear-gradient(180deg,#20242f,#151821);border-right:1px solid #0d1017}
  .side-btn{position:relative;background:rgba(255,255,255,.03);border:1px solid #333b4d;
    color:#c3cbdb;border-radius:6px;padding:14px 8px;display:flex;flex-direction:column;
    align-items:center;gap:6px;font-size:13px;letter-spacing:2px;transition:.14s}
  .side-btn:hover{background:rgba(255,255,255,.07);border-color:#5a6478;color:#fff}
  .side-btn.on{background:linear-gradient(180deg,#3b4considered,#222a3a);border-color:var(--gold);color:var(--gold2)}
  .side-ic{font-size:22px;line-height:1}
  .side-badge{position:absolute;top:5px;right:7px;background:var(--gold);color:#1b1608;
    font-size:10px;font-weight:700;border-radius:9px;padding:1px 6px}
  .menustage{flex:1;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden}

  .fan{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);display:flex;
    align-items:center;pointer-events:none}
  .cardback{width:132px;height:186px;border-radius:9px;padding:7px;flex:0 0 auto;
    background:linear-gradient(160deg,#3a3020,#1b1712);border:1px solid #8a7440;
    box-shadow:0 12px 30px rgba(0,0,0,.6)}
  .cb-inner{width:100%;height:100%;border-radius:5px;display:flex;align-items:center;justify-content:center;
    background:linear-gradient(150deg,var(--b1),var(--b2));border:2px solid #c9b073;position:relative;overflow:hidden}
  .cb-inner::before{content:'';position:absolute;inset:5px;border:1px solid rgba(233,220,180,.45);
    background:repeating-linear-gradient(45deg,rgba(255,255,255,.05) 0 4px,transparent 4px 9px)}
  .cb-mark{position:relative;font-size:56px;color:var(--bi);text-shadow:0 2px 6px rgba(0,0,0,.7)}

  .menu-caption{position:absolute;left:6%;bottom:26%;max-width:420px;z-index:20}
  .menu-title{font-size:30px;font-weight:800;letter-spacing:3px;color:#fff;
    text-shadow:0 3px 12px rgba(0,0,0,.85)}
  .menu-sub{margin-top:8px;font-size:14px;color:#c9cfdb;text-shadow:0 2px 8px rgba(0,0,0,.9)}

  .menu-right{position:absolute;right:3%;top:12%;display:flex;flex-direction:column;gap:18px;z-index:20}
  .mode-tile{width:200px;height:110px;border-radius:8px;overflow:hidden;position:relative;
    border:1px solid #4a5468;background:linear-gradient(150deg,#33405a,#1b2334);
    display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6px;
    color:#eaf0fa;transition:.16s}
  .mode-tile:hover{transform:translateY(-3px);border-color:var(--gold)}
  .mode-tile.brawl{background:linear-gradient(150deg,#2c5f7a,#16283a)}
  .mode-tile.pack{background:linear-gradient(150deg,#5c4a22,#241c0e)}
  .tile-art{font-size:34px}
  .tile-txt{font-size:16px;font-weight:700;letter-spacing:2px}

  .menu-bottom{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:stretch;gap:2px;
    background:linear-gradient(180deg,rgba(12,14,20,.5),rgba(12,14,20,.92));border-top:1px solid #2c3446;
    padding:12px 20px;z-index:15}
  .mb-block{display:flex;align-items:center;gap:14px;padding:8px 22px 8px 0;cursor:pointer}
  .mb-block:hover .mb-t{color:var(--gold2)}
  .mb-t{font-size:17px;font-weight:700;letter-spacing:2px;color:#dfe5f0}
  .mb-crate{font-size:30px;color:#c9a martial}
  .mb-crate{font-size:30px;color:#c9a24a}
  .mb-prog{width:150px;height:8px;background:#0d1017;border-radius:4px;overflow:hidden}
  .mb-prog i{display:block;height:100%;background:linear-gradient(90deg,#c9a24a,#f0d060)}
  .mb-n{font-size:11px;color:var(--dim)}
  .mb-mid{flex:1}
  .mb-tasks{display:flex;gap:10px}
  .mb-task{font-size:12px;color:#b9c1d1}
  .mb-task.done{color:var(--gold2)}
  .mb-track{display:flex;align-items:center;gap:0;padding-left:20px}
  .mb-step{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;
    border:2px solid #8d9ab5;background:#e8ebf2;color:#2a3140;font-size:15px;font-weight:700;margin-left:-8px}
  .mb-step.st{background:radial-gradient(circle at 35% 30%,#fff,#b9c0cf)}
  .mb-step.cd{background:linear-gradient(145deg,#f4f6fb,#c3cad9)}
  .mb-step.pk{background:linear-gradient(145deg,#f0d060,#b8912f);border-color:#e8cf8a}

  /* 元游戏通用屏 */
  .metabody{flex:1;overflow:auto;padding:18px 22px}
  .meta-filter{display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap}
  .meta-info{color:#c3cbdb;font-size:14px;margin-bottom:14px}
  .meta-info b{color:var(--gold2);font-size:17px}
  .meta-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:12px}
  .own-card{position:relative}
  .own-card .card{cursor:default}
  .own-count{position:absolute;right:6px;top:6px;background:rgba(0,0,0,.6);border:1px solid var(--gold);
    color:var(--gold2);font-size:11px;font-weight:700;border-radius:9px;padding:1px 7px;z-index:5}
  .meta-empty{color:var(--dim);padding:40px;text-align:center;grid-column:1/-1}
  .meta-sec{font-size:15px;font-weight:700;letter-spacing:2px;color:var(--gold2);margin:18px 0 10px}

  .shop-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}
  .shop-item{background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:16px;
    display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
  .shop-ic{font-size:38px;color:var(--gold2)}
  .shop-name{font-size:16px;font-weight:700}
  .shop-desc{font-size:12px;color:var(--dim);min-height:32px}
  .shop-cost{display:flex;gap:8px;font-weight:700}
  .cost-coins{color:#f0c84a} .cost-gems{color:#7fd0f5} .cost-honor{color:#e6e9f0} .cost-packs{color:#c9a24a}

  .mission-list{display:flex;flex-direction:column;gap:8px}
  .mission{display:flex;align-items:center;gap:16px;background:var(--panel);border:1px solid var(--line);
    border-radius:7px;padding:11px 16px}
  .mission.done{border-color:#5a7a4a;background:#1e2a1c}
  .mission.claimed{opacity:.5}
  .ms-t{font-size:14px;font-weight:600;flex:0 0 190px}
  .ms-d{font-size:12px;color:var(--dim);flex:1}
  .ms-r{display:flex;gap:8px;font-size:12px;font-weight:700;flex:0 0 220px}

  .crate-head{display:flex;align-items:center;gap:22px;background:var(--panel);border:1px solid var(--line);
    border-radius:9px;padding:20px 24px;margin-bottom:18px}
  .crate-big{font-size:56px;color:var(--gold2)}
  .crate-info{flex:1;font-size:15px;line-height:1.7}
  .crate-info b{color:var(--gold2);font-size:22px}
  .pack-result{margin-bottom:18px}
  .pk-title{font-size:15px;font-weight:700;letter-spacing:2px;color:var(--gold2);margin-bottom:10px}
  .pk-row{display:flex;gap:12px;flex-wrap:wrap}
  .pk-card{width:132px;height:176px;opacity:0;animation:pkIn .45s forwards}
  @keyframes pkIn{from{opacity:0;transform:translateY(26px) rotateY(60deg) scale(.9)}
    to{opacity:1;transform:none}}
  .pk-card.r-legendary{border-color:#f0c84a;box-shadow:0 0 14px rgba(240,200,74,.45)}
  .pk-card.r-epic{border-color:#b58ce0}
  .pk-card.r-rare{border-color:#6fa8dc}
  .rarity-legend{display:flex;gap:18px;margin-top:14px;flex-wrap:wrap}
  .rl-item{display:flex;align-items:center;gap:6px;font-size:12px;color:#b9c1d1}
  .rl-dot{width:11px;height:11px;border-radius:50%;background:#8a8f9e}
  .rl-item.r-rare .rl-dot{background:#6fa8dc}
  .rl-item.r-epic .rl-dot{background:#b58ce0}
  .rl-item.r-legendary .rl-dot{background:#f0c84a}

  .brawl-list{display:flex;flex-direction:column;gap:10px;max-width:720px}
  .brawl{display:flex;align-items:center;gap:18px;background:var(--panel);border:1px solid var(--line);
    border-radius:8px;padding:13px 18px}
  .brawl.locked{opacity:.45}
  .bl-t{font-size:15px;font-weight:700;flex:0 0 150px}
  .bl-f{font-size:13px;color:var(--dim);flex:1}
  .bl-r{display:flex;gap:8px;font-size:12px;font-weight:700;flex:0 0 220px}

  .detail-bar{flex:0 0 auto;padding:12px 18px;border-top:1px solid var(--line);`,
'元游戏样式');

/* ---------- 3. 加载新脚本 ---------- */
rep('<script src="art.js"></script>',
    '<script src="art.js"></script>\n<script src="profile.js"></script>\n<script src="ui-meta.js"></script>',
'引入 profile.js / ui-meta.js');

/* ---------- 4. 事件接线 ---------- */
rep(
`  $('btn-vs').onclick = function () { vsAI = false; setupPick = [[], []]; setupTurn = 0; go('setup'); renderSetup(); };
  $('btn-vsai').onclick = function () { vsAI = true; setupPick = [[], []]; setupTurn = 0; go('setup'); renderSetup(); };
  $('btn-lib').onclick = function () { go('lib'); renderLib(); };
  $('btn-help').onclick = function () { go('help'); };`,
`  /* 存档初始化 */
  var storage = KARDS_PROFILE.makeStorage(window.KARDS_BRIDGE);
  KARDS_META.init(storage);
  window.KARDS_GO = function (screen) { go(screen); };

  /* 侧边栏 -> 具体动作 */
  function startBattle(ai, tier) {
    vsAI = ai; setupPick = [[], []]; setupTurn = 0;
    window.KARDS_BRAWL = tier || null;
    go('setup'); renderSetup();
  }
  KARDS_META.onMenuAction = function (id) {
    if (id === 'play') { KARDS_META.openMeta('brawl'); }
    else if (id === 'collection') { KARDS_META.openMeta('collection'); }
    else if (id === 'shop') { KARDS_META.openMeta('shop'); }
    else if (id === 'missions') { KARDS_META.openMeta('missions'); }
    else if (id === 'crates') { KARDS_META.openMeta('crates'); }
  };
  $('metaBack').onclick = function () { go('menu'); KARDS_META.renderMenu(); };
  $('btn-lib').onclick = function () { go('lib'); renderLib(); };
  $('btn-help').onclick = function () { go('help'); };`,
'事件接线');

fs.writeFileSync(F, t, 'utf8');
console.log('完成。');
