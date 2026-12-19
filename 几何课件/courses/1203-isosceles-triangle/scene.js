/* ============================================================
   等腰三角形 —— 场景模块
   ------------------------------------------------------------
   已知：AB = AC（腰相等），顶角 ∠A 可调。
   结论：
     ① 等边对等角：∠B = ∠C
     ② 三线合一：顶角平分线、底边上的中线、底边上的高 是同一条线
     ③ 等腰三角形是轴对称图形，对称轴就是这条重合线
   模型：
     · 切「看哪条线」：顶角平分线 / 底边中线 / 底边上的高 / 三条一起。
       三条线<b>各自独立作出来</b>（不是照抄同一条），落点自己算，
       再看它们是不是落在同一个点 D 上——这是「三线合一」的真正证据。
     · 揭示分四步，等边对等角 → 作平分线 → 作中线 → 作高。
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { angA: 50, waist: 6, line: 'all', reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, RED = 0xc6372d, GREY = 0x9fb0c0, PURPLE = 0x7a6ba8;
      const DEG = Math.PI / 180;

      /* ---------- 小工具 ---------- */
      function unit(p, q) {
        const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1;
        return { x: dx / L, y: dy / L };
      }
      /** 直线 PQ 与直线 RS 的交点（两条直线都真算，不靠摆） */
      function lineHit(P, d, R, s) {
        const den = d.x * s.y - d.y * s.x;
        if (Math.abs(den) < 1e-9) return null;
        const t = ((R.x - P.x) * s.y - (R.y - P.y) * s.x) / den;
        return { x: P.x + d.x * t, y: P.y + d.y * t };
      }
      /** 在角 vertex 处画一段角弧 */
      function arcMark(g, vertex, dir1, dir2, r, color, width) {
        let a0 = Math.atan2(dir1.y, dir1.x), a1 = Math.atan2(dir2.y, dir2.x);
        let span = a1 - a0;
        while (span <= 0) span += Math.PI * 2;
        let prev = null;
        for (let i = 0; i <= 22; i++) {
          const a = a0 + span * i / 22;
          const q = { x: vertex.x + Math.cos(a) * r, y: vertex.y + Math.sin(a) * r };
          if (prev) g.add(S.edge(prev, q, width || .05, color));
          prev = q;
        }
      }

      function build() {
        S.clear();
        const A = st.angA * DEG;
        const base = (180 - st.angA) / 2;
        const L = st.waist;
        const h = L * Math.cos(A / 2);
        const half = L * Math.sin(A / 2);
        const P = { x: 0, y: h }, B = { x: -half, y: 0 }, C = { x: half, y: 0 };

        /* 三条线各自独立作出来，落点分别算 */
        const uB = unit(P, B), uC = unit(P, C);
        const bisDir = { x: uB.x + uC.x, y: uB.y + uC.y };                 // 顶角平分线方向
        const Dbis = lineHit(P, bisDir, B, { x: C.x - B.x, y: C.y - B.y }); // 平分线落点
        const Dmid = { x: (B.x + C.x) / 2, y: (B.y + C.y) / 2 };           // 底边中点
        const Dalt = lineHit(P, { x: 0, y: 1 }, B, { x: C.x - B.x, y: C.y - B.y }); // 垂足

        const g = new ctx.THREE.Group();
        g.add(S.fill([P, B, C], BLUE, .18));
        g.add(S.edge(P, B, .1, BLUE)); g.add(S.edge(P, C, .1, BLUE)); g.add(S.edge(B, C, .1, BLUE));
        g.add(S.dot(P, BLUE, .34)); g.add(S.dot(B, BLUE, .34)); g.add(S.dot(C, BLUE, .34));

        /* 角标注 */
        const la = S.label('∠A = ' + st.angA + '°', '#2b3a52', .78);
        la.position.set(P.x, P.y + .85, .3); g.add(la);
        const lb = S.label('∠B = ' + base.toFixed(1) + '°', '#2b3a52', .74);
        lb.position.set(B.x - 1.35, B.y + .30, .3); g.add(lb);
        const lc = S.label('∠C = ' + base.toFixed(1) + '°', '#2b3a52', .74);
        lc.position.set(C.x + 1.35, C.y + .30, .3); g.add(lc);
        const ll = S.label('AB = AC = ' + L.toFixed(1), '#8a6238', .72);
        ll.position.set(-half * .55, h * .52, .3); g.add(ll);

        if (st.reveal >= 1) {
          /* 底角的角弧 —— 等边对等角的直观 */
          arcMark(g, B, unit(B, C), unit(B, P), .95, RED, .055);
          arcMark(g, C, unit(C, P), unit(C, B), .95, RED, .055);
          const ls = S.label('两个底角相等', '#c6372d', .7);
          ls.position.set(0, -1.5, .3); g.add(ls);
        }

        /* 三条线 */
        const showBis = st.line === 'all' || st.line === 'bis';
        const showMid = st.line === 'all' || st.line === 'mid';
        const showAlt = st.line === 'all' || st.line === 'alt';

        if (showBis) {
          g.add(S.edge(P, Dbis, .08, GREEN, .95));
          /* 平分线的两个半角标记 */
          const u = unit(P, Dbis);
          g.add(S.edge(P, { x: P.x + (uB.x + u.x) * .95, y: P.y + (uB.y + u.y) * .95 }, .05, GREEN, .9));
          g.add(S.edge(P, { x: P.x + (uC.x + u.x) * .95, y: P.y + (uC.y + u.y) * .95 }, .05, GREEN, .9));
          if (st.reveal >= 2) {
            const t = S.label('顶角平分线', '#2f6b41', .68);
            t.position.set(half + 1.05, h * .74, .3); g.add(t);
          }
        }
        if (showMid) {
          g.add(S.edge(P, Dmid, .055, COPPER, .95));
          g.add(S.edge(B, Dmid, .045, COPPER, .8));
          g.add(S.edge(Dmid, C, .045, COPPER, .8));
          if (st.reveal >= 3) {
            const t = S.label('底边上的中线', '#a67c4c', .68);
            t.position.set(half + 1.05, h * .52, .3); g.add(t);
          }
        }
        if (showAlt) {
          g.add(S.edge(P, Dalt, .055, PURPLE, .95));
          if (st.reveal >= 4) {
            /* 直角标记 */
            const w = { x: 1, y: 0 }, h2 = { x: 0, y: 1 };
            g.add(S.edge({ x: Dalt.x, y: Dalt.y }, { x: Dalt.x + .45, y: Dalt.y }, .045, PURPLE));
            g.add(S.edge({ x: Dalt.x + .45, y: Dalt.y }, { x: Dalt.x + .45, y: Dalt.y + .45 }, .045, PURPLE));
            const t = S.label('底边上的高', '#6a5c92', .68);
            t.position.set(half + 1.05, h * .30, .3); g.add(t);
          }
        }

        /* 落点 D：三个各自算出来的点 */
        g.add(S.dot(Dbis, GREEN, .3));
        if (st.reveal >= 3) g.add(S.dot(Dmid, COPPER, .3));
        if (st.reveal >= 4) g.add(S.dot(Dalt, PURPLE, .3));
        if (st.reveal >= 4) {
          const same = Math.abs(Dbis.x - Dmid.x) < 1e-6 && Math.abs(Dmid.x - Dalt.x) < 1e-6;
          const t = S.label(same ? '三条线落在同一点 D 上 ✓' : '注意：落点不一致', '#2f6b41', .7);
          t.position.set(0, -2.3, .3); g.add(t);
        }

        S.root.add(g);

        ctx.setReadout(1, '腰 AB = AC', L.toFixed(2) + ' cm');
        ctx.setReadout(2, '底角 ∠B = ∠C', base.toFixed(1) + '°');
        ctx.setMode('等腰三角形 · 三线合一');
        ctx.setPill(st.angA === 60
          ? '顶角 60° 时成了等边三角形，三条线照样重合'
          : '切「看哪条线」：三条各自作出，落点都是 D');
        ctx.setHint(st.angA === 60
          ? '顶角 60° 时两个底角也是 60°——等边三角形是等腰三角形的特例，三条线仍然重合。'
          : '顶角变了，底角跟着变，但始终相等：∠B = ∠C = (180° − ∠A) ÷ 2 = ' + base.toFixed(1) + '°。');
        buildFigure(P, B, C, Dbis, Dmid, Dalt, base, st.angA, st.line, st.reveal);
        const fx = half + 3.6;
        S.setFitPts([{ x: -half - 2.8, y: -3.4 }, { x: fx, y: h + 2.0 }]);
        S.fit([{ x: -half - 2.8, y: -3.4 }, { x: fx, y: h + 2.0 }]);
      }

      function buildFigure(P, B, C, Dbis, Dmid, Dalt, base, angA, line, reveal) {
        const plates = [TRI.M.plate([[P.x, P.y], [B.x, B.y], [C.x, C.y]], 'blue')];
        const marks = [
          TRI.M.line(P, B, 'blue', { width: 1.7 }),
          TRI.M.line(P, C, 'blue', { width: 1.7 }),
          TRI.M.line(B, C, 'blue', { width: 1.7 })
        ];
        const labels = [
          TRI.M.label(P, 'A', 'hi', { size: 12, dx: -9, dy: -8 }),
          TRI.M.label(B, 'B', 'hi', { size: 12, dx: -9, dy: 8 }),
          TRI.M.label(C, 'C', 'hi', { size: 12, dx: 9, dy: 8 })
        ];

        /* 平面图形用正投影：等距会把对称轴画歪，等腰就看不出来了 */
        if (line === 'all' || line === 'bis') marks.push(TRI.M.line(P, Dbis, 'green', { width: 2.2 }));
        if (line === 'all' || line === 'mid') {
          marks.push(TRI.M.line(P, Dmid, 'copper', { width: 1.6 }));
          marks.push(TRI.M.line(B, Dmid, 'copper', { width: 1.1, dash: true }));
          marks.push(TRI.M.line(Dmid, C, 'copper', { width: 1.1, dash: true }));
        }
        if (line === 'all' || line === 'alt') {
          marks.push(TRI.M.line(P, Dalt, 'purple', { width: 1.6 }));
          marks.push(TRI.M.right(Dalt, { x: Dalt.x, y: Dalt.y + .6 }, { x: Dalt.x + .6, y: Dalt.y }, 'purple'));
        }
        marks.push(TRI.M.dot(Dbis, 'green', 3.4));
        if (reveal >= 3) marks.push(TRI.M.dot(Dmid, 'copper', 3.2));
        if (reveal >= 4) marks.push(TRI.M.dot(Dalt, 'purple', 3.2));
        labels.push(TRI.M.label(Dbis, 'D', 'green', { size: 11, dx: 10, dy: 12 }));
        labels.push(TRI.M.label({ x: B.x - .9, y: B.y + .7 }, '∠B=' + base.toFixed(0) + '°', 'hi', { size: 10 }));
        labels.push(TRI.M.label({ x: C.x + .9, y: C.y + .7 }, '∠C=' + base.toFixed(0) + '°', 'hi', { size: 10 }));

        ctx.setFigure(ISO.flat({
          width: 300, height: 200, plates, marks, labels,
          caption: '顶角平分线 / 底边中线 / 底边上的高 重合成一条'
        }));
      }

      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) {
            if (all.angA != null) st.angA = parseFloat(all.angA);
            if (all.waist != null) st.waist = parseFloat(all.waist);
            if (all.line) st.line = String(all.line);
          }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          const base = (180 - st.angA) / 2;
          return [
            {
              title: '① 先认全各部分名称',
              text: '同一三角形内有两边相等，这三角形就叫<b>等腰三角形</b>。相等的两边叫<b>腰</b>，另一边叫<b>底边</b>；两腰所夹的角是<b>顶角</b>，两底边上的角是<b>底角</b>。',
              eq: 'AB = AC　（腰、底边、顶角、底角）'
            },
            {
              title: '② 等边对等角',
              text: '在 △ABC 和 △ACB 中：AB = AC（已知），∠A = ∠A（公共角），AC = AB（已知），由 SAS 得 △ABC ≌ △ACB，全等三角形对应角相等，所以两底角相等。',
              eq: '∠B = ∠C = ' + base.toFixed(1) + '°'
            },
            {
              title: '③ 三线合一：顶角平分线同时是中线和高',
              text: '作顶角平分线 AD：在 △ABD 和 △ACD 中，AB = AC（已知），∠BAD = ∠DAC（角平分线），AD = AD（公共边），由 SAS 得 △ABD ≌ △ACD。<br>由全等得 <b>BD = DC</b>（AD 是中线）、<b>∠ADB = ∠ADC</b>，而这两个角互补，所以都等于 <b>90°</b>（AD 是高）。<br>一条线，同时是中线、高和角平分线——这就是<b>三线合一</b>。',
              eq: 'AD ⊥ BC，BD = DC，∠BAD = ∠DAC'
            },
            {
              title: '④ 等腰三角形是轴对称图形',
              text: '既然三线合一，把△ABC 沿 AD 折叠，△ABD 与 △ACD 正好重合——所以 <b>△ABC 是轴对称图形</b>，AD 就是它的对称轴。<br>反过来看：等腰三角形的对称轴一定过顶角、且垂直平分底边。',
              eq: 'AD 是 △ABC 的对称轴'
            }
          ];
        },
        togglePlay() {},
        toggleMeasure() { ctx.toast('切「看哪条线」：三条各自作，落点都是 D') },
        reset() { st.angA = 50; st.waist = 6; st.line = 'all'; st.reveal = 0; build(); },
        fit() { S.fit(S.fitPts); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) {
          if (!p) return;
          if (p.angA != null) st.angA = p.angA;
          if (p.waist != null) st.waist = parseFloat(p.waist);
          if (p.line) st.line = p.line;
          build();
        }
      };
      window.__scene = api;
      return api;
    }
  };
})();
