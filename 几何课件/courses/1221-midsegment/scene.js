/* ============================================================
   三角形中位线与中点四边形 —— 场景模块
   ------------------------------------------------------------
   中位线定理：三角形两边中点的连线平行于第三边，且等于第三边的一半。
   中点四边形：四边形各边中点连成的四边形是平行四边形。
   模型一（mode=mid）：在 AB、AC 上各取一点（滑杆 t1、t2 可拖），连成 DE；
        拖「辅助线」看：过 D 作 DF ∥ BC，交 AC 于 F，F 与 E 重合才是中位线。
   模型二（mode=quad）：四边形各边中点连成 EFGH，看它为什么是平行四边形。
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { mode: 'mid', angA: 55, angB: 70, sideC: 7, t1: 0.5, t2: 0.5, reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, RED = 0xc6372d, GREY = 0x9fb0c0, PURPLE = 0x7a6ba8;
      const DEG = Math.PI / 180;

      function tick(g, p, color, w) {
        g.add(S.edge({ x: p.x, y: p.y - .24 }, { x: p.x, y: p.y + .24 }, w || .05, color));
      }

      function build() {
        S.clear();
        if (st.mode === 'quad') buildQuad(); else buildMid();
      }

      /* ================= 模型一：中位线 ================= */
      function buildMid() {
        const t = TRI.compute({ angA: st.angA, angB: st.angB, sideC: st.sideC });
        const A = t.A, B = t.B, C = t.C;
        const D = { x: A.x + (B.x - A.x) * st.t1, y: A.y + (B.y - A.y) * st.t1 };
        const E = { x: A.x + (C.x - A.x) * st.t2, y: A.y + (C.y - A.y) * st.t2 };
        /* 过 D 作 DF ∥ BC，交 AC 于 F：AF/AC = AD/AB = t1 */
        const F = { x: A.x + (C.x - A.x) * st.t1, y: A.y + (C.y - A.y) * st.t1 };
        const de = Math.hypot(E.x - D.x, E.y - D.y);
        const bc = t.a;
        const isMid = Math.abs(st.t1 - .5) < 1e-6 && Math.abs(st.t2 - .5) < 1e-6;
        const same = Math.abs(F.x - E.x) < 1e-6 && Math.abs(F.y - E.y) < 1e-6;

        const g = new ctx.THREE.Group();
        g.add(S.fill([A, B, C], BLUE, .15));
        g.add(S.edge(A, B, .09, BLUE)); g.add(S.edge(A, C, .09, BLUE)); g.add(S.edge(B, C, .09, BLUE));
        g.add(S.dot(A, BLUE, .3)); g.add(S.dot(B, BLUE, .3)); g.add(S.dot(C, BLUE, .3));
        const la = S.label('A', '#2b3a52', .88); la.position.set(A.x - .6, A.y - .6, .3); g.add(la);
        const lb = S.label('B', '#2b3a52', .88); lb.position.set(B.x + .5, B.y - .6, .3); g.add(lb);
        const lc = S.label('C', '#2b3a52', .88); lc.position.set(C.x + .4, C.y + .5, .3); g.add(lc);

        /* DE */
        g.add(S.edge(D, E, isMid ? .1 : .08, isMid ? GREEN : COPPER, isMid ? 1 : .9));
        g.add(S.dot(D, isMid ? GREEN : COPPER, .3)); g.add(S.dot(E, isMid ? GREEN : COPPER, .3));
        const ld = S.label('D', isMid ? '#2f6b41' : '#8a6238', .88); ld.position.set(D.x + .4, D.y - .7, .3); g.add(ld);
        const le = S.label('E', isMid ? '#2f6b41' : '#8a6238', .88); le.position.set(E.x + .4, E.y + .7, .3); g.add(le);
        const lm = S.label('DE = ' + de.toFixed(2), isMid ? '#2f6b41' : '#8a6238', .78);
        lm.position.set((D.x + E.x) / 2, (D.y + E.y) / 2 + .5, .3); g.add(lm);
        const lbc = S.label('BC = ' + bc.toFixed(2), '#2b3a52', .78);
        lbc.position.set((B.x + C.x) / 2, (B.y + C.y) / 2 + .8, .3); g.add(lbc);

        /* ① 中点标记 AD = DB、AE = EC */
        if (st.reveal >= 1) {
          const m1 = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
          const m2 = { x: (A.x + C.x) / 2, y: (A.y + C.y) / 2 };
          const l1 = S.label('D 是中点', '#6a5c92', .66); l1.position.set(m1.x - 1.2, m1.y - .6, .3); g.add(l1);
          const l2 = S.label('E 是中点', '#6a5c92', .66); l2.position.set(m2.x + 1.0, m2.y + .3, .3); g.add(l2);
          tick(g, { x: (A.x + D.x) / 2, y: (A.y + D.y) / 2 }, PURPLE);
          tick(g, { x: (D.x + B.x) / 2, y: (D.y + B.y) / 2 }, PURPLE);
          tick(g, { x: (A.x + E.x) / 2, y: (A.y + E.y) / 2 }, PURPLE);
          tick(g, { x: (E.x + C.x) / 2, y: (E.y + C.y) / 2 }, PURPLE);
        }
        /* ② 辅助线 DF ∥ BC */
        if (st.reveal >= 2) {
          g.add(S.edge(D, F, .06, PURPLE, .95));
          g.add(S.dot(F, PURPLE, .28));
          const lf = S.label('F（过 D 作 DF ∥ BC）', '#6a5c92', .66);
          lf.position.set(F.x + .9, F.y + .5, .3); g.add(lf);
        }
        /* ③ F 与 E 重合 */
        if (st.reveal >= 3) {
          const l3 = S.label(same ? 'F 与 E 重合 ⇒ DE ∥ BC ✓' : 'F 与 E 不重合 ⇒ DE 不平行于 BC',
            same ? '#2f6b41' : '#c6372d', .7);
          l3.position.set(A.x + 1.0, A.y - 1.5, .3); g.add(l3);
        }
        /* ④ 长度 */
        if (st.reveal >= 4) {
          const l4 = S.label(isMid
            ? 'DE = ½BC = ' + (bc / 2).toFixed(2) + ' ✓'
            : 'DE = ' + de.toFixed(2) + '，BC ÷ 2 = ' + (bc / 2).toFixed(2) + (Math.abs(de - bc / 2) < 1e-6 ? ' ✓' : ' ✗'),
            isMid ? '#2f6b41' : '#c6372d', .72);
          l4.position.set(A.x + 1.2, A.y - 2.6, .3); g.add(l4);
        }
        S.root.add(g);

        ctx.setReadout(1, 'DE', de.toFixed(2) + ' cm');
        ctx.setReadout(2, 'BC 的一半', (bc / 2).toFixed(2) + ' cm');
        ctx.setMode('三角形中位线');
        ctx.setPill(isMid ? 'D、E 都是中点 ⇒ DE 是中位线' : (same ? 'DE ∥ BC，但两点不都是中点' : 'DE 还不够格'));
        ctx.setHint(isMid
          ? 'D、E 都是中点：DE 平行于 BC，且 DE = BC ÷ 2 = ' + (bc / 2).toFixed(2) + '。点「揭示」看证明怎么走的。'
          : (same
            ? 'DE 平行于 BC，但 D、E 还不是中点，长度 ' + de.toFixed(2) + ' 也不等于 BC ÷ 2。'
            : 'DE 不平行于 BC——中位线要求两个点<b>都在中点</b>上。'));
        buildFigure(A, B, C, D, E, F, de, bc, isMid, same, st.reveal);
        S.setFitPts([A, B, C, D, E]); S.fit([A, B, C]);
      }

      /* ================= 模型二：中点四边形 ================= */
      function buildQuad() {
        const b = 7, h = 4.2, s = 1.6;
        const A = { x: 0, y: 0 }, B = { x: b, y: 0 }, C = { x: b + s, y: h }, D = { x: s, y: h };
        const mid = (P, Q) => ({ x: (P.x + Q.x) / 2, y: (P.y + Q.y) / 2 });
        const E = mid(A, B), F = mid(B, C), G = mid(C, D), H = mid(D, A);
        const K1 = mid(A, C), K2 = mid(B, D);      // 两条对角线的中点（重合）
        const isParallelogram = Math.abs(K1.x - K2.x) < 1e-6 && Math.abs(K1.y - K2.y) < 1e-6;

        const g = new ctx.THREE.Group();
        g.add(S.fill([A, B, C, D], BLUE, .12));
        [A, B, C, D].forEach((p, i) => {
          const a = [B, C, D, A][i];
          g.add(S.edge(p, a, .09, BLUE));
          g.add(S.dot(p, BLUE, .3));
          const s2 = S.label('ABCD'[i], '#2b3a52', .88);
          s2.position.set(p.x + (i === 0 ? -.7 : .7), p.y + (i === 3 ? .6 : -.6), .3);
          g.add(s2);
        });
        /* ① 连各边中点 */
        if (st.reveal >= 1) {
          [E, F, G, H].forEach(p => g.add(S.dot(p, GREEN, .3)));
          g.add(S.edge(E, F, .1, GREEN)); g.add(S.edge(F, G, .1, GREEN));
          g.add(S.edge(G, H, .1, GREEN)); g.add(S.edge(H, E, .1, GREEN));
          ['E', 'F', 'G', 'H'].forEach((n, i) => {
            const p = [E, F, G, H][i];
            const s3 = S.label(n, '#2f6b41', .82);
            s3.position.set(p.x + .55, p.y + .45, .3); g.add(s3);
          });
        }
        /* ② 取对角线中点 K */
        if (st.reveal >= 2) {
          g.add(S.dot(K1, PURPLE, .34));
          const lk = S.label('K（对角线中点）', '#6a5c92', .66);
          lk.position.set(K1.x + 1.1, K1.y - .2, .3); g.add(lk);
        }
        /* ③ EK 与 FH 都过 K 且相等 */
        if (st.reveal >= 3) {
          g.add(S.edge(E, K1, .06, PURPLE, .95));
          g.add(S.edge(H, K1, .06, PURPLE, .95));
          const l1 = S.label('EK = ½BD', '#6a5c92', .62);
          l1.position.set((E.x + K1.x) / 2 - 1.0, (E.y + K1.y) / 2 - .5, .3); g.add(l1);
          const l2 = S.label('FH = ½BD', '#6a5c92', .62);
          l2.position.set((F.x + K1.x) / 2 + .4, (F.y + K1.y) / 2 + .45, .3); g.add(l2);
        }
        /* ④ 结论：对角线互相平分 → 平行四边形 */
        if (st.reveal >= 4) {
          g.add(S.edge(E, G, .055, GREY, .9));
          g.add(S.edge(F, H, .055, GREY, .9));
          const l3 = S.label('对角线互相平分 ⇒ EFGH 是平行四边形 ✓', '#2f6b41', .7);
          l3.position.set(1.2, -1.5, .3); g.add(l3);
        }
        S.root.add(g);

        const ef = Math.hypot(F.x - E.x, F.y - E.y);
        const eh = Math.hypot(H.x - E.x, H.y - E.y);
        ctx.setReadout(1, 'EF（一边）', ef.toFixed(2) + ' cm');
        ctx.setReadout(2, 'EH（另一边）', eh.toFixed(2) + ' cm');
        ctx.setMode('中点四边形');
        ctx.setPill(isParallelogram ? 'EFGH 是平行四边形' : '不是平行四边形');
        ctx.setHint('四边形各边中点连成的 EFGH：两条对角线 EG、FH <b>互相平分</b>，所以它是<b>平行四边形</b>（不是矩形也不是菱形，除非原四边形有特殊形状）。');
        buildFigureQuad(A, B, C, D, E, F, G, H, K1, st.reveal);
        S.setFitPts([A, B, C, D]); S.fit([A, B, C, D]);
      }

      function buildFigure(A, B, C, D, E, F, de, bc, isMid, same, reveal) {
        const plates = [TRI.M.plate([[A.x, A.y], [B.x, B.y], [C.x, C.y]], 'blue')];
        const marks = [
          TRI.M.line(A, B, 'blue', { width: 1.7 }),
          TRI.M.line(A, C, 'blue', { width: 1.7 }),
          TRI.M.line(B, C, 'blue', { width: 1.7 }),
          TRI.M.line(D, E, isMid ? 'green' : 'copper', { width: isMid ? 2.4 : 1.7 }),
          TRI.M.dot(D, isMid ? 'green' : 'copper', 2.6),
          TRI.M.dot(E, isMid ? 'green' : 'copper', 2.6)
        ];
        const labels = [
          TRI.M.label(D, 'D', isMid ? 'green' : 'copper', { size: 11, dx: -9, dy: 8 }),
          TRI.M.label(E, 'E', isMid ? 'green' : 'copper', { size: 11, dx: 9, dy: -8 }),
          TRI.M.label({ x: (D.x + E.x) / 2, y: (D.y + E.y) / 2 }, 'DE=' + de.toFixed(2), isMid ? 'green' : 'copper', { size: 10, dy: 7 })
        ];
        if (reveal >= 2) {
          marks.push(TRI.M.line(D, { x: A.x + (C.x - A.x) * st.t1, y: A.y + (C.y - A.y) * st.t1 }, 'purple', { width: 1.2, dash: true }));
        }
        ctx.setFigure(ISO.flat({
          width: 300, height: 205, plates, marks, labels,
          caption: isMid ? ('中位线：DE = BC ÷ 2 = ' + (bc / 2).toFixed(2)) : '还没到中点'
        }));
      }

      function buildFigureQuad(A, B, C, D, E, F, G, H, K1, reveal) {
        const plates = [TRI.M.plate([[A.x, A.y], [B.x, B.y], [C.x, C.y], [D.x, D.y]], 'blue')];
        const marks = [
          TRI.M.line(A, B, 'blue', { width: 1.7 }), TRI.M.line(B, C, 'blue', { width: 1.7 }),
          TRI.M.line(C, D, 'blue', { width: 1.7 }), TRI.M.line(D, A, 'blue', { width: 1.7 })
        ];
        const labels = [];
        if (reveal >= 1) {
          marks.push(TRI.M.line(E, F, 'green', { width: 2.2 }), TRI.M.line(F, G, 'green', { width: 2.2 }));
          marks.push(TRI.M.line(G, H, 'green', { width: 2.2 }), TRI.M.line(H, E, 'green', { width: 2.2 }));
          marks.push(TRI.M.dot(E, 'green', 2.6), TRI.M.dot(F, 'green', 2.6), TRI.M.dot(G, 'green', 2.6), TRI.M.dot(H, 'green', 2.6));
          labels.push(TRI.M.label(E, 'E', 'green', { size: 10, dx: 7, dy: -6 }));
          labels.push(TRI.M.label(G, 'G', 'green', { size: 10, dx: 7, dy: -6 }));
        }
        if (reveal >= 2) marks.push(TRI.M.dot(K1, 'purple', 3));
        if (reveal >= 4) {
          marks.push(TRI.M.line(E, G, 'hi', { width: 1.2, dash: true }));
          marks.push(TRI.M.line(F, H, 'hi', { width: 1.2, dash: true }));
        }
        ctx.setFigure(ISO.flat({
          width: 300, height: 205, plates, marks, labels,
          caption: '各边中点连成 EFGH ⇒ 平行四边形'
        }));
      }

      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) {
            if (all.mode) st.mode = String(all.mode);
            st.angA = parseFloat(all.angA); st.angB = parseFloat(all.angB); st.sideC = parseFloat(all.sideC);
            st.t1 = parseFloat(all.t1); st.t2 = parseFloat(all.t2);
          }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          const t = TRI.compute({ angA: st.angA, angB: st.angB, sideC: st.sideC });
          const isMid = Math.abs(st.t1 - .5) < 1e-6 && Math.abs(st.t2 - .5) < 1e-6;
          if (st.mode === 'quad') {
            return [
              {
                title: '① 各边中点连起来',
                text: '四边形 ABCD 的四条边各取中点 E、F、G、H，顺次连成 EFGH。<br>要问的是：EFGH 是什么图形？',
                eq: 'E、F、G、H 分别是 AB、BC、CD、DA 的中点'
              },
              {
                title: '② 看两条对角线的中点',
                text: '取 AC 和 BD 的中点 K。在 △ABC 中，E、K 分别是 AB、AC 的中点，所以 <b>EK ∥ BC 且 EK = ½BC</b>；<br>在 △ACD 中同理，<b>HK ∥ AC 且 HK = ½AC</b>。',
                eq: 'EK = HK，且两条对角线 EG、FH 都过 K'
              },
              {
                title: '③ EFGH 的对角线互相平分',
                text: 'EG 和 FH 是 EFGH 的两条对角线，它们的交点正好是 K——也就是<b>互相平分</b>。',
                eq: 'EG 与 FH 互相平分'
              },
              {
                title: '④ 所以是平行四边形',
                text: '对角线互相平分的四边形是<b>平行四边形</b>，所以 EFGH 是平行四边形。<br>⚠️ 它<b>不一定</b>是矩形或菱形——除非原四边形有特殊形状（正方形的中点四边形是菱形，矩形的对角线相等时中点四边形是矩形）。',
                eq: 'EFGH 是平行四边形'
              }
            ];
          }
          return [
            {
              title: '① 中位线是什么',
              text: '连接三角形<b>两边中点</b>的那条线段。D、E 分别是 AB、AC 的中点，DE 就是 △ABC 的中位线。',
              eq: 'AD = DB，AE = EC'
            },
            {
              title: '② 添一条辅助线',
              text: '过 D 作 <b>DF ∥ BC</b>，交 AC 于 F。<br>于是 △ADF ∽ △ABC（两角对应相等），相似比就是 <b>AD/AB</b>。',
              eq: 'DF ∥ BC ⇒ △ADF ∽ △ABC'
            },
            {
              title: '③ 由相似得长度',
              text: '由相似得 <b>AF/AC = DF/BC = AD/AB</b>。<br>D 是中点时 AD/AB = ½，于是 AF = ½AC = AE——<b>F 与 E 重合</b>，所以 DF 就是 DE。<br>因此 DE ∥ BC，且 DE = DF = ½BC。',
              eq: 'DE ∥ BC，DE = ½BC'
            },
            {
              title: '④ 逆定理与中点四边形',
              text: '反过来也对：<b>DE ∥ BC 且 DE = ½BC</b> 时，D、E 一定是 AB、AC 的中点。<br>把同一套思路放到四边形上，就得到<b>中点四边形</b>：四边形各边中点连成的四边形是平行四边形。<br>切记「中位线定理」有方向性：<b>中点 ⇒ 平行且一半</b>，反过来也成立。',
              eq: isMid ? 'DE = ' + (t.a / 2).toFixed(2) + ' = BC ÷ 2 ✓' : 'DE = BC ÷ 2（当前两点还不在中点）'
            }
          ];
        },
        togglePlay() {},
        toggleMeasure() { ctx.toast('把 t1、t2 拖到 0.5，看 DE 变成中位线'); },
        reset() { st.mode = 'mid'; st.angA = 55; st.angB = 70; st.sideC = 7; st.t1 = .5; st.t2 = .5; st.reveal = 0; build(); },
        fit() { S.fit(S.fitPts); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) {
          if (!p) return;
          if (p.mode) st.mode = p.mode;
          if (p.t1 != null) st.t1 = parseFloat(p.t1);
          if (p.t2 != null) st.t2 = parseFloat(p.t2);
          build();
        }
      };
      window.__scene = api;
      return api;
    }
  };
})();
