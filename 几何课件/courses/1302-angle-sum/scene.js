/* ============================================================
   三角形内角和与外角 —— 场景模块
   ------------------------------------------------------------
   结论：三角形三个内角的和等于 180°；
        一个外角等于与它不相邻的两个内角之和。

   ★ 搬角模型（本课的主模型，动画）：
     把 ∠B、∠C 两个角<b>从底边搬到顶点 A</b>：
       · ∠B 那一块沿 AB 平移过去（不转），落在 A 的左侧；
       · ∠C 那一块翻 180° 再平移过去，落在 A 的右侧。
     搬完之后，三个角在 A 处首尾相接，<b>正好拼成一个平角</b> ——
     于是 ∠A + ∠B + ∠C = 180°。
     拖「搬角进度」就能一步步看它们飞过去。
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { angA: 58, angB: 63, show: 'sum', move: 0, reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, RED = 0xc6372d, GREY = 0x9fb0c0, PURPLE = 0x7a6ba8;
      const DEG = Math.PI / 180;
      const R = 5.2;

      const unit = (p, q) => {
        const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1;
        return { x: dx / L, y: dy / L };
      };
      const turn = (d, deg) => {
        const a = deg * DEG, c = Math.cos(a), s = Math.sin(a);
        return { x: d.x * c - d.y * s, y: d.x * s + d.y * c };
      };
      const lerp = (p, q, t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });

      /** 画一个角（扇形 + 两条边），顶点 V、两条射线方向 d1/d2 */
      function wedge(g, V, d1, d2, r, color, alpha) {
        let a0 = Math.atan2(d1.y, d1.x), a1 = Math.atan2(d2.y, d2.x);
        let span = a1 - a0;
        while (span <= -Math.PI) span += Math.PI * 2;
        while (span > Math.PI) span -= Math.PI * 2;   // 取小于 180° 的那个角（顺时针为负）
        const pts = [V];
        for (let i = 0; i <= 24; i++) {
          const a = a0 + span * i / 24;
          pts.push({ x: V.x + Math.cos(a) * r, y: V.y + Math.sin(a) * r });
        }
        g.add(S.fill(pts, color, alpha == null ? .3 : alpha));
        g.add(S.edge(V, { x: V.x + Math.cos(a0) * r, y: V.y + Math.sin(a0) * r }, .06, color, .95));
        g.add(S.edge(V, { x: V.x + Math.cos(a1) * r, y: V.y + Math.sin(a1) * r }, .06, color, .95));
      }

      function build() {
        S.clear();
        const A = st.angA, B = st.angB, C = 180 - A - B;
        const O = { x: 0, y: 0 };
        const dir = deg => ({ x: Math.cos(deg * DEG), y: Math.sin(deg * DEG) });
        const at = (deg, r) => ({ x: O.x + dir(deg).x * r, y: O.y + dir(deg).y * r });

        const P_B = at(0, R);
        const bLen = R * Math.sin(B * DEG) / Math.sin(C * DEG);
        const P_C = { x: bLen * Math.cos(A * DEG), y: bLen * Math.sin(A * DEG) };

        const g = new ctx.THREE.Group();

        /* 原三角形（搬角时淡出） */
        const fade = st.show === 'sum' ? (1 - st.move * .55) : 1;
        g.add(S.fill([O, P_B, P_C], BLUE, .16 * fade));
        g.add(S.edge(O, P_B, .09 * (fade > .5 ? 1 : .8), BLUE, .55 + fade * .45));
        g.add(S.edge(O, P_C, .09 * (fade > .5 ? 1 : .8), BLUE, .55 + fade * .45));
        g.add(S.edge(P_B, P_C, .09 * (fade > .5 ? 1 : .8), BLUE, .55 + fade * .45));
        g.add(S.dot(O, BLUE, .32)); g.add(S.dot(P_B, BLUE, .32)); g.add(S.dot(P_C, BLUE, .32));
        [['A', O], ['B', P_B], ['C', P_C]].forEach(([n, p], i) => {
          const s = S.label(n, '#2b3a52', .9);
          s.position.set(p.x + (i === 0 ? -.8 : .8), p.y + (i === 2 ? .7 : -.7), .3);
          g.add(s);
        });

        const lA = S.label('∠A = ' + A + '°', '#2b3a52', .76);
        lA.position.set(O.x + 1.5, O.y + .55, .3); g.add(lA);
        const lB = S.label('∠B = ' + B + '°', '#2b3a52', .76);
        lB.position.set(P_B.x - .35, P_B.y - .95, .3); g.add(lB);
        const lC = S.label('∠C = ' + C + '°', '#2b3a52', .76);
        lC.position.set(P_C.x - 1.5, P_C.y + .5, .3); g.add(lC);

        if (st.show === 'sum') {
          const t = st.move;
          /* ∠B 的那块：沿 AB 平移到 A（不转） */
          const bV = lerp(P_B, O, t);
          const b1 = unit(P_B, O);                       // B→A 的方向
          const b2 = unit(P_B, P_C);                     // B→C 的方向
          /* ∠C 的那块：翻 180° 再平移到 A */
          const cV = lerp(P_C, O, t);
          const c1 = turn(unit(P_C, O), -180 * t);       // C→A 的方向
          const c2 = turn(unit(P_C, P_B), -180 * t);       // C→B 的方向

          if (t < 1) {
            wedge(g, bV, b1, b2, 1.35, PURPLE, .28);
            wedge(g, cV, c1, c2, 1.35, GREEN, .28);
            const lb = S.label('∠B 搬过去', '#6a5c92', .68);
            lb.position.set(lerp(P_B, O, t).x + .2, lerp(P_B, O, t).y - 1.05, .3); g.add(lb);
            const lc = S.label('∠C 翻过去', '#2f6b41', .68);
            lc.position.set(lerp(P_C, O, t).x - .2, lerp(P_C, O, t).y + 1.0, .3); g.add(lc);
          }
          if (t >= 1) {
            /* 搬完了：A 处的三个角拼成一个平角 */
            wedge(g, O, dir(0), dir(A), 1.5, COPPER, .26);
            wedge(g, O, dir(A), dir(A + C), 1.5, GREEN, .26);
            wedge(g, O, dir(A + C), dir(180), 1.5, PURPLE, .26);
            g.add(S.edge(O, at(180, R * .92), .07, GREY, .95));
            g.add(S.edge(O, at(0, R * .92), .07, GREY, .95));
            const lp = S.label('拼成平角 180°', '#2f6b41', .76);
            lp.position.set(0, -R * .95, .3); g.add(lp);
            const l2 = S.label('∠C', '#2f6b41', .68); l2.position.set(Math.cos((A + C / 2) * DEG) * 2.2, Math.sin((A + C / 2) * DEG) * 2.2, .3); g.add(l2);
            const l3 = S.label('∠B', '#6a5c92', .68); l3.position.set(Math.cos((A + C + B / 2) * DEG) * 2.2, Math.sin((A + C + B / 2) * DEG) * 2.2, .3); g.add(l3);
          }
        } else {
          /* 外角：延长 CB 到 D */
          if (st.reveal >= 1) {
            const ux = P_C.x - P_B.x, uy = P_C.y - P_B.y;
            const L = Math.hypot(ux, uy) || 1;
            const D = { x: P_B.x + ux / L * R * .75, y: P_B.y + uy / L * R * .75 };
            g.add(S.edge(P_B, D, .09, RED));
            g.add(S.dot(D, RED, .3));
            const ld = S.label('D', '#c6372d', .88); ld.position.set(D.x + .5, D.y + .5, .3); g.add(ld);
            const v1 = unit(P_C, O);
            g.add(S.edge(P_C, { x: P_C.x + v1.x * 1.1, y: P_C.y + v1.y * 1.1 }, .05, RED, .9));
            const le = S.label('外角 = ∠A + ∠B = ' + (A + B) + '°', '#c6372d', .72);
            le.position.set(P_C.x + 1.5, P_C.y + 1.0, .3); g.add(le);
          }
        }

        S.root.add(g);

        ctx.setReadout(1, '∠A + ∠B + ∠C', A + '+' + B + '+' + C + ' = ' + (A + B + C) + '°');
        ctx.setReadout(2, st.show === 'sum' ? '搬角进度' : '外角',
          st.show === 'sum' ? Math.round(st.move * 100) + '%' : (A + B) + '° = ∠A + ∠B');
        ctx.setMode(st.show === 'sum' ? '三角形内角和 · 搬角模型' : '三角形外角');
        ctx.setPill(st.show === 'sum'
          ? (st.move >= 1 ? '三个角拼成了一个平角 ✓' : '拖「搬角进度」看两个角飞过来')
          : '把一边延长，看外角');
        ctx.setHint(st.show === 'sum'
          ? (st.move >= 1
            ? '∠A、∠B、∠C 首尾相接，正好拼成一个<b>平角</b>——平角是 180°，所以三个内角的和恒等于 <b>180°</b>。'
            : '拖「搬角进度」：∠B 沿 AB 平移过去，∠C 翻 180° 再过去，搬完就拼成平角了。')
          : '外角（图中红色那个）等于与它不相邻的两个内角之和：∠ACD = ∠A + ∠B = ' + (A + B) + '°。');
        buildFigure(O, P_B, P_C, A, B, C, st.show, st.move);
        S.setFitPts([O, P_B, P_C]); S.fit([O, P_B, P_C]);
      }

      function buildFigure(O, PB, PC, A, B, C, show, move) {
        const plates = [TRI.M.plate([[O.x, O.y], [PB.x, PB.y], [PC.x, PC.y]], 'blue')];
        const marks = [
          TRI.M.line(O, PB, 'blue', { width: 1.7 }),
          TRI.M.line(O, PC, 'blue', { width: 1.7 }),
          TRI.M.line(PB, PC, 'blue', { width: 1.7 })
        ];
        const labels = [
          TRI.M.label(O, 'A', 'hi', { size: 12, dx: -9, dy: -8 }),
          TRI.M.label(PB, 'B', 'hi', { size: 12, dx: 9, dy: -8 }),
          TRI.M.label(PC, 'C', 'hi', { size: 12, dx: 9, dy: 8 }),
          TRI.M.label({ x: 1.3, y: .5 }, '∠A=' + A + '°', 'hi', { size: 10 }),
          TRI.M.label({ x: PB.x - .2, y: PB.y - .9 }, '∠B=' + B + '°', 'hi', { size: 10 }),
          TRI.M.label({ x: PC.x - 1.3, y: PC.y + .5 }, '∠C=' + C + '°', 'hi', { size: 10 })
        ];
        if (show === 'sum') {
          const a = A * DEG, c = C * DEG;
          marks.push(TRI.M.line(O, { x: O.x + Math.cos(a + c) * 4.2, y: O.y + Math.sin(a + c) * 4.2 }, 'green', { width: 1.7 }));
          if (move >= 1) {
            marks.push(TRI.M.line(O, { x: O.x - 4.2, y: O.y }, 'purple', { width: 1.7 }));
            labels.push(TRI.M.label({ x: -2.6, y: 1.9 }, '∠B', 'purple', { size: 10 }));
            labels.push(TRI.M.label({ x: 2.3, y: 2.4 }, '∠C', 'green', { size: 10 }));
          }
        } else {
          const ux = PC.x - PB.x, uy = PC.y - PB.y, L = Math.hypot(ux, uy) || 1;
          marks.push(TRI.M.line(PB, { x: PB.x + ux / L * 3.6, y: PB.y + uy / L * 3.6 }, 'red', { width: 1.7 }));
        }
        ctx.setFigure(ISO.flat({
          width: 300, height: 200, plates, marks, labels,
          caption: show === 'sum'
            ? (move >= 1 ? '∠A + ∠B + ∠C 拼成 180°' : '∠A+∠B+∠C = 180°')
            : '外角 = ∠A + ∠B'
        }));
      }

      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) {
            st.angA = parseFloat(all.angA); st.angB = parseFloat(all.angB);
            if (all.show) st.show = String(all.show);
            if (all.move != null) st.move = parseFloat(all.move);
          }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          const A = st.angA, B = st.angB, C = 180 - A - B;
          if (st.show === 'ext') {
            return [
              { title: '外角是什么', text: '把一条边<b>延长</b>，与相邻两边构成的两个角里，有一个是外角。', eq: '∠ACD 是 △ABC 的外角' },
              { title: '外角等于哪两个内角', text: '在 △ACD 里：∠ACD = 180° − ∠C。而三角形内角和是 180°，所以 ∠ACD = ∠A + ∠B。', eq: '∠ACD = 180° − ∠C = ∠A + ∠B' },
              { title: '所以', text: '一个外角，等于与它<b>不相邻</b>的两个内角之和。', eq: '∠ACD = ∠A + ∠B = ' + (A + B) + '°' }
            ];
          }
          return [
            {
              title: '① 把 ∠B、∠C 搬到顶点 A',
              text: '沿底边把三角形的两个角<b>剪下来</b>：∠B 沿 AB 平移过去（不转），∠C <b>翻 180°</b> 再平移过去。<br>拖「搬角进度」就能看它们飞过去。',
              eq: '∠B 搬过去，∠C 翻过去'
            },
            {
              title: '② 三个角首尾相接',
              text: '搬完之后，∠B、∠A、∠C 在 A 点<b>排成一条直线</b>——因为平角就是 180°。',
              eq: '∠B + ∠A + ∠C = 180°'
            },
            {
              title: '③ 所以内角和是定值',
              text: '不管三角形长什么样（拖「角 A」「角 B」看），三个内角的和<b>恒等于 180°</b>。这是三角形最重要的性质之一。',
              eq: '∠A + ∠B + ∠C = 180°（恒成立）'
            }
          ];
        },
        togglePlay() {},
        toggleMeasure() { ctx.toast('拖「搬角进度」看两个角飞过来拼成平角') },
        reset() { st.angA = 58; st.angB = 63; st.show = 'sum'; st.move = 0; st.reveal = 0; build(); },
        fit() { S.fit(S.fitPts); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) {
          if (!p) return;
          if (p.show) st.show = p.show;
          if (p.angA != null) st.angA = p.angA;
          if (p.angB != null) st.angB = p.angB;
          if (p.move != null) st.move = parseFloat(p.move);
          build();
        }
      };
      window.__scene = api;
      return api;
    }
  };
})();
