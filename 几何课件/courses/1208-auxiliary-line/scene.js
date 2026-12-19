/* ============================================================
   全等三角形的辅助线与证明 —— 场景模块
   ------------------------------------------------------------
   已知：AB = AC（等腰三角形），顶角 A 可调。四种添线法，
   每一种都造出一对全等三角形：

     ① 中线法     D 是 BC 中点            → △ABD ≌ △ACD  (SAS)
     ② 角平分线法 AD 平分 ∠A             → △ABD ≌ △ACD  (SAS)
     ③ 垂直平分线 D 是 AB 中点，DE⊥AB 交 BC 于 E → △ADE ≌ △BDE  (AAS)
     ④ 垂线法     过 BC 中点作垂线交 AB 于 E → △BDE ≌ △CDE  (AAS)
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { aux: 'median', angA: 40, side: 6, reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, PURPLE = 0x7a6ba8, GREEN = 0x3f7d52, GREY = 0x9fb0c0;
      const DEG = Math.PI / 180;

      // 等腰三角形：AB = AC = side，顶角 A
      function base() {
        const A = { x: 0, y: 0 };
        const half = st.angA / 2 * DEG;
        const B = { x: st.side * Math.cos(half), y: -st.side * Math.sin(half) };
        const C = { x: st.side * Math.cos(half), y: st.side * Math.sin(half) };
        return { A, B, C };
      }

      function scenario() {
        const { A, B, C } = base();
        const midBC = { x: (B.x + C.x) / 2, y: (B.y + C.y) / 2 };
        const midAB = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
        if (st.aux === 'median') {
          const D = midBC;
          return {
            aux: '把 BC 的中点 D 连起来',
            pts: { A, B, C, D },
            draw: [{ p: [A, D], tone: COPPER }, { p: [B, D], tone: COPPER, dash: true }, { p: [C, D], tone: COPPER, dash: true }],
            dots: [{ p: D, tone: COPPER }],
            labels: [{ p: D, text: 'D' }],
            pair: [['ABD', [A, B, D]], ['ACD', [A, C, D]]],
            concl: '△ABD ≌ △ACD',
            why: 'AB = AC，BD = DC（D 是中点），AD = AD（公共边）　⇒　SSS'
          };
        }
        if (st.aux === 'bisector') {
          // ∠A 的平分线：方向是 (B 方向 + C 方向) 的角平分
          const u1 = { x: (B.x - A.x) / st.side, y: (B.y - A.y) / st.side };
          const u2 = { x: (C.x - A.x) / st.side, y: (C.y - A.y) / st.side };
          const bis = { x: u1.x + u2.x, y: u1.y + u2.y };
          const L = Math.hypot(bis.x, bis.y) || 1;
          bis.x /= L; bis.y /= L;
          // 与 BC 的交点
          const bx = C.x - B.x, by = C.y - B.y;
          const t = ((-B.x) * bx + (-B.y) * by) / (bx * bx + by * by);
          const D = { x: B.x + bx * t, y: B.y + by * t };
          return {
            aux: '作 ∠A 的平分线 AD',
            pts: { A, B, C, D },
            draw: [{ p: [A, D], tone: COPPER }],
            dots: [{ p: D, tone: COPPER }],
            labels: [{ p: D, text: 'D' }],
            pair: [['ABD', [A, B, D]], ['ACD', [A, C, D]]],
            concl: '△ABD ≌ △ACD',
            why: 'AB = AC，∠BAD = ∠DAC（角平分线），AD = AD'
          };
        }
        if (st.aux === 'perp') {
          // D 是 AB 中点，过 D 作 AB 的垂线交 BC 于 E
          const D = midAB;
          const u = { x: (B.x - A.x) / st.side, y: (B.y - A.y) / st.side };
          const n = { x: -u.y, y: u.x };
          const cx = C.x - D.x, cy = C.y - D.y;
          const t = (cx * n.x + cy * n.y) / (n.x * n.x + n.y * n.y);
          const E = { x: D.x + n.x * t, y: D.y + n.y * t };
          return {
            aux: '作 AB 的垂直平分线 DE',
            pts: { A, B, C, D, E },
            draw: [{ p: [D, E], tone: COPPER }, { p: [A, D], tone: COPPER, dash: true }, { p: [B, D], tone: COPPER, dash: true }],
            dots: [{ p: D, tone: COPPER }, { p: E, tone: COPPER }],
            labels: [{ p: D, text: 'D' }, { p: E, text: 'E' }],
            pair: [['ADE', [A, D, E]], ['BDE', [B, D, E]]],
            concl: '△ADE ≌ △BDE',
            why: '∠ADE = ∠BDE = 90°，AD = BD（中点），DE = DE'
          };
        }
        // 垂线法：过 BC 的中点 D 作垂线，交 AB 于 E
        const D = midBC;
        const u = { x: (C.x - B.x) / st.side, y: (C.y - B.y) / st.side };
        const n = { x: -u.y, y: u.x };
        const ax = A.x - D.x, ay = A.y - D.y;
        const tt = (ax * n.x + ay * n.y) / (n.x * n.x + n.y * n.y);
        const E = { x: D.x + n.x * tt, y: D.y + n.y * tt };
        return {
          aux: '过 BC 的中点 D 作垂线，交 AB 于 E',
          pts: { A, B, C, D, E },
          draw: [{ p: [D, E], tone: COPPER }, { p: [B, D], tone: COPPER, dash: true }, { p: [C, D], tone: COPPER, dash: true }],
          dots: [{ p: D, tone: COPPER }, { p: E, tone: COPPER }],
          labels: [{ p: D, text: 'D' }, { p: E, text: 'E' }],
          pair: [['BDE', [B, D, E]], ['CDE', [C, D, E]]],
          concl: '△BDE ≌ △CDE',
          why: 'BD = CD（D 是中点），∠BDE = ∠CDE = 90°，DE = DE'
        };
      }

      function build() {
        S.clear();
        const b = base(), sc = scenario();
        const g = new ctx.THREE.Group();
        // 主体三角形
        g.add(S.fill([b.A, b.B, b.C], BLUE, .16));
        g.add(S.edge(b.A, b.B, .09, BLUE)); g.add(S.edge(b.A, b.C, .09, BLUE)); g.add(S.edge(b.B, b.C, .09, BLUE));
        g.add(S.dot(b.A, BLUE, .34)); g.add(S.dot(b.B, BLUE, .34)); g.add(S.dot(b.C, BLUE, .34));
        // 全等对的两块（紫 / 铜）
        const tones = ['purple', 'copper'];
        sc.pair.forEach((pr, i) => {
          const tri = pr[1], col = i === 0 ? PURPLE : COPPER;
          g.add(S.fill(tri, col, .14));
          g.add(S.edge(tri[0], tri[1], .06, col, .55));
          g.add(S.edge(tri[1], tri[2], .06, col, .55));
          g.add(S.edge(tri[2], tri[0], .06, col, .55));
        });
        /* ① 已知：AB = AC（等长记号） */
        if (st.reveal >= 1) {
          const mAB = { x: (b.A.x + b.B.x) / 2, y: (b.A.y + b.B.y) / 2 };
          const mAC = { x: (b.A.x + b.C.x) / 2, y: (b.A.y + b.C.y) / 2 };
          const perAB = { x: -(b.B.y - b.A.y), y: (b.B.x - b.A.x) };
          const perAC = { x: -(b.C.y - b.A.y), y: (b.C.x - b.A.x) };
          [[mAB, perAB], [mAC, perAC]].forEach(([m, per]) => {
            const pl = Math.hypot(per.x, per.y) || 1;
            g.add(S.edge({ x: m.x - per.x / pl * .24, y: m.y - per.y / pl * .24 }, { x: m.x + per.x / pl * .24, y: m.y + per.y / pl * .24 }, .05, GREEN));
          });
          const l1 = S.label('AB = AC（已知）', '#2f6b41', .68);
          l1.position.set(b.C.x * .5 + .4, b.C.y * .5 + .9, .3); g.add(l1);
        }
        /* ② 添辅助线 */
        if (st.reveal >= 2) {
          sc.draw.forEach(d => {
            g.add(S.edge(d.p[0], d.p[1], .075, d.tone === COPPER ? COPPER : GREEN, d.dash ? .6 : 1));
          });
          sc.dots.forEach(d => g.add(S.dot(d.p, d.tone === COPPER ? COPPER : GREEN, .28)));
        }
        /* ③ 全等依据的三个量 */
        if (st.reveal >= 3) {
          const l3 = S.label(sc.why, '#8a6238', .68);
          l3.position.set(b.A.x + .6, b.A.y - 1.4, .3); g.add(l3);
        }
        /* ④ 结论 */
        if (st.reveal >= 4) {
          const l4 = S.label('⇒ ' + sc.concl + '　⇒ ' + sc.pair[0][0].replace(/[A-Z]/g, '') + ' = ' + sc.pair[1][0].replace(/[A-Z]/g, ''), '#2f6b41', .7);
          l4.position.set(b.A.x + .4, b.A.y - 2.3, .3); g.add(l4);
        }
        [['A', b.A], ['B', b.B], ['C', b.C]].forEach(([n, p]) => {
          const s = S.label(n, '#2b3a52', .9);
          s.position.set(p.x * 1.12, p.y * 1.12, .3); g.add(s);
        });
        sc.labels.forEach(l => {
          const s = S.label(l.text, '#8a6238', .8);
          s.position.set(l.p.x + .5, l.p.y + .7, .3); g.add(s);
        });
        S.root.add(g);

        ctx.setReadout(1, '已知 AB = AC', st.side.toFixed(2) + ' cm');
        ctx.setReadout(2, '顶角 ∠A', st.angA + '°');
        ctx.setHint(sc.aux + '　→　' + sc.concl);
        buildFigure(sc);
        const pts = [b.A, b.B, b.C];
        Object.keys(sc.pts).forEach(k => { const p = sc.pts[k]; if (p) pts.push(p); });
        S.setFitPts(pts); S.fit(pts);
      }

      function buildFigure(sc) {
        const p = sc.pts;
        const plates = [TRI.M.plate([[p.A.x, p.A.y], [p.B.x, p.B.y], [p.C.x, p.C.y]], 'blue')];
        const marks = [], labels = [];
        sc.draw.forEach(d => marks.push(TRI.M.line(d.p[0], d.p[1], 'copper', { width: 1.9, dash: d.dash })));
        sc.dots.forEach(d => marks.push(TRI.M.dot(d.p, 'copper', 3)));
        sc.labels.forEach(l => labels.push(TRI.M.label(l.p, l.text, 'copper', { size: 11, dx: 8, dy: -8 })));
        [['A', p.A], ['B', p.B], ['C', p.C]].forEach(([n, q]) => labels.push(TRI.M.label(q, n, 'hi', { size: 12 })));
        ctx.setFigure(ISO.flat({
          width: 300, height: 200, plates, marks, labels,
          caption: sc.concl
        }));
      }

      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) {
            st.angA = parseFloat(all.angA); st.side = parseFloat(all.side);
            if (all.aux) st.aux = String(all.aux);
          }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          const sc = scenario();
          return [
            {
              title: '① 先看已知，缺什么',
              text: '已知 <b>AB = AC</b>（等腰）和 ∠B = ∠C。<br>但这两条直接对不上任何一对全等三角形——<b>缺一个能配上的条件</b>。这就是要添辅助线的原因。',
              eq: '已知：AB = AC'
            },
            {
              title: '② 添一条辅助线',
              text: sc.aux + '。<br>添完之后，图形里<b>凭空多出一对三角形</b>，而且这一对恰好能用上已知条件。<br>切「添线方式」可以换：中线法、角平分线法、垂线法——<b>造出的是同一对全等三角形</b>，只是用的条件不同。',
              eq: '△ABD 与 △ACD'
            },
            {
              title: '③ 逐条对照，找出判据',
              text: sc.why + '，所以这对三角形全等。',
              eq: sc.concl
            },
            {
              title: '④ 添线是为了“用得上”',
              text: '添辅助线不是乱添——它<b>制造出能凑成全等的条件</b>。<br>比如中线法添的 AD，就是为了让 BD = DC 这一条能用上。<br>⚠️ 中线法用的是 <b>SSS</b>（AB = AC、BD = DC、AD = AD），<b>不能</b>写成 SAS：SAS 要的 ∠ADB = ∠ADC 正是要证的结论，拿它当已知就是<b>循环论证</b>。',
              eq: '添线 → 凑出三组对应相等 → 判定全等 → 推出要证的结论'
            }
          ];
        },
        togglePlay() {},
        toggleMeasure() { ctx.toast('换一种添线方式，看看造出的全等对是否一样'); },
        reset() { st.aux = 'median'; st.angA = 40; st.side = 6; build(); },
        fit() { S.fit(S.fitPts); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) { if (p && p.aux) { st.aux = p.aux; build(); } }
      };
      window.__scene = api;
      return api;
    }
  };
})();
