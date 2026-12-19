/* ============================================================
   勾股定理的逆定理 —— 场景模块
   ------------------------------------------------------------
   逆定理：三角形三边满足 a² + b² = c²，则它是直角三角形，
           直角对着最长边 c。
   约定（与教材一致）：a = BC（对 A），b = CA（对 B），c = AB（对 C）。
           所以直角在 C，c 是斜边。
   模型：三角形 + 三边上的正方形（经典面积图），实时比较
        a² + b² 与 c² 的面积；揭示一步步把三个正方形摆出来。
   ============================================================ */
(function () {
  'use strict';

  window.COURSE_SCENE = {
    create(ctx) {
      const st = { a: 4, b: 5, c: 6.4, reveal: 0 };
      const S = TRI.stage(ctx);
      const BLUE = 0x355c8a, COPPER = 0xa67c4c, GREEN = 0x3f7d52, RED = 0xc6372d, GREY = 0x9fb0c0, PURPLE = 0x7a6ba8;

      /** 以线段 PQ 为边、往远离第三点一侧的正方形（4 个角） */
      function squareOn(P, Q, away) {
        const dx = Q.x - P.x, dy = Q.y - P.y, L = Math.hypot(dx, dy) || 1;
        let nx = -dy / L, ny = dx / L;                    // 法向
        if (nx * away.x + ny * away.y < 0) { nx = -nx; ny = -ny; }   // 挑朝外的那一侧
        return [
          P,
          Q,
          { x: Q.x + nx * L, y: Q.y + ny * L },
          { x: P.x + nx * L, y: P.y + ny * L }
        ];
      }
      function poly(g, pts, color, op) {
        g.add(S.fill(pts, color, op == null ? .18 : op));
        for (let i = 0; i < pts.length; i++) g.add(S.edge(pts[i], pts[(i + 1) % pts.length], .06, color, .95));
      }

      function build() {
        S.clear();
        const { a, b, c } = st;
        const sum = a * a + b * b, csq = c * c;
        const isRight = Math.abs(sum - csq) < 1e-6;
        const ok = a + b > c && a + c > b && b + c > a;

        /* 角 C（两边 a、b 的夹角），由余弦定理定出来 */
        const cosC = (a * a + b * b - c * c) / (2 * a * b);
        const Crad = Math.acos(Math.max(-1, Math.min(1, cosC)));
        const C = { x: 0, y: 0 };
        const B = { x: a, y: 0 };                       // CB = a
        const Aq = { x: b * Math.cos(Crad), y: b * Math.sin(Crad) };  // CA = b

        const g = new ctx.THREE.Group();
        /* 三角形 */
        g.add(S.fill([C, B, Aq], BLUE, .16));
        g.add(S.edge(C, B, .09, BLUE)); g.add(S.edge(C, Aq, .09, BLUE)); g.add(S.edge(B, Aq, .09, BLUE));
        g.add(S.dot(C, BLUE, .32)); g.add(S.dot(B, BLUE, .32)); g.add(S.dot(Aq, BLUE, .32));
        ['C', 'B', 'A'].forEach((n, i) => {
          const p = [C, B, Aq][i];
          const s = S.label(n, '#2b3a52', .9);
          s.position.set(p.x * 1.12 + (i === 1 ? .7 : 0), p.y * 1.12 + (i === 2 ? .7 : -.7), .3);
          g.add(s);
        });

        /* ① 标出最长边 c（斜边候选） */
        if (st.reveal >= 1) {
          g.add(S.edge(B, Aq, .11, PURPLE));
          const lc = S.label('c 最长 ⇒ 可能是斜边', '#6a5c92', .68);
          lc.position.set((B.x + Aq.x) / 2 + 1.5, (B.y + Aq.y) / 2 - .55, .3); g.add(lc);
        }

        /* ② 以 a、b 为边的两个正方形（面积 a²、b²） */
        if (st.reveal >= 2) {
          const sa = squareOn(C, B, Aq);
          const sb = squareOn(C, Aq, B);
          poly(g, sa, COPPER, .16);
          poly(g, sb, GREEN, .16);
          const l1 = S.label('a² = ' + a.toFixed(1) + '² = ' + (a * a).toFixed(1), '#a67c4c', .64);
          l1.position.set((sa[0].x + sa[2].x) / 2, (sa[0].y + sa[2].y) / 2, .3); g.add(l1);
          const l2 = S.label('b² = ' + b.toFixed(1) + '² = ' + (b * b).toFixed(1), '#2f6b41', .64);
          l2.position.set((sb[0].x + sb[2].x) / 2, (sb[0].y + sb[2].y) / 2, .3); g.add(l2);
        }

        /* ③ 以 c 为边的正方形（面积 c²） */
        if (st.reveal >= 3) {
          const sc = squareOn(B, Aq, C);
          poly(g, sc, PURPLE, .14);
          const l3 = S.label('c² = ' + c.toFixed(1) + '² = ' + (c * c).toFixed(1), '#6a5c92', .64);
          l3.position.set((sc[0].x + sc[2].x) / 2, (sc[0].y + sc[2].y) / 2, .3); g.add(l3);
        }

        /* ④ 面积比较 */
        if (st.reveal >= 4) {
          const lcmp = S.label(
            isRight ? 'a² + b² = c² ⇒ 直角三角形 ✓'
              : (sum > csq ? 'a² + b² > c² ⇒ 不是直角三角形' : 'a² + b² < c² ⇒ 不是直角三角形'),
            isRight ? '#2f6b41' : '#c6372d', .7);
          lcmp.position.set(0, -2.6, .3); g.add(lcmp);
        }

        /* 边长标注（a 在 BC 上、b 在 CA 上、c 在 AB 上） */
        const la = S.label('a = ' + a.toFixed(1), '#2b3a52', .74);
        la.position.set(B.x / 2, -.85, .3); g.add(la);
        const lb = S.label('b = ' + b.toFixed(1), '#2b3a52', .74);
        lb.position.set(Aq.x / 2 - .2, Aq.y / 2 + .75, .3); g.add(lb);
        const lc2 = S.label('c = ' + c.toFixed(1), '#2b3a52', .74);
        lc2.position.set((B.x + Aq.x) / 2 + .25, (B.y + Aq.y) / 2 + .8, .3); g.add(lc2);

        /* 直角标记（在 C） */
        if (isRight) {
          const s = .55;
          g.add(S.edge({ x: 0, y: s }, { x: s, y: s }, .07, GREEN));
          g.add(S.edge({ x: s, y: 0 }, { x: s, y: s }, .07, GREEN));
        }
        S.root.add(g);

        ctx.setReadout(1, 'a² + b²', sum.toFixed(2) + ' cm²');
        ctx.setReadout(2, 'c²', csq.toFixed(2) + ' cm²');
        ctx.setMode('勾股定理的逆定理');
        ctx.setPill(isRight ? '两边平方和 = 斜边平方 ⇒ 直角三角形' : (sum > csq ? 'a² + b² > c² ⇒ 不是直角三角形' : 'a² + b² < c² ⇒ 不是直角三角形'));
        ctx.setHint(!ok
          ? '这三边连不成三角形（两边之和小于第三边），先看 a + b 与 c。'
          : (isRight
            ? 'a² + b² = c²，正好相等 —— 逆定理说它是直角三角形，直角对着 c。'
            : 'a² + b² = ' + sum.toFixed(2) + '，c² = ' + csq.toFixed(2) + '，' +
              (sum > csq ? '前者大于后者' : '前者小于后者') + '，不满足逆定理，<b>不是</b>直角三角形。'));
        buildFigure(C, B, Aq, a, b, c, isRight, sum, csq, ok, st.reveal);
        const pts = [C, B, Aq];
        S.setFitPts(pts); S.fit(pts);
      }

      function buildFigure(C, B, Aq, a, b, c, isRight, sum, csq, ok, reveal) {
        const plates = [TRI.M.plate([[C.x, C.y], [B.x, B.y], [Aq.x, Aq.y]], 'blue')];
        const marks = [
          TRI.M.line(C, B, 'blue', { width: 1.7 }),
          TRI.M.line(C, Aq, 'blue', { width: 1.7 }),
          TRI.M.line(B, Aq, 'blue', { width: 1.7 })
        ];
        const labels = [
          TRI.M.label({ x: B.x / 2, y: -0.6 }, 'a=' + a.toFixed(1), 'hi', { size: 10, dy: 6 }),
          TRI.M.label({ x: Aq.x / 2, y: Aq.y / 2 }, 'b=' + b.toFixed(1), 'hi', { size: 10, dx: -12 }),
          TRI.M.label({ x: (B.x + Aq.x) / 2, y: (B.y + Aq.y) / 2 }, 'c=' + c.toFixed(1), 'hi', { size: 10, dy: -10 })
        ];
        if (isRight) marks.push(TRI.M.right(C, { x: 1, y: 0 }, { x: 0, y: 1 }, 'green'));
        if (reveal >= 1) marks.push(TRI.M.line(B, Aq, 'purple', { width: 2.4 }));
        if (reveal >= 3) {
          // 斜边上的正方形（示意），按比例缩一半免得太大
          const dx = Aq.x - B.x, dy = Aq.y - B.y, L = Math.hypot(dx, dy) || 1;
          const nx = -dy / L * L * .5, ny = dx / L * L * .5;
          const sgn = (C.x - B.x) * nx + (C.y - B.y) * ny < 0 ? -1 : 1;
          marks.push(TRI.M.line(B, { x: B.x + nx * sgn, y: B.y + ny * sgn }, 'purple', { width: 1.1, dash: true }));
          marks.push(TRI.M.line(Aq, { x: Aq.x + nx * sgn, y: Aq.y + ny * sgn }, 'purple', { width: 1.1, dash: true }));
        }
        ctx.setFigure(ISO.flat({
          width: 300, height: 205, plates, marks, labels,
          caption: !ok ? '这三条边构不成三角形' : (isRight ? 'a² + b² = c² ⇒ 直角三角形' : 'a² + b² ≠ c² ⇒ 不是直角三角形')
        }));
      }

      const api = {
        start() { S.resize(); build(); S.render(); },
        onParam(id, v, all) {
          if (all) { st.a = parseFloat(all.a); st.b = parseFloat(all.b); st.c = parseFloat(all.c); }
          build();
        },
        setReveal(i) { st.reveal = i; build(); },
        getProof() {
          const sum = st.a * st.a + st.b * st.b, csq = st.c * st.c;
          const isRight = Math.abs(sum - csq) < 1e-6;
          return [
            {
              title: '① 先看最长边',
              text: '逆定理要拿<b>最长边</b>的平方去比另外两条边的平方和。<br>约定 a = BC、b = CA、c = AB，所以 c 最长时它就是斜边候选。',
              eq: 'c 最长 ⇒ 比较 c² 与 a² + b²'
            },
            {
              title: '② 拼面积：两个正方形',
              text: '以 a、b 为边各作一个正方形，面积分别是 a² 和 b²；把它们合起来，就是 a² + b² 这么大的一块。',
              eq: 'a² + b² = ' + sum.toFixed(2)
            },
            {
              title: '③ 拼面积：斜边上的正方形',
              text: '以 c 为边作正方形，面积是 c²。<br>比较这两个面积：一样大就说明两个正方形<b>能拼合</b>，斜边就是直角的对边。',
              eq: 'c² = ' + csq.toFixed(2)
            },
            {
              title: isRight ? '④ 面积相等 ⇒ 直角三角形' : '④ 面积不等 ⇒ 不是直角三角形',
              text: isRight
                ? 'a² + b² = c²，两个正方形面积相等、能拼合，斜边 c 对着直角——由逆定理，<b>它是直角三角形</b>。<br>反过来也成立：直角三角形的三边一定满足这个等式。'
                : 'a² + b² ≠ c²，两个正方形面积不等，拼不到一起，所以<b>不能</b>断定是直角三角形。<br>⚠️ 逆定理只能「满足 ⇒ 是」，不能反着推：「是直角三角形 ⇒ 满足」是正定理，两个方向别混。',
              eq: isRight ? 'a² + b² = c² ⇒ ∠C = 90°' : 'a² + b² ≠ c² ⇒ 不是直角三角形'
            }
          ];
        },
        togglePlay() {},
        toggleMeasure() { ctx.toast('拖 c，看两个平方什么时候相等'); },
        reset() { st.a = 4; st.b = 5; st.c = 6.4; st.reveal = 0; build(); },
        fit() { S.fit(S.fitPts); },
        zoom(k) { const n = (S.camera.top - S.camera.bottom) * k; S.camera.top = n / 2; S.camera.bottom = -n / 2; S.camera.updateProjectionMatrix(); },
        applyPreset(p) {
          if (!p) return;
          if (p.a != null) st.a = parseFloat(p.a);
          if (p.b != null) st.b = parseFloat(p.b);
          if (p.c != null) st.c = parseFloat(p.c);
          build();
        }
      };
      window.__scene = api;
      return api;
    }
  };
})();
