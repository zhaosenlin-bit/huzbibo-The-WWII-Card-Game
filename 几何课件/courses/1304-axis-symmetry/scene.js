/* ============================================================
   轴对称 —— 场景模块
   ------------------------------------------------------------
   概念：把一个图形沿某条直线对折，如果两边能够完全重合，
        这条直线就是它的对称轴，这个图形就是轴对称图形。
   性质：轴对称图形上任意一对对应点，连线都被对称轴垂直平分。
   模型：
     · 左半固定，右半绕对称轴「翻折」（θ = 180° 时正好盖住）——
       盖得住就是对称图形，盖不住就露馅；
     · 揭示时把<b>每一对</b>对应点的连线都标出来，看它们都被对称轴垂直平分；
     · 再揭示一次，标出这个图形的<b>其它</b>对称轴：对称轴可能不止一条。
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { shape: 'iso', axis: 'v', fold: 0, reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, RED = 0xc6372d, GREY = 0x9fb0c0, PURPLE = 0x7a6ba8;

      const SHAPES = {
        iso: {
          name: '等腰三角形', symmetric: true, nAxes: 1,
          left: [{ x: 0, y: 3.2 }, { x: -2.2, y: 0 }]
        },
        rect: {
          name: '矩形', symmetric: true, nAxes: 2,
          left: [{ x: 0, y: -1.6 }, { x: -1.6, y: -1.6 }, { x: -1.6, y: 1.6 }, { x: 0, y: 1.6 }]
        },
        square: {
          name: '正方形', symmetric: true, nAxes: 4,
          left: [{ x: 0, y: -1.9 }, { x: -1.9, y: -1.9 }, { x: -1.9, y: 1.9 }, { x: 0, y: 1.9 }]
        },
        trap: {
          name: '等腰梯形', symmetric: true, nAxes: 1,
          left: [{ x: 0, y: -1.4 }, { x: -2.6, y: -1.4 }, { x: -1.5, y: 1.6 }, { x: 0, y: 1.6 }]
        },
        right: {
          name: '直角三角形', symmetric: false, nAxes: 0,
          left: [{ x: 0, y: 0 }, { x: 0, y: 2.8 }], right: [{ x: 0, y: 0 }, { x: 2.4, y: 0 }]
        },
        para: {
          name: '一般平行四边形', symmetric: false, nAxes: 0,
          left: [{ x: -1.2, y: -1.5 }, { x: 0, y: -1.5 }, { x: 0, y: 1.5 }, { x: -0.7, y: 1.5 }],
          right: [{ x: 0, y: -1.5 }, { x: 1.2, y: -1.5 }, { x: 0.7, y: 1.5 }, { x: 0, y: 1.5 }]
        }
      };

      function build() {
        S.clear();
        const sh = SHAPES[st.shape] || SHAPES.iso;
        const th = st.fold * Math.PI / 180;
        const cos = Math.cos(th);
        const vert = st.axis === 'v';
        /* 沿竖直轴翻：x → x·cosθ；沿水平轴翻：y → y·cosθ */
        const mirror = vert ? (p => ({ x: -p.x, y: p.y })) : (p => ({ x: p.x, y: -p.y }));
        const folded = vert ? (p => ({ x: p.x * cos, y: p.y })) : (p => ({ x: p.x, y: p.y * cos }));

        const left = sh.left;
        const right = sh.right || sh.left.map(mirror);

        const g = new ctx.THREE.Group();
        /* 固定的一半 */
        g.add(S.fill(left.concat([left[0]]), BLUE, .2));
        for (let i = 0; i < left.length; i++) g.add(S.edge(left[i], left[(i + 1) % left.length], .085, BLUE));
        left.forEach(p => g.add(S.dot(p, BLUE, .28)));
        /* 翻折的一半 */
        const rf = right.map(folded);
        g.add(S.fill(rf.concat([rf[0]]), COPPER, .2));
        for (let i = 0; i < rf.length; i++) g.add(S.edge(rf[i], rf[(i + 1) % rf.length], .085, COPPER));
        rf.forEach(p => g.add(S.dot(p, COPPER, .28)));

        /* 对称轴 */
        const A0 = vert ? { x: 0, y: -4 } : { x: -4.5, y: 0 };
        const A1 = vert ? { x: 0, y: 4 } : { x: 4.5, y: 0 };
        g.add(S.edge(A0, A1, .05, GREEN, .9));
        const la = S.label('对称轴', '#2f6b41', .68);
        la.position.set(vert ? -2.7 : -4.2, vert ? 4.1 : .55, .3); g.add(la);

        /* 揭示 1：每一对对应点的连线，都被对称轴垂直平分 */
        if (st.reveal >= 1 && sh.symmetric) {
          const pairs = [];
          if (vert) {
            right.forEach((p, i) => { if (left[i]) pairs.push([left[i], p]); });
          } else {
            right.forEach((p, i) => { if (left[i]) pairs.push([p, left[i]]); });
          }
          pairs.forEach(pr => {
            const [q, p] = pr;
            const mid = { x: (q.x + p.x) / 2, y: (q.y + p.y) / 2 };
            g.add(S.edge(q, p, .055, PURPLE, .9));
            g.add(S.dot(mid, PURPLE, .2));
            /* 直角标记 */
            const u = vert ? { x: 0, y: 1 } : { x: 1, y: 0 };
            const w = vert ? { x: 1, y: 0 } : { x: 0, y: 1 };
            g.add(S.edge({ x: mid.x + u.x * .38, y: mid.y + u.y * .38 },
              { x: mid.x + u.x * .38 + w.x * .38, y: mid.y + u.y * .38 + w.y * .38 }, .04, PURPLE));
            g.add(S.edge({ x: mid.x + w.x * .38, y: mid.y + w.y * .38 },
              { x: mid.x + u.x * .38 + w.x * .38, y: mid.y + u.y * .38 + w.y * .38 }, .04, PURPLE));
          });
          const lp = S.label('每一对对应点的连线都被对称轴垂直平分', '#6a5c92', .68);
          lp.position.set(vert ? 0 : 0, -4.5, .3); g.add(lp);
        }

        /* 揭示 2：这个图形还有别的对称轴 */
        if (st.reveal >= 2 && sh.symmetric && sh.nAxes > 1) {
          const others = [];
          if (sh.nAxes >= 2) others.push({ x: -2.6, y: 0, x2: 2.6, y2: 0 });      // 水平
          if (sh.nAxes >= 4) {                                                       // 正方形：两条斜的
            others.push({ x: -1.9, y: -1.9, x2: 1.9, y2: 1.9 });
            others.push({ x: -1.9, y: 1.9, x2: 1.9, y2: -1.9 });
          }
          others.forEach(o => {
            g.add(S.edge({ x: o.x, y: o.y }, { x: o.x2, y: o.y2 }, .04, GREEN, .75));
          });
          const lp = S.label(sh.name + '有 ' + sh.nAxes + ' 条对称轴', '#2f6b41', .68);
          lp.position.set(vert ? 2.6 : 0, vert ? 4.1 : 4.6, .3); g.add(lp);
        }

        S.root.add(g);

        const cover = st.fold >= 178;
        ctx.setReadout(1, '折角', Math.round(st.fold) + '°');
        ctx.setReadout(2, '能完全重合吗', sh.symmetric ? (cover ? '能' : '还没折到位') : '不能');
        ctx.setMode('轴对称 · ' + (vert ? '竖直对称轴' : '水平对称轴'));
        ctx.setPill(sh.symmetric ? (sh.nAxes > 1 ? sh.name + '有 ' + sh.nAxes + ' 条对称轴' : '只有 1 条对称轴') : '这个图形没有对称轴');
        ctx.setHint(sh.symmetric
          ? (cover ? '两半正好盖住，完全重合——它是对称图形，这条线就是它的<b>对称轴</b>。'
            : '拖「折角」到 180°，看这一半怎么正好盖到另一半上。')
          : '折到 180° 也盖不上：两边<b>不能</b>完全重合，所以它不是轴对称图形。');
        buildFigure(sh, left, right, folded, vert, th);
        S.setFitPts([{ x: -4.8, y: -4.8 }, { x: 4.8, y: 4.8 }]);
        S.fit([{ x: -4.8, y: -4.8 }, { x: 4.8, y: 4.8 }]);
      }

      function buildFigure(sh, left, right, folded, vert, th) {
        const mirror = vert ? (p => ({ x: -p.x, y: p.y })) : (p => ({ x: p.x, y: -p.y }));
        const plates = [TRI.M.plate(left.concat([left[0]]).map(p => [p.x, p.y]), 'blue')];
        const marks = [];
        const rf = (sh.right || sh.left.map(mirror)).map(folded);
        for (let i = 0; i < rf.length; i++) marks.push(TRI.M.line(rf[i], rf[(i + 1) % rf.length], 'copper', { width: 1.6 }));
        for (let i = 0; i < left.length; i++) marks.push(TRI.M.line(left[i], left[(i + 1) % left.length], 'blue', { width: 1.6 }));
        marks.push(TRI.M.line({ x: 0, y: -3.6 }, { x: 0, y: 3.6 }, 'green', { width: 1.2, dash: true }));
        const labels = [TRI.M.label({ x: 0, y: 3.8 }, sh.name, 'hi', { size: 11 })];
        /* 平面图形用正投影：等距会把对称轴画歪，「对称」就看不出来了 */
        ctx.setFigure(ISO.flat({
          width: 300, height: 200, plates, marks, labels,
          caption: sh.symmetric ? '沿轴对折，两边完全重合' : '沿轴对折，两边不能重合'
        }));
      }

      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) {
            if (all.shape) st.shape = String(all.shape);
            if (all.axis) st.axis = String(all.axis);
            if (all.fold != null) st.fold = parseFloat(all.fold);
          }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          const sh = SHAPES[st.shape] || SHAPES.iso;
          return [
            {
              title: '① 什么是轴对称图形',
              text: '把一个图形沿一条直线<b>对折</b>，如果这两半能够<b>完全重合</b>，这条直线就叫它的<b>对称轴</b>，这个图形就叫<b>轴对称图形</b>。<br>「完全重合」是关键：差一点、或者只对上一半，都不算。',
              eq: '对折后两半完全重合'
            },
            {
              title: '② 核心性质：对应点连线被垂直平分',
              text: '轴对称图形上<b>任意一对对应点</b>的连线，都被对称轴<b>垂直平分</b>——垂足就是这一对点的中点。<br>反过来也成立：一条线把某对点的连线垂直平分，那这两个点就是关于这条线的对称点。',
              eq: '对称轴 ⟂ 对应点连线，且平分它'
            },
            {
              title: '③ 对称轴可能不止一条',
              text: '一个图形有几条对称轴，要看它能沿几条不同的线对折重合：<br>等腰三角形 <b>1</b> 条、等腰梯形 <b>1</b> 条、矩形 <b>2</b> 条、正方形 <b>4</b> 条。<br>而直角三角形、一般平行四边形<b>一条也没有</b>——折过去盖不上。',
              eq: sh.symmetric ? sh.name + '：' + sh.nAxes + ' 条对称轴' : sh.name + '：没有对称轴'
            },
            {
              title: '④ 这条性质能用来做什么',
              text: '① <b>判定</b>：两图成轴对称；<br>② <b>作图</b>：作一个图形的轴对称图形、找对称点；<br>③ <b>证明</b>：证两条直线垂直、证一线段被平分。<br>三条都要会来回用。',
              eq: '判定 · 作图 · 证明'
            }
          ];
        },
        togglePlay() {},
        toggleMeasure() { ctx.toast('把折角拖到 180°，看两半是不是正好盖住') },
        reset() { st.shape = 'iso'; st.axis = 'v'; st.fold = 0; st.reveal = 0; build(); },
        fit() { S.fit(S.fitPts); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) {
          if (!p) return;
          if (p.shape) st.shape = p.shape;
          if (p.axis) st.axis = p.axis;
          if (p.fold != null) st.fold = parseFloat(p.fold);
          build();
        }
      };
      window.__scene = api;
      return api;
    }
  };
})();
