/* ============================================================
   角平分线的性质 —— 场景模块
   ------------------------------------------------------------
   性质：角平分线上的点到角两边的距离相等。
   判定：到两边距离相等的点在角平分线上。
   模型：角 O，P 在角平分线上（可拖动，也可拖离角平分线看反例），
        从 P 向两边作垂线 PE、PF，读出两段长度。
   揭示四步（每一步都在画面上留得下痕迹）：
     ① 作 PE ⊥ OA 于 E、PF ⊥ OB 于 F
     ② 连 OP，标出 OP 把 ∠O 平分的两个相等的角（顶点在 O！）
     ③ 标出两个直角 ∠OEP = ∠OFP = 90°
     ④ 由 HL 得两个直角三角形全等 → PE = PF
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { angA: 60, t: 3.5, off: 0, reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, RED = 0xc6372d, GREY = 0x9fb0c0, PURPLE = 0x7a6ba8;
      const DEG = Math.PI / 180;

      /** 在顶点 v 处、两条方向 d1/d2 之间画一段角弧 */
      function arcMark(g, v, d1, d2, r, color, width) {
        const a0 = Math.atan2(d1.y, d1.x), a1 = Math.atan2(d2.y, d1.x === 0 && d1.y === 0 ? 0 : d2.x);
        let span = a1 - a0;
        while (span <= 0) span += Math.PI * 2;
        let prev = null;
        for (let i = 0; i <= 22; i++) {
          const a = a0 + span * i / 22;
          const q = { x: v.x + Math.cos(a) * r, y: v.y + Math.sin(a) * r };
          if (prev) g.add(S.edge(prev, q, width || .05, color));
          prev = q;
        }
      }
      /** 直角小方块 */
      function rightMark(g, p, u, w, color) {
        const s = 0.34;
        const a = { x: p.x + u.x * s, y: p.y + u.y * s };
        const b = { x: p.x + u.x * s + w.x * s, y: p.y + u.y * s + w.y * s };
        const c = { x: p.x + w.x * s, y: p.y + w.y * s };
        g.add(S.edge(a, b, .045, color));
        g.add(S.edge(c, b, .045, color));
      }

      function build() {
        S.clear();
        const O = { x: 0, y: 0 };
        const u1 = { x: 1, y: 0 };
        const u2 = { x: Math.cos(st.angA * DEG), y: Math.sin(st.angA * DEG) };
        const bis = { x: u1.x + u2.x, y: u1.y + u2.y };
        const bl = Math.hypot(bis.x, bis.y) || 1;
        bis.x /= bl; bis.y /= bl;
        const perp = { x: -bis.y, y: bis.x };
        const P = { x: bis.x * st.t + perp.x * st.off, y: bis.y * st.t + perp.y * st.off };
        const foot = (p, u) => {
          const t = p.x * u.x + p.y * u.y;
          return { x: u.x * t, y: u.y * t, t };
        };
        const E = foot(P, u1), F = foot(P, u2);
        const dE = Math.hypot(P.x - E.x, P.y - E.y);
        const dF = Math.hypot(P.x - F.x, P.y - F.y);
        const onBis = Math.abs(st.off) < 1e-6;

        const g = new ctx.THREE.Group();
        const L = 7;

        /* 角的两边 */
        g.add(S.edge(O, { x: u1.x * L, y: u1.y * L }, .08, BLUE, .55));
        g.add(S.edge(O, { x: u2.x * L, y: u2.y * L }, .08, BLUE, .55));
        const lo = S.label('O', '#2b3a52', .9); lo.position.set(-.5, -.55, .3); g.add(lo);
        const l1 = S.label('OA', '#355c8a', .66); l1.position.set(u1.x * 4.6, u1.y * 4.6 + .5, .3); g.add(l1);
        const l2 = S.label('OB', '#355c8a', .66); l2.position.set(u2.x * 4.8 - .3, u2.y * 4.8 + .5, .3); g.add(l2);

        /* 角平分线（虚线感：细） */
        g.add(S.edge(O, { x: bis.x * L, y: bis.y * L }, .045, GREY, .8));
        const lbis = S.label('角平分线', '#6b7a8c', .62);
        lbis.position.set(bis.x * 5.6, bis.y * 5.6 + .45, .3); g.add(lbis);

        /* ① 垂线段 */
        if (st.reveal >= 1) {
          g.add(S.edge(P, E, .09, onBis ? GREEN : RED));
          g.add(S.edge(P, F, .09, onBis ? GREEN : RED));
          g.add(S.dot(E, onBis ? GREEN : RED, .26));
          g.add(S.dot(F, onBis ? GREEN : RED, .26));
        }
        g.add(S.dot(P, BLUE, .34));
        const lp = S.label('P', '#2b3a52', .92); lp.position.set(P.x + .55, P.y + .8, .3); g.add(lp);

        /* ② 连 OP + 两个相等的半角（顶点在 O） */
        if (st.reveal >= 2) {
          g.add(S.edge(O, P, .06, PURPLE, .95));
          arcMark(g, O, u1, bis, 1.0, onBis ? PURPLE : RED, .05);
          arcMark(g, O, bis, u2, 1.0, onBis ? PURPLE : RED, .05);
          const la = S.label('∠EO P = ∠P O F', '#6a5c92', .66);
          la.position.set(bis.x * 1.9 + .9, bis.y * 1.9, .3); g.add(la);
        }
        /* ③ 两个直角 */
        if (st.reveal >= 3) {
          rightMark(g, E, { x: 1, y: 0 }, { x: 0, y: 1 }, onBis ? GREEN : RED);
          rightMark(g, F, u2, { x: -u2.y, y: u2.x }, onBis ? GREEN : RED);
        }
        /* ④ 结论 */
        if (st.reveal >= 4) {
          const le = S.label(dE.toFixed(2), onBis ? '#2f6b41' : '#c6372d', .76);
          le.position.set((P.x + E.x) / 2 + .1, (P.y + E.y) / 2 + .5, .3); g.add(le);
          const lf = S.label(dF.toFixed(2), onBis ? '#2f6b41' : '#c6372d', .76);
          lf.position.set((P.x + F.x) / 2 + .1, (P.y + F.y) / 2 + .5, .3); g.add(lf);
          const lc = S.label(onBis ? 'HL ⇒ △OEP ≌ △OFP ⇒ PE = PF ✓' : 'P 离开角平分线 ⇒ PE ≠ PF',
            onBis ? '#2f6b41' : '#c6372d', .68);
          lc.position.set(O.x + 1.2, O.y - 1.5, .3); g.add(lc);
        }

        S.root.add(g);

        ctx.setReadout(1, 'PE（到 OA）', dE.toFixed(2) + ' cm');
        ctx.setReadout(2, 'PF（到 OB）', dF.toFixed(2) + ' cm');
        ctx.setMode('角平分线的性质');
        ctx.setPill(onBis ? 'P 在角平分线上：PE = PF' : 'P 已离开角平分线：两段不等');
        ctx.setHint(onBis
          ? 'P 在角平分线上，两段距离相等：PE = PF = ' + dE.toFixed(2) + '。点「揭示」看证明是怎么一步步走的。'
          : 'P 已经离开角平分线，两段距离不再相等（' + dE.toFixed(2) + ' ≠ ' + dF.toFixed(2) + '）——所以「到两边距离相等」的点一定在角平分线上。');
        buildFigure(O, u1, u2, bis, P, E, F, dE, dF, onBis, st.reveal);
        S.setFitPts([O, { x: u1.x * L, y: u1.y * L }, { x: u2.x * L, y: u2.y * L }, P]);
        S.fit([O, { x: u1.x * L, y: u1.y * L }, { x: u2.x * L, y: u2.y * L }, P]);
      }

      function buildFigure(O, u1, u2, bis, P, E, F, dE, dF, onBis, reveal) {
        const L = 7;
        const plates = [TRI.M.plate([[O.x, O.y], [u1.x * L, u1.y * L], [u2.x * L, u2.y * L]], 'lo')];
        const marks = [
          TRI.M.line(O, { x: u1.x * L, y: u1.y * L }, 'blue', { width: 1.6 }),
          TRI.M.line(O, { x: u2.x * L, y: u2.y * L }, 'blue', { width: 1.6 }),
          TRI.M.line(O, { x: bis.x * L, y: bis.y * L }, 'hi', { width: 1.1, dash: true })
        ];
        const labels = [
          TRI.M.label(O, 'O', 'hi', { size: 12, dx: -8, dy: 8 }),
          TRI.M.label(P, 'P', 'hi', { size: 12, dx: 7, dy: -7 })
        ];
        if (reveal >= 1) {
          marks.push(TRI.M.line(P, E, onBis ? 'green' : 'red', { width: 2.2 }));
          marks.push(TRI.M.line(P, F, onBis ? 'green' : 'red', { width: 2.2 }));
          marks.push(TRI.M.dot(E, onBis ? 'green' : 'red', 2.6));
          marks.push(TRI.M.dot(F, onBis ? 'green' : 'red', 2.6));
        }
        if (reveal >= 2) marks.push(TRI.M.line(O, P, 'purple', { width: 1.4 }));
        if (reveal >= 3) {
          marks.push(TRI.M.right(E, { x: E.x + .6, y: E.y }, { x: E.x, y: E.y + .6 }, onBis ? 'green' : 'red'));
          marks.push(TRI.M.right(F, { x: F.x + u2.x * .6, y: F.y + u2.y * .6 }, { x: F.x - u2.y * .6, y: F.y + u2.x * .6 }, onBis ? 'green' : 'red'));
        }
        if (reveal >= 4) {
          labels.push(TRI.M.label({ x: (P.x + E.x) / 2, y: (P.y + E.y) / 2 }, dE.toFixed(2), onBis ? 'green' : 'red', { size: 10, dy: 6 }));
          labels.push(TRI.M.label({ x: (P.x + F.x) / 2, y: (P.y + F.y) / 2 }, dF.toFixed(2), onBis ? 'green' : 'red', { size: 10, dy: 6 }));
        }
        ctx.setFigure(ISO.flat({
          width: 300, height: 205, plates, marks, labels,
          caption: onBis ? ('P 在角平分线上：PE = PF = ' + dE.toFixed(2)) : 'P 离开角平分线：两段不等'
        }));
      }

      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) {
            st.angA = parseFloat(all.angA); st.t = parseFloat(all.t); st.off = parseFloat(all.off);
          }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          const on = Math.abs(st.off) < 1e-6;
          return [
            {
              title: '① 作两条垂线',
              text: '过角平分线上的点 P，分别向角的两边 <b>OA、OB</b> 作垂线，垂足分别是 E、F。<br>于是得到两个<b>直角</b>：∠OEP = ∠OFP = 90°。',
              eq: 'PE ⊥ OA，PF ⊥ OB'
            },
            {
              title: '② 平分线给出两个相等的角',
              text: '因为 OP 平分 ∠O，所以 <b>∠EOP = ∠POF</b>（E 在 OA 上，F 在 OB 上）。<br>⚠️ 注意这两个角的<b>顶点都在 O</b>，是 OP 把 ∠O 平分后得到的两半——不是 P 处的角，更不是对顶角。',
              eq: '∠EOP = ∠POF'
            },
            {
              title: '③ 两个直角三角形全等',
              text: '在 △OEP 和 △OFP 中：<br>∠OEP = ∠OFP = 90°（两个直角），<br>∠EOP = ∠POF（平分线），<br>OP = OP（<b>公共斜边</b>）。<br>由 <b>HL</b> 得 △OEP ≌ △OFP。',
              eq: 'HL：斜边 OP 与一条锐角对应相等'
            },
            {
              title: '④ 对应边相等 → 性质成立',
              text: on
                ? '全等三角形的对应边相等，所以 <b>PE = PF</b>——这就是角平分线的性质。<br>反过来用就是判定：到角两边距离相等的点，一定在角平分线上。'
                : 'P 离开角平分线后，∠EOP ≠ ∠POF，HL 用不上，两段距离也就不等了。<br>这正好说明判定方向：<b>到两边距离相等 ⇒ 必在角平分线上</b>。',
              eq: on ? 'PE = PF ✓' : 'PE ≠ PF（反例）'
            }
          ];
        },
        togglePlay() {},
        toggleMeasure() { ctx.toast('把「偏离」拖离 0，看看两段距离怎么变'); },
        reset() { st.angA = 60; st.t = 3.5; st.off = 0; st.reveal = 0; build(); },
        fit() { S.fit(S.fitPts); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) {
          if (!p) return;
          if (p.angA != null) st.angA = parseFloat(p.angA);
          if (p.t != null) st.t = parseFloat(p.t);
          if (p.off != null) st.off = parseFloat(p.off);
          build();
        }
      };
      window.__scene = api;
      return api;
    }
  };
})();
