/* ============================================================
   最短路径（将军饮马） —— 场景模块
   ------------------------------------------------------------
   河岸是一条直线 l，渡口 P 必须在 l 上；A 是军营，C 是家。
   两种情形：
     · 同岸（same）：P 不能直接连 AC —— 渡口被河岸卡住了。
       作 C 关于 l 的对称点 C′，则对 l 上任意 P 有 PC = PC′，
       于是 AP + PC = AP + PC′ ≥ AC′，
       当 A、P、C′ 共线时取等号。
     · 对岸（opp）：直接连 AC 即可，
       AP + PC ≥ AC（三角形任意两边之和大于第三边），
       当 P 在 AC 上（即 AC 与 l 的交点）时取等号。

   ★ 折纸模型（本课的主模型）：
     把写着 C 的那张纸片<b>沿河岸翻过去</b>——纸片绕折痕 l 旋转，
     C 落到 C′ 的位置。因为折叠是刚体运动，纸片上各点到折痕的距离不变，
     所以 PC = PC′。折完以后，AP + PC 变成 AP + PC′，
     这条<b>折线</b>在 A、P、C′ 共线时被拉直，此时最短。
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { variant: 'same', p: -1.6, fold: 0, reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, RED = 0xc6372d, GREY = 0x9fb0c0, PURPLE = 0x7a6ba8;

      const V = {
        same: {
          name: 'A、C 在同一岸',
          A: { x: -2, y: 3 }, C: { x: 1, y: 1 }, Cp: { x: 1, y: -1 },
          p0: { x: 0.25, y: 0 }, min: 5, minName: 'AC′'
        },
        opp: {
          name: 'A、C 在河的两岸',
          A: { x: -2.5, y: 2.2 }, C: { x: 1.5, y: -0.8 }, Cp: null,
          p0: { x: 0.4333, y: 0 }, min: 5, minName: 'AC'
        }
      };

      function dash(g, p, q, color, width, seg) {
        const L = Math.hypot(q.x - p.x, q.y - p.y) || .001;
        const ux = (q.x - p.x) / L, uy = (q.y - p.y) / L;
        let t = 0;
        while (t < L) {
          const t2 = Math.min(L, t + seg);
          g.add(S.edge({ x: p.x + ux * t, y: p.y + uy * t },
            { x: p.x + ux * t2, y: p.y + uy * t2 }, width, color));
          t = t2 + seg * .8;
        }
      }

      /** 绕河岸（x 轴）旋转 φ：y 乘 cosφ，再加一点横向错位做出立体感 */
      function rot(pt, phi, skew) {
        const c = Math.cos(phi), s = Math.sin(phi);
        return { x: pt.x + pt.y * s * skew, y: pt.y * c };
      }

      let playRAF = null;
      function stopPlay() { if (playRAF) { cancelAnimationFrame(playRAF); playRAF = null; } }

      function build() {
        S.clear();
        const v = V[st.variant] || V.same;
        const P = { x: st.p, y: 0 };
        const same = st.variant === 'same';
        const phi = same ? st.fold * Math.PI / 180 : 0;
        const SK = 0.3;                                  // 假透视：让折叠看得出立体

        /* 折起来之后的 C 在哪 */
        const Cf = same ? rot(v.C, phi, SK) : v.C;
        const AP = Math.hypot(P.x - v.A.x, P.y - v.A.y);
        const PC = Math.hypot(P.x - Cf.x, Cf.y - P.y);
        const sum = AP + PC;
        const gap = sum - v.min;
        const atBest = Math.abs(st.p - v.p0.x) < 0.06;

        const g = new ctx.THREE.Group();

        /* 岸线以下的一侧（对岸） */
        g.add(S.fill([{ x: -7, y: 0 }, { x: 7, y: 0 }, { x: 7, y: -2.6 }, { x: -7, y: -2.6 }], GREY, .12));
        /* 河岸直线 l —— 折痕，加粗一点 */
        g.add(S.edge({ x: -7, y: 0 }, { x: 7, y: 0 }, .11, 0x2f5a86));
        const ll = S.label(same ? '河岸 l（折痕）' : '河岸 l', '#2f5a86', .68);
        ll.position.set(-5.2, .6, .3); g.add(ll);

        /* ★ 写着 C 的那张纸片 */
        if (same) {
          const w = .85;
          const strip = [
            { x: v.C.x - w, y: 0 }, { x: v.C.x + w, y: 0 },
            { x: v.C.x + w, y: v.C.y + .45 }, { x: v.C.x - w, y: v.C.y + .45 }
          ].map(p => rot(p, phi, SK));
          g.add(S.fill(strip, COPPER, .2));
          for (let i = 0; i < strip.length; i++) g.add(S.edge(strip[i], strip[(i + 1) % strip.length], .06, COPPER, .9));
          /* 原位置的虚影 */
          if (phi > 0.02) {
            const ghost = [
              { x: v.C.x - w, y: 0 }, { x: v.C.x + w, y: 0 },
              { x: v.C.x + w, y: v.C.y + .45 }, { x: v.C.x - w, y: v.C.y + .45 }
            ];
            for (let i = 0; i < ghost.length; i++) dash(g, ghost[i], ghost[(i + 1) % ghost.length], GREY, .03, .22);
          }
          /* C 走过的圆弧 */
          if (phi > 0.02) {
            const N = 26, pts = [];
            for (let i = 0; i <= N; i++) pts.push(rot(v.C, phi * i / N, SK));
            for (let i = 0; i < pts.length - 1; i++) g.add(S.edge(pts[i], pts[i + 1], .03, GREY, .9));
          }
          /* 折痕上的「铰链」记号 */
          for (let i = -1; i <= 1; i += 2) {
            g.add(S.edge({ x: v.C.x + i * w * .7, y: 0 }, { x: v.C.x + i * w * .7, y: i * .22 }, .04, GREY, .9));
          }
        }

        /* A */
        g.add(S.dot(v.A, BLUE, .32));
        const la = S.label('A 军营', '#355c8a', .72); la.position.set(v.A.x - .1, v.A.y + .78, .3); g.add(la);

        /* C（跟着纸片走） */
        g.add(S.dot(Cf, COPPER, .32));
        const folded = phi > 1.55;
        const lc = S.label(folded ? 'C′（折过去的 C）' : 'C 家', '#a67c4c', .72);
        lc.position.set(Cf.x + .2, Cf.y + (folded ? -.9 : .86), .3); g.add(lc);

        /* AP 与 PC（PC 跟着纸片走） */
        g.add(S.edge(v.A, P, .09, BLUE));
        g.add(S.edge(P, Cf, .09, folded ? PURPLE : COPPER));

        /* 渡口 P */
        g.add(S.dot(P, RED, .3));
        const lp = S.label('P 渡口', '#c6372d', .72); lp.position.set(P.x, -.78, .3); g.add(lp);

        /* 揭示 1：作图的依据 */
        if (st.reveal >= 1) {
          if (same) {
            g.add(S.edge(v.C, v.Cp, .06, PURPLE, .85));
            g.add(S.dot(v.Cp, PURPLE, .28));
            const lc2 = S.label(folded ? 'C′' : 'C′ 对称点', '#6a5c92', .7);
            lc2.position.set(folded ? v.Cp.x - 1.45 : v.Cp.x + .35, v.Cp.y - .8, .3); g.add(lc2);
            dash(g, v.A, v.Cp, PURPLE, .07, .55);
            const H = { x: v.C.x, y: 0 };
            g.add(S.edge({ x: H.x + .42, y: H.y }, { x: H.x + .42, y: H.y - .42 }, .05, PURPLE));
            g.add(S.edge({ x: H.x, y: H.y - .42 }, { x: H.x + .42, y: H.y - .42 }, .05, PURPLE));
            g.add(S.dot(H, PURPLE, .2));
          } else {
            g.add(S.edge(v.A, v.C, .07, PURPLE));
          }
        }

        /* 揭示 2：标出最优点 */
        if (st.reveal >= 2) {
          g.add(S.dot(v.p0, GREEN, .28));
          const l0 = S.label('P₀ 最优渡口', '#2f6b41', .7); l0.position.set(v.p0.x + .3, .72, .3); g.add(l0);
          const m1 = { x: (v.A.x + P.x) / 2, y: (v.A.y + P.y) / 2 };
          const m2 = { x: (P.x + Cf.x) / 2, y: (P.y + Cf.y) / 2 };
          const l1 = S.label('AP = ' + AP.toFixed(2), '#355c8a', .64); l1.position.set(m1.x - .9, m1.y + .35, .3); g.add(l1);
          const l2 = S.label('PC' + (folded ? '′' : '') + ' = ' + PC.toFixed(2), '#a67c4c', .64); l2.position.set(m2.x + 1.05, m2.y - .55, .3); g.add(l2);
          if (folded && atBest) {
            const lz = S.label('A、P、C′ 共线 ⇒ 折线拉直了 ⇒ 最短', '#2f6b41', .72);
            lz.position.set(0, 4.0, .3); g.add(lz);
          }
        }
        S.root.add(g);

        ctx.setReadout(1, 'AP + PC', AP.toFixed(2) + ' + ' + PC.toFixed(2) + ' = ' + sum.toFixed(2));
        ctx.setReadout(2, atBest ? '已经是最小值' : '离最小值还差',
          atBest ? v.min.toFixed(2) + '（= ' + v.minName + '）' : gap.toFixed(2));
        ctx.setMode(same ? '将军饮马 · 同岸' : '最短路径 · 对岸');
        ctx.setPill(same
          ? (st.fold > 178 ? '纸片已翻过去：C 落在 C′，PC = PC′' : (st.fold > 1 ? '折叠中…' : '拖「折角」把写着 C 的纸片翻过去'))
          : (atBest ? '★ 已到最优点' : '拖动 P 试试'));
        ctx.setHint(same
          ? (st.fold > 178
            ? '纸片翻过去了：C 落到 C′ 的位置，而折叠不改变长度，所以 PC = PC′。'
            + '现在 AP + PC = AP + PC′ 是一条折线——把 P 拖到 A、P、C′ 共线的地方，它就拉直了，那才是最短。'
            : '把「折角」拖到 180°：写着 C 的纸片沿河岸翻过去，看看会发生什么。')
          : (atBest
            ? '到最优点啦。此时 <b>A、P、C 三点共线</b>，AP + PC = AC = ' + v.min.toFixed(2) + '，再也短不了。'
            : 'A 和 C 在<b>河的两岸</b>。AP + PC 是<b>折线</b>，折线永远不短于直线——所以直接连 AC 就行。拖动 P 试试。'));
        buildFigure(v, P, Cf, AP, PC, atBest, same);
        S.setFitPts([{ x: -7, y: -3 }, { x: 7, y: 4.2 }]);
        S.fit([{ x: -7, y: -3 }, { x: 7, y: 4.2 }]);
      }

      function buildFigure(v, P, Cf, AP, PC, atBest, same) {
        const plates = [TRI.M.plate([[-5, 0], [5, 0]], 'green')];
        const marks = [];
        const labels = [];

        marks.push(TRI.M.line({ x: -5, y: 0 }, { x: 5, y: 0 }, 'green', { width: 1.5 }));
        marks.push(TRI.M.line(v.A, P, 'blue', { width: 1.9 }));
        marks.push(TRI.M.line(P, Cf, 'copper', { width: 1.9 }));
        marks.push(TRI.M.dot(v.A, 'blue', 3.6));
        marks.push(TRI.M.dot(Cf, 'copper', 3.6));
        marks.push(TRI.M.dot(P, 'red', 3.8));

        labels.push(TRI.M.label(v.A, 'A', 'blue', { size: 12, dx: -7, dy: -8 }));
        labels.push(TRI.M.label(Cf, st.fold > 90 ? 'C′' : 'C', 'copper', { size: 12, dx: 8, dy: -8 }));
        labels.push(TRI.M.label(P, 'P', 'red', { size: 12, dx: 0, dy: 12 }));
        labels.push(TRI.M.label({ x: -3.6, y: 0.9 }, '河岸 l', 'green', { size: 10, dx: 0, dy: -8 }));

        if (st.reveal >= 1) {
          if (same) {
            marks.push(TRI.M.line(v.C, v.Cp, 'purple', { width: 1.4 }));
            marks.push(TRI.M.line(v.A, v.Cp, 'purple', { width: 1.6, dash: true }));
            marks.push(TRI.M.dot(v.Cp, 'purple', 3.6));
            marks.push(TRI.M.right({ x: v.C.x, y: 0 }, { x: v.C.x + .5, y: 0 }, { x: v.C.x, y: -.5 }, 'purple'));
            labels.push(TRI.M.label(v.Cp, 'C′', 'purple', { size: 12, dx: 8, dy: 8 }));
          } else {
            marks.push(TRI.M.line(v.A, v.C, 'purple', { width: 1.6 }));
          }
        }
        if (st.reveal >= 2) {
          marks.push(TRI.M.dot(v.p0, 'green', 3.8));
          labels.push(TRI.M.label(v.p0, 'P₀', 'green', { size: 11, dx: 9, dy: -8 }));
        }

        /* 平面几何用正投影：等距会把直角压成 120°，角度就不真了 */
        ctx.setFigure(ISO.flat({
          width: 300, height: 200, plates, marks, labels,
          caption: same
            ? (st.fold > 90 ? '纸片翻过去：PC = PC′，折线拉直时最短' : 'P 在河岸上，AP + PC 越短越好')
            : (st.reveal >= 1 ? '直接连 AC：折线不短于直线' : 'P 在河岸上，AP + PC 越短越好')
        }));
      }

      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) {
            if (all.variant) st.variant = String(all.variant);
            if (all.p != null) st.p = parseFloat(all.p);
            if (all.fold != null) st.fold = parseFloat(all.fold);
          }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          const same = st.variant === 'same';
          const v = V[st.variant] || V.same;
          return [
            {
              title: '① 问题的模型',
              text: '河岸是一条<b>直线</b> l，渡口 P 必须在 l 上。军营在 A，家在 C。<b>要在 l 上找一点 P，使 AP + PC 最小</b>——这就是「将军饮马」。',
              eq: 'min (AP + PC)，P ∈ l'
            },
            {
              title: '② 折纸：把 C 翻到对岸去',
              text: same
                ? '把写着 C 的那张纸片<b>沿河岸 l 折过去</b>（舞台上拖「折角」就能看到）。<br>折叠是<b>刚体运动</b>：纸片上各点到折痕的距离一点没变，所以 <b>PC = PC′</b>（C′ 是 C 折过去落下的位置）。<br>于是 AP + PC = AP + PC′ —— 一条折线。'
                : '此时 A、P、C 正好能连成一条直线。三角形任意两边之和<b>大于</b>第三边，所以 AP + PC ≥ AC；<br>当 P 落在 AC 上时取到等号。',
              eq: same ? 'AP + PC = AP + PC′' : 'AP + PC ≥ AC'
            },
            {
              title: '③ 折线什么时候最短',
              text: same
                ? '<b>折线不短于折线间的直线段</b>：AP + PC′ ≥ AC′。<br>等号成立的唯一情形是 <b>A、P、C′ 三点共线</b>——折线被「拉直」了。<br>所以把 P 拖到 AC′ 与河岸的交点 P₀，就是<b>最优渡口</b>，最小值 = AC′ = ' + v.min.toFixed(2) + '。'
                : '当 <b>P 在 AC 上</b>时取等号。AC 与河岸 l 的交点就是<b>最优渡口 P₀</b>，最小值 = AC = ' + v.min.toFixed(2) + '。',
              eq: 'P₀ = ' + (same ? 'AC′' : 'AC') + ' ∩ l，最小值 = ' + v.min.toFixed(2)
            }
          ];
        },
        togglePlay() {
          if (playRAF) { stopPlay(); ctx.toast('已暂停'); return; }
          if (st.variant !== 'same') { ctx.toast('折纸模型只在「同一岸」的情形下用'); return; }
          let dir = 1;
          let last = performance.now();
          const step = (t) => {
            const dt = Math.min(0.05, (t - last) / 1000); last = t;
            st.fold += dir * dt * 90;
            if (st.fold >= 180) { st.fold = 180; dir = -1; }
            if (st.fold <= 0) { st.fold = 0; dir = 1; }
            build();
            playRAF = requestAnimationFrame(step);
          };
          playRAF = requestAnimationFrame(step);
          ctx.toast('演示：把写着 C 的纸片沿河岸翻过去');
        },
        toggleMeasure() { ctx.toast('拖「渡口 P」的位置，看 AP + PC 怎么变') },
        reset() { stopPlay(); st.variant = 'same'; st.p = -1.6; st.fold = 0; st.reveal = 0; build(); },
        fit() { S.fit(S.fitPts); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) {
          if (!p) return;
          if (p.variant) st.variant = p.variant;
          if (p.p != null) st.p = parseFloat(p.p);
          if (p.fold != null) st.fold = parseFloat(p.fold);
          build();
        }
      };
      window.__scene = api;
      return api;
    }
  };
})();
