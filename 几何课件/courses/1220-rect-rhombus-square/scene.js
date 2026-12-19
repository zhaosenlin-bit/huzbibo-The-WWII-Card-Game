/* ============================================================
   矩形、菱形、正方形 —— 场景模块
   ------------------------------------------------------------
   模型：一个平行四边形 A(0,0) B(b,0) C(b+s,h) D(s,h)，
        底 b、高 h、斜移量 s。
          矩形   s = 0            → 对角线相等
          菱形   b = h（s 自由）   → 对角线互相垂直
          正方形 b = h 且 s = 0   → 两者都对
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { kind: 'rect', b: 6, h: 3.4, s: 0, reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, RED = 0xc6372d, GREY = 0x9fb0c0, PURPLE = 0x7a6ba8;

      function shape() {
        const { b, h, s } = st;
        const A = { x: 0, y: 0 }, B = { x: b, y: 0 }, C = { x: b + s, y: h }, D = { x: s, y: h };
        const dAC = Math.hypot(C.x - A.x, C.y - A.y);   // 对角线 AC
        const dBD = Math.hypot(D.x - B.x, D.y - B.y);   // 对角线 BD
        const dot = (C.x - A.x) * (D.y - B.y) - (C.y - A.y) * (D.x - B.x);
        const isRect = Math.abs(s) < 1e-6;
        const isRhomb = Math.abs(b - h) < 1e-6;
        const isSq = isRect && isRhomb;
        return { A, B, C, D, dAC, dBD, dot, isRect, isRhomb, isSq };
      }

      function build() {
        S.clear();
        const q = shape();
        const g = new ctx.THREE.Group();
        g.add(S.fill([q.A, q.B, q.C, q.D], BLUE, .15));
        ['A', 'B', 'C', 'D'].forEach((n, i) => {
          const p = [q.A, q.B, q.C, q.D][i];
          const a = [q.B, q.C, q.D, q.A][i];
          g.add(S.edge(p, a, .1, BLUE));
          g.add(S.dot(p, BLUE, .32));
          const s = S.label(n, '#2b3a52', .9);
          s.position.set(p.x + (p.x < q.B.x - q.D.x ? -.7 : .7), p.y + .7, .3);
          g.add(s);
        });
        const eqDiag = Math.abs(q.dAC - q.dBD) < 1e-6;
        const perpDiag = Math.abs(q.dot) < 1e-6;
        // ① 画两条对角线，标出它们互相平分（平行四边形的基本性质）
        if (st.reveal >= 1) {
          g.add(S.edge(q.A, q.C, .07, eqDiag ? GREEN : COPPER, .95));
          g.add(S.edge(q.B, q.D, .07, perpDiag ? PURPLE : COPPER, .95));
          const M = { x: (q.A.x + q.C.x) / 2, y: (q.A.y + q.C.y) / 2 };
          g.add(S.dot(M, GREY, .22));
          const lm = S.label('对角线互相平分', '#6b7a8c', .62);
          lm.position.set(M.x - 1.5, M.y - .75, .3); g.add(lm);
        }
        // ② 对角线相等 → 矩形（等号记号）
        if (st.reveal >= 2) {
          const m1 = { x: (q.A.x + q.C.x) / 2, y: (q.A.y + q.C.y) / 2 };
          const m2 = { x: (q.B.x + q.D.x) / 2, y: (q.B.y + q.D.y) / 2 };
          if (eqDiag) {
            g.add(S.edge({ x: m1.x - .25, y: m1.y }, { x: m1.x + .25, y: m1.y }, .06, GREEN));
            g.add(S.edge({ x: m2.x - .25, y: m2.y }, { x: m2.x + .25, y: m2.y }, .06, GREEN));
          }
        }
        // ③ 对角线互相垂直 → 菱形（直角记号）
        if (st.reveal >= 3 && perpDiag) {
          const M = { x: (q.A.x + q.C.x) / 2, y: (q.A.y + q.C.y) / 2 };
          const u = { x: q.C.x - q.A.x, y: q.C.y - q.A.y };
          const ul = Math.hypot(u.x, u.y) || 1; u.x /= ul; u.y /= ul;
          const w = { x: q.D.x - q.B.x, y: q.D.y - q.B.y };
          const wl = Math.hypot(w.x, w.y) || 1; w.x /= wl; w.y /= wl;
          const r = .38;
          g.add(S.edge({ x: M.x + u.x * r, y: M.y + u.y * r }, { x: M.x + u.x * r + w.x * r, y: M.y + u.y * r + w.y * r }, .05, PURPLE));
          g.add(S.edge({ x: M.x + w.x * r, y: M.y + w.y * r }, { x: M.x + u.x * r + w.x * r, y: M.y + u.y * r + w.y * r }, .05, PURPLE));
        }
        // ④ 结论
        if (st.reveal >= 4) {
          const name = q.isSq ? '正方形' : (q.isRect ? '矩形' : (q.isRhomb ? '菱形' : '平行四边形'));
          const lz = S.label('两条判据：' + (eqDiag ? '对角线相等' : '对角线不等') + '、' + (perpDiag ? '互相垂直' : '不垂直') + ' ⇒ ' + name,
            q.isSq ? '#2f6b41' : '#6a5c92', .7);
          lz.position.set(q.B.x * .5, -1.35, .3); g.add(lz);
        }
        // 两条对角线的中点重合，标签要错开，不然一个盖住另一个
        const l1 = S.label('AC=' + q.dAC.toFixed(2), eqDiag ? '#2f6b41' : '#8a6238', .74);
        l1.position.set(q.C.x / 2 - .7, q.C.y / 2 + .75, .3); g.add(l1);
        const l2 = S.label('BD=' + q.dBD.toFixed(2), perpDiag ? '#6a5c92' : '#8a6238', .74);
        l2.position.set((q.B.x + q.D.x) / 2 + .7, (q.B.y + q.D.y) / 2 - .75, .3); g.add(l2);
        S.root.add(g);

        ctx.setReadout(1, '对角线 AC', q.dAC.toFixed(2) + ' cm');
        ctx.setReadout(2, '对角线 BD', q.dBD.toFixed(2) + ' cm');
        const props = [];
        if (q.isRect) props.push('四个角都是直角');
        if (q.isRhomb) props.push('四条边都相等');
        if (q.isSq) props.push('对角线相等且互相垂直');
        ctx.setHint(
          (props.length ? '这是' + (q.isSq ? '正方形' : (q.isRect ? '矩形' : (q.isRhomb ? '菱形' : '平行四边形'))) + '：' + props.join('、') + '。' : '这是平行四边形，还不是特殊图形。')
          + '　对角线' + (eqDiag ? '相等' : '不等') + '、' + (perpDiag ? '互相垂直' : '不垂直') + '。');
        buildFigure(q, eqDiag, perpDiag);
        S.setFitPts([q.A, q.B, q.C, q.D]); S.fit([q.A, q.B, q.C, q.D]);
      }

      function buildFigure(q, eqDiag, perpDiag) {
        const plates = [TRI.M.plate([[q.A.x, q.A.y], [q.B.x, q.B.y], [q.C.x, q.C.y], [q.D.x, q.D.y]], 'blue')];
        const marks = [
          TRI.M.line(q.A, q.B, 'blue', { width: 1.7 }), TRI.M.line(q.B, q.C, 'blue', { width: 1.7 }),
          TRI.M.line(q.C, q.D, 'blue', { width: 1.7 }), TRI.M.line(q.D, q.A, 'blue', { width: 1.7 }),
          TRI.M.line(q.A, q.C, eqDiag ? 'green' : 'copper', { width: 1.7 }),
          TRI.M.line(q.B, q.D, perpDiag ? 'purple' : 'copper', { width: 1.7 })
        ];
        const labels = [
          TRI.M.label({ x: q.C.x / 2, y: q.C.y / 2 + .6 }, 'AC=' + q.dAC.toFixed(2), eqDiag ? 'green' : 'copper', { size: 10, dy: 7 }),
          TRI.M.label({ x: (q.B.x + q.D.x) / 2, y: (q.B.y + q.D.y) / 2 + .6 }, 'BD=' + q.dBD.toFixed(2), perpDiag ? 'purple' : 'copper', { size: 10, dy: 7 })
        ];
        ctx.setFigure(ISO.flat({
          width: 300, height: 205, plates, marks, labels,
          caption: (q.isSq ? '正方形' : q.isRect ? '矩形' : q.isRhomb ? '菱形' : '平行四边形')
            + '：对角线' + (eqDiag ? '相等' : '不等') + '、' + (perpDiag ? '互相垂直' : '不垂直')
        }));
      }

      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) {
            st.b = parseFloat(all.b); st.h = parseFloat(all.h); st.s = parseFloat(all.s);
            if (all.kind) st.kind = String(all.kind);
          }
          // 判据联动：矩形 s=0；菱形 b=h
          if (st.kind === 'rect' && st.s !== 0) st.s = 0;
          if (st.kind === 'rhomb' && Math.abs(st.b - st.h) > 1e-6) st.h = st.b;
          if (st.kind === 'square') { st.s = 0; st.h = st.b; }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          const q = shape();
          const eqDiag = Math.abs(q.dAC - q.dBD) < 1e-6;
          const perpDiag = Math.abs(q.dot) < 1e-6;
          return [
            {
              title: '① 底子：平行四边形',
              text: '矩形、菱形、正方形都是<b>平行四边形</b>——对边分别平行且相等，两条对角线互相平分。<br>特殊平行四边形就是在平行四边形上再加一个条件。',
              eq: '对边分别平行且相等；对角线互相平分'
            },
            {
              title: '② 矩形的判定（看对角线）',
              text: '平行四边形<b>对角线相等</b> ⇒ 矩形。<br>（另外两条也常用：有一个角是直角；三个角是直角。）<br>理由：对角线相等 + 互相平分 ⇒ 四个角全相等，又是对角互补，所以都是直角。',
              eq: eqDiag ? '对角线相等 ⇒ 矩形 ✓' : '对角线不等 ⇒ 还不是矩形'
            },
            {
              title: '③ 菱形的判定（看对角线）',
              text: '平行四边形<b>对角线互相垂直</b> ⇒ 菱形。<br>（另外两条：有一组邻边相等；四条边相等。）<br>⚠️ 两条判据指向<b>不同</b>图形：「对角线相等」判矩形，「对角线垂直」判菱形，不能记混。',
              eq: perpDiag ? '对角线互相垂直 ⇒ 菱形 ✓' : '对角线不垂直 ⇒ 还不是菱形'
            },
            {
              title: '④ 正方形：两条判据都成立',
              text: '对角线相等 <b>且</b> 互相垂直 ⇒ 既是矩形又是菱形 ⇒ <b>正方形</b>。<br>所以「正方形 = 矩形 ∩ 菱形」不是巧合，而是两条判据同时成立的直接结果。',
              eq: q.isSq ? '对角线相等且互相垂直 ⇒ 正方形 ✓' : (q.isRect ? '目前只是矩形' : (q.isRhomb ? '目前只是菱形' : '目前只是平行四边形'))
            }
          ];
        },
        togglePlay() {},
        toggleMeasure() { ctx.toast('看两条对角线：矩形相等、菱形垂直'); },
        reset() { st.kind = 'rect'; st.b = 6; st.h = 3.4; st.s = 0; build(); },
        fit() { S.fit(S.fitPts); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) { if (p && p.kind) { st.kind = p.kind; build(); } }
      };
      window.__scene = api;
      return api;
    }
  };
})();
