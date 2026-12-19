/* ============================================================
   垂直平分线与等距点集 —— 场景模块
   ------------------------------------------------------------
   性质：线段垂直平分线上的点与两端点距离相等。
   判定：到线段两端距离相等的点在这条垂直平分线上。
   模型：线段 AB，P 在平面上滑动；读出 PA、PB，
        P 落在垂直平分线上时两者相等，离开就不等。
   揭示四步：
     ① 连 PA、PB
     ② 设垂足 C（垂直平分线过 AB 的中点）：标出两个直角
     ③ 标出 AC = CB（C 是中点）
     ④ 由 SAS 得两个三角形全等 → PA = PB
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { len: 6, px: 0, py: 2.4, reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, RED = 0xc6372d, GREY = 0x9fb0c0, PURPLE = 0x7a6ba8;

      function rightMark(g, p, u, w, color) {
        const s = 0.34;
        const a = { x: p.x + u.x * s, y: p.y + u.y * s };
        const b = { x: p.x + u.x * s + w.x * s, y: p.y + u.y * s + w.y * s };
        const c = { x: p.x + w.x * s, y: p.y + w.y * s };
        g.add(S.edge(a, b, .045, color));
        g.add(S.edge(c, b, .045, color));
      }
      /** 在线段上画一道"等长记号"（一小段垂直短线） */
      function tick(g, p, color) {
        g.add(S.edge({ x: p.x, y: p.y - .22 }, { x: p.x, y: p.y + .22 }, .05, color));
      }

      function build() {
        S.clear();
        const A = { x: -st.len / 2, y: 0 }, B = { x: st.len / 2, y: 0 };
        const C = { x: 0, y: 0 };                       // 中点 = 垂足
        const P = { x: st.px, y: st.py };
        const dA = Math.hypot(P.x - A.x, P.y - A.y);
        const dB = Math.hypot(P.x - B.x, P.y - B.y);
        const on = Math.abs(st.px) < 1e-6;

        const g = new ctx.THREE.Group();
        /* 线段 AB */
        g.add(S.edge(A, B, .11, BLUE));
        g.add(S.dot(A, BLUE, .34)); g.add(S.dot(B, BLUE, .34));
        /* 垂直平分线 */
        g.add(S.edge({ x: 0, y: -4.2 }, { x: 0, y: 4.2 }, .06, COPPER, .8));
        const lax = S.label('垂直平分线', '#a67c4c', .68);
        lax.position.set(0, 4.2, .3); g.add(lax);

        /* ① 连 PA、PB */
        if (st.reveal >= 1) {
          g.add(S.edge(P, A, .08, on ? GREEN : RED, on ? 1 : .95));
          g.add(S.edge(P, B, .08, on ? GREEN : RED, on ? 1 : .95));
        }
        g.add(S.dot(P, BLUE, .34));
        const lp = S.label('P', '#2b3a52', .92); lp.position.set(P.x + .55, P.y + .75, .3); g.add(lp);
        const la = S.label('A', '#2b3a52', .92); la.position.set(A.x - .7, A.y - .75, .3); g.add(la);
        const lb = S.label('B', '#2b3a52', .92); lb.position.set(B.x + .7, B.y - .75, .3); g.add(lb);

        /* ② 垂足 C 与两个直角 */
        if (st.reveal >= 2) {
          g.add(S.edge(P, C, .05, PURPLE, .9));           // PC
          g.add(S.dot(C, PURPLE, .26));
          rightMark(g, C, { x: 1, y: 0 }, { x: 0, y: 1 }, PURPLE);
          const lc = S.label('C 中点', '#6a5c92', .68);
          lc.position.set(C.x + 1.05, C.y - .6, .3); g.add(lc);
        }
        /* ③ AC = CB */
        if (st.reveal >= 3) {
          tick(g, { x: (A.x + C.x) / 2, y: 0 }, COPPER);
          tick(g, { x: (C.x + B.x) / 2, y: 0 }, COPPER);
          const lt = S.label('AC = CB', '#a67c4c', .66);
          lt.position.set(C.x, C.y - 1.05, .3); g.add(lt);
        }
        /* ④ 结论 */
        if (st.reveal >= 4) {
          const ld = S.label(dA.toFixed(2), on ? '#2f6b41' : '#c6372d', .78);
          ld.position.set((P.x + A.x) / 2 + .1, (P.y + A.y) / 2 + .55, .3); g.add(ld);
          const ld2 = S.label(dB.toFixed(2), on ? '#2f6b41' : '#c6372d', .78);
          ld2.position.set((P.x + B.x) / 2 + .1, (P.y + B.y) / 2 + .55, .3); g.add(ld2);
          const lc2 = S.label(on ? 'SAS ⇒ △PCA ≌ △PCB ⇒ PA = PB ✓' : 'P 离开平分线 ⇒ PA ≠ PB',
            on ? '#2f6b41' : '#c6372d', .68);
          lc2.position.set(0, 2.0, .3); g.add(lc2);
        }
        if (st.reveal < 2) {
          const lm = S.label('中点', '#8a6238', .7); lm.position.set(.3, -.85, .3); g.add(lm);
        }
        S.root.add(g);

        ctx.setReadout(1, 'PA', dA.toFixed(2) + ' cm');
        ctx.setReadout(2, 'PB', dB.toFixed(2) + ' cm');
        ctx.setMode('垂直平分线与等距点集');
        ctx.setPill(on ? 'P 在垂直平分线上：PA = PB' : 'P 已离开垂直平分线：PA ≠ PB');
        ctx.setHint(on
          ? 'P 在垂直平分线上：PA = PB = ' + dA.toFixed(2) + '。点「揭示」看证明怎么一步步走。'
          : 'P 离开了垂直平分线，PA ≠ PB（' + dA.toFixed(2) + ' ≠ ' + dB.toFixed(2) + '）——所以到两端等距的点必在这条线上。');
        buildFigure(A, B, C, P, dA, dB, on, st.reveal);
        S.setFitPts([A, B, { x: 0, y: -4.2 }, { x: 0, y: 4.2 }, P]);
        S.fit([A, B, { x: 0, y: -4.2 }, { x: 0, y: 4.2 }, P]);
      }

      function buildFigure(A, B, C, P, dA, dB, on, reveal) {
        const plates = [TRI.M.plate([[A.x, A.y], [B.x, B.y]], 'blue')];
        const marks = [
          TRI.M.line({ x: 0, y: -4.2 }, { x: 0, y: 4.2 }, 'copper', { width: 1.4, dash: true }),
          TRI.M.dot(P, 'blue', 3),
          TRI.M.dot(A, 'blue', 2.6), TRI.M.dot(B, 'blue', 2.6)
        ];
        const labels = [
          TRI.M.label(P, 'P', 'hi', { size: 12, dx: 8, dy: -7 }),
          TRI.M.label(A, 'A', 'hi', { size: 12, dx: -8, dy: 8 }),
          TRI.M.label(B, 'B', 'hi', { size: 12, dx: 8, dy: 8 })
        ];
        if (reveal >= 1) {
          marks.push(TRI.M.line(P, A, on ? 'green' : 'red', { width: 1.9 }));
          marks.push(TRI.M.line(P, B, on ? 'green' : 'red', { width: 1.9 }));
        }
        if (reveal >= 2) {
          marks.push(TRI.M.line(P, C, 'purple', { width: 1.3 }));
          marks.push(TRI.M.dot(C, 'purple', 2.8));
          marks.push(TRI.M.right(C, { x: C.x + .6, y: C.y }, { x: C.x, y: C.y + .6 }, 'purple'));
          labels.push(TRI.M.label(C, 'C', 'purple', { size: 10, dx: -8, dy: 7 }));
        }
        if (reveal >= 3) {
          marks.push(TRI.M.line({ x: (A.x + C.x) / 2, y: -.22 }, { x: (A.x + C.x) / 2, y: .22 }, 'copper', { width: 1.6 }));
          marks.push(TRI.M.line({ x: (C.x + B.x) / 2, y: -.22 }, { x: (C.x + B.x) / 2, y: .22 }, 'copper', { width: 1.6 }));
        }
        if (reveal >= 4) {
          labels.push(TRI.M.label({ x: (P.x + A.x) / 2, y: (P.y + A.y) / 2 }, dA.toFixed(2), on ? 'green' : 'red', { size: 10, dy: 7 }));
          labels.push(TRI.M.label({ x: (P.x + B.x) / 2, y: (P.y + B.y) / 2 }, dB.toFixed(2), on ? 'green' : 'red', { size: 10, dy: 7 }));
        }
        ctx.setFigure(ISO.flat({
          width: 300, height: 205, plates, marks, labels,
          caption: on ? ('P 在垂直平分线上：PA = PB = ' + dA.toFixed(2)) : 'P 离开垂直平分线：PA ≠ PB'
        }));
      }

      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) { st.len = parseFloat(all.len); st.px = parseFloat(all.px); st.py = parseFloat(all.py); }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          const on = Math.abs(st.px) < 1e-6;
          return [
            {
              title: '① 垂直平分线是什么',
              text: '线段 AB 的<b>垂直平分线</b>：<b>经过 AB 的中点</b>，并且<b>与 AB 垂直</b>的那条直线。设垂足（也是中点）为 C。',
              eq: 'CD ⟂ AB 且 AC = CB'
            },
            {
              title: '② 两个直角',
              text: '因为 PC 在垂直平分线上，而垂直平分线 ⟂ AB，所以 <b>∠PCA = ∠PCB = 90°</b>。<br>两个直角三角形 △PCA 和 △PCB 就摆好了。',
              eq: '∠PCA = ∠PCB = 90°'
            },
            {
              title: '③ 由 SAS 得全等',
              text: '在 △PCA 和 △PCB 中：<br><b>AC = CB</b>（C 是 AB 的中点）、<br><b>PC = PC</b>（公共边）、<br><b>∠PCA = ∠PCB = 90°</b>（夹角相等）。<br>由 <b>SAS</b> 得 △PCA ≌ △PCB。',
              eq: 'AC = CB，PC = PC，∠PCA = ∠PCB ⇒ SAS'
            },
            {
              title: '④ 对应边相等 → 性质成立',
              text: on
                ? '全等三角形的对应边相等，所以 <b>PA = PB</b>——这就是垂直平分线的性质。<br>反过来用就是判定：<b>到线段两端距离相等的点，必在这条垂直平分线上</b>。'
                : 'P 离开垂直平分线后，PC 不再垂直 AB，两个直角不成立，全等用不上，PA 与 PB 就不相等了。<br>这正好说明判定方向：<b>PA = PB ⇒ P 在垂直平分线上</b>。',
              eq: on ? 'PA = PB ✓' : 'PA ≠ PB（反例）'
            }
          ];
        },
        togglePlay() {},
        toggleMeasure() { ctx.toast('横向拖 P：在线上时两段距离始终相等') },
        reset() { st.len = 6; st.px = 0; st.py = 2.4; st.reveal = 0; build(); },
        fit() { S.fit(S.fitPts); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) {
          if (!p) return;
          if (p.len != null) st.len = parseFloat(p.len);
          if (p.px != null) st.px = parseFloat(p.px);
          if (p.py != null) st.py = parseFloat(p.py);
          build();
        }
      };
      window.__scene = api;
      return api;
    }
  };
})();
