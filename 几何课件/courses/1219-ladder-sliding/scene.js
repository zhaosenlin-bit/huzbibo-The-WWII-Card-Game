/* ============================================================
   梯子滑动与长度约束 —— 场景模块
   ------------------------------------------------------------
   情境：梯子长 L 靠着高 h 的墙，底端离墙 x。
        梯顶高度 y = √(L² − x²)（勾股定理）。
        够得着墙顶 ⟺ y ≥ h；临界位置 x* = √(L² − h²)。
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { h: 3, L: 5, x: 2, reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, RED = 0xc6372d, GREY = 0x9fb0c0;

      function build() {
        S.clear();
        const { h, L, x } = st;
        const y = Math.sqrt(Math.max(0, L * L - x * x));
        const reaches = y >= h - 1e-9;
        const xCrit = L * L > h * h ? Math.sqrt(L * L - h * h) : null;   // 临界底端距离

        const g = new ctx.THREE.Group();
        // 地面
        g.add(S.edge({ x: -1.5, y: 0 }, { x: Math.max(x, 3) + 1.5, y: 0 }, .07, GREY, .8));
        // 墙
        g.add(S.edge({ x: 0, y: 0 }, { x: 0, y: h + .6 }, .3, BLUE));
        // 墙顶
        g.add(S.edge({ x: 0, y: h }, { x: 0.9, y: h }, .07, GREY, .8));
        const lw = S.label('墙 ' + h.toFixed(1), '#2b3a52', .76); lw.position.set(-.9, h / 2, .3); g.add(lw);
        // 梯子
        const top = { x: 0, y }, foot = { x, y: 0 };
        g.add(S.edge(top, foot, .13, reaches ? COPPER : RED));
        g.add(S.dot(top, COPPER, .3)); g.add(S.dot(foot, COPPER, .3));
        const ll = S.label('梯 ' + L.toFixed(1), '#8a6238', .76); ll.position.set(x / 2 + .2, y / 2 + .5, .3); g.add(ll);
        // 梯顶高度标注
        const ly = S.label('y = ' + y.toFixed(2), reaches ? '#2f6b41' : '#c6372d', .76);
        ly.position.set(-.75, y / 2, .3); g.add(ly);
        /* ① 墙、地面、梯子围成直角三角形 */
        if (st.reveal >= 1) {
          const r = .3;
          g.add(S.edge({ x: 0, y: r }, { x: r, y: r }, .06, GREY));
          g.add(S.edge({ x: r, y: 0 }, { x: r, y: r }, .06, GREY));
          const la = S.label('直角三角形：梯 = 斜边 L', '#6b7a8c', .66);
          la.position.set(x * .42, h + 1.15, .3); g.add(la);
        }
        /* ② 勾股式里的三个量 */
        if (st.reveal >= 2) {
          g.add(S.edge({ x: 0, y: 0 }, { x: 0, y: y }, .05, GREEN, .8));
          const le = S.label('y² + x² = L²', '#2f6b41', .72);
          le.position.set(-1.5, y * .5 - .35, .3); g.add(le);
        }
        /* ③ 临界位置 */
        if (st.reveal >= 3 && xCrit != null) {
          const cTop = { x: 0, y: h };
          g.add(S.edge({ x: xCrit, y: 0 }, cTop, .06, GREEN, .85));
          const lm = S.label('临界 x* = ' + xCrit.toFixed(2), '#2f6b41', .7);
          lm.position.set(xCrit + .75, .35, .3); g.add(lm);
        }
        /* ④ 结论 */
        if (st.reveal >= 4) {
          const txt = xCrit == null ? 'L ≤ h：梯子比墙还短，怎么滑都够不着'
            : (reaches ? 'x ≤ ' + xCrit.toFixed(2) + ' 才够得着墙顶' : 'x > ' + xCrit.toFixed(2) + ' 已经够不着了');
          const lz = S.label(txt, xCrit == null ? '#c6372d' : (reaches ? '#2f6b41' : '#c6372d'), .7);
          lz.position.set(x * .5, -1.1, .3); g.add(lz);
        }
        S.root.add(g);

        ctx.setReadout(1, '梯顶高度 y', y.toFixed(2) + ' m');
        ctx.setReadout(2, '够得着墙顶吗', reaches ? '够得着' : '够不着');
        ctx.setHint(xCrit == null
          ? '梯子比墙还短（' + L.toFixed(1) + ' ≤ ' + h.toFixed(1) + '），无论怎么滑都够不着——先看梯长够不够。'
          : (reaches
            ? 'y = ' + y.toFixed(2) + ' ≥ 墙高 ' + h.toFixed(1) + '，够得着。底端再往远处滑到 x = ' + xCrit.toFixed(2) + ' 就刚好够不着了。'
            : 'y = ' + y.toFixed(2) + ' < 墙高 ' + h.toFixed(1) + '，够不着。底端要滑到不超过 x = ' + xCrit.toFixed(2) + ' 才够得到。'));
        buildFigure(h, L, x, y, xCrit, reaches);
        const pts = [{ x: 0, y: 0 }, { x: 0, y: h + .6 }, { x, y: 0 }, { x: 0, y }];
        S.setFitPts(pts); S.fit(pts);
      }

      function buildFigure(h, L, x, y, xCrit, reaches) {
        const plates = [TRI.M.plate([[0, 0], [0, h], [0.18, h], [0.18, 0]], 'blue')];
        const marks = [
          TRI.M.line({ x: 0, y: 0 }, { x: 0, y: h }, 'blue', { width: 2.4 }),
          TRI.M.line({ x: 0, y: y }, { x: x, y: 0 }, reaches ? 'copper' : 'red', { width: 2.4 }),
          TRI.M.line({ x: 0, y: h }, { x: 0.9, y: h }, 'copper', { width: 1.2, dash: true })
        ];
        if (xCrit != null) marks.push(TRI.M.line({ x: xCrit, y: 0 }, { x: 0, y: h }, 'green', { width: 1.1, dash: true }));
        const labels = [
          TRI.M.label({ x: -0.1, y: h / 2 }, 'h=' + h.toFixed(1), 'hi', { size: 10, dx: -14 }),
          TRI.M.label({ x: x / 2, y: y / 2 }, 'L=' + L.toFixed(1), 'copper', { size: 10, dx: 14 }),
          TRI.M.label({ x: x / 2, y: 0.1 }, 'x=' + x.toFixed(1), 'hi', { size: 10, dy: 12 })
        ];
        ctx.setFigure(ISO.flat({
          width: 300, height: 205, plates, marks, labels,
          caption: reaches ? ('y = ' + y.toFixed(2) + ' ≥ ' + h.toFixed(1) + '，够得着') : ('y = ' + y.toFixed(2) + ' < ' + h.toFixed(1) + '，够不着')
        }));
      }

      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) { st.h = parseFloat(all.h); st.L = parseFloat(all.L); st.x = parseFloat(all.x); }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          const { h, L, x } = st;
          const y = Math.sqrt(Math.max(0, L * L - x * x));
          const xCrit = L * L > h * h ? Math.sqrt(L * L - h * h) : null;
          return [
            {
              title: '① 把情境画成直角三角形',
              text: '墙、地面、梯子围成一个<b>直角三角形</b>（直角在墙根）。<br>两条直角边是<b>墙高 h</b> 和 <b>梯顶高度 y</b>，<b>斜边就是梯长 L</b>。',
              eq: '直角在墙根；斜边 = 梯长 L'
            },
            {
              title: '② 列勾股式',
              text: '由勾股定理：两条直角边的平方和 = 斜边的平方。<br>所以梯顶高度 <b>y = √(L² − x²)</b>——底端滑得越远，梯顶就越低。',
              eq: 'x² + y² = L²'
            },
            {
              title: '③ 求临界位置',
              text: xCrit == null
                ? '梯长 ' + L.toFixed(1) + ' 还没墙高 ' + h.toFixed(1) + ' 长，<b>怎么滑都够不着</b>——这种情形要先看量级，别急着套公式。'
                : '要够着墙顶就要 y ≥ h，也就是 x ≤ √(L² − h²) = <b>' + xCrit.toFixed(2) + '</b>。<br>这个 x 就是<b>临界位置</b>：再往远处滑一点，就永远够不着了。',
              eq: xCrit == null ? 'L ≤ h，无解' : ('x ≤ ' + xCrit.toFixed(2))
            },
            {
              title: '④ 回答题目',
              text: xCrit == null
                ? '结论：梯子比墙还短，无论怎么滑都够不着墙头。'
                : '结论：<b>梯底离墙不超过 ' + xCrit.toFixed(2) + ' m</b> 才够得着墙顶。<br>这类应用题的完整套路是：<b>建模 → 列式 → 求临界 → 检验</b>，四步都要写。',
              eq: xCrit == null ? '够不着' : ('够得着 ⇔ x ≤ ' + xCrit.toFixed(2))
            }
          ];
        },
        togglePlay() {},
        toggleMeasure() { ctx.toast('拖 x，看梯顶高度怎么变'); },
        reset() { st.h = 3; st.L = 5; st.x = 2; build(); },
        fit() { S.fit(S.fitPts); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) {}
      };
      window.__scene = api;
      return api;
    }
  };
})();
