/* ============================================================
   几何课件共享库：三角形计算 + 等距教具图组装
   ------------------------------------------------------------
   坐标系：一律用「数学坐标」（y 向上），渲染时才翻。
   约定：△ABC，边 a=BC b=CA c=AB，角 A/B/C；
        高 a = 从 A 到 BC 的垂线段，底 a 就是 BC。
   ============================================================ */
(function (global) {
  'use strict';

  const DEG = Math.PI / 180;
  const sin = d => Math.sin(d * DEG);
  const cos = d => Math.cos(d * DEG);

  /** 由两角和一边定出整个三角形 */
  function compute(o) {
    const A = o.angA, B = o.angB;
    const C = Math.max(5, 180 - A - B);
    const c = o.sideC;
    const k = c / sin(C);
    const a = k * sin(A), b = k * sin(B);
    const P = (x, y) => ({ x, y });
    const A_ = P(0, 0), B_ = P(c, 0), C_ = P(b * cos(A), b * sin(A));

    // 点 p 在直线 qr 上的垂足
    const foot = (p, q, r) => {
      const vx = r.x - q.x, vy = r.y - q.y;
      const t = ((p.x - q.x) * vx + (p.y - q.y) * vy) / (vx * vx + vy * vy);
      return { x: q.x + t * vx, y: q.y + t * vy, t };
    };
    const hA = foot(A_, B_, C_), hB = foot(B_, A_, C_), hC = foot(C_, A_, B_);
    const mk = (name, p, f, q, r) => ({
      key: name, name, p, f, q, r, t: f.t,
      len: Math.hypot(p.x - f.x, p.y - f.y),
      on: f.t > 1e-6 && f.t < 1 - 1e-6
    });
    return {
      A: A_, B: B_, C: C_, a, b, c, angA: A, angB: B, angC: C,
      alt: { a: mk('BC', A_, hA, B_, C_), b: mk('CA', B_, hB, A_, C_), c: mk('AB', C_, hC, A_, B_) }
    };
  }

  /** 四边形的第四点（D = A + C - B 形式的平行四边形补点） */
  function parallel4(A, B, C) {
    return { x: A.x + C.x - B.x, y: A.y + C.y - B.y };
  }
  function mid(p, q) { return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }
  function unit(p, q) {
    const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1;
    return { x: dx / L, y: dy / L };
  }

  /* ---------- ISO 标记小工具 ----------
     统一输出 [x, y] 数组：ISO.svg 只认数组，点用对象会取到 undefined 变成 NaN */
  const pt = p => (Array.isArray(p) ? p : [p.x, p.y]);
  const M = {
    line: (a, b, tone, opt) => Object.assign({ type: 'line', pts: [pt(a), pt(b)], tone }, opt || {}),
    dot: (p, tone, r) => ({ type: 'dot', at: pt(p), tone, r }),
    right: (p, d1, d2, tone) => ({ type: 'right', at: pt(p), d1: pt(d1), d2: pt(d2), tone }),
    label: (p, text, tone, opt) => Object.assign({ at: pt(p), text, tone }, opt || {}),
    plate: (pts, tone, opt) => Object.assign({ pts: pts.map(pt), tone }, opt || {})
  };

  /** 三角形顶点标签（往三角形外侧推一点，避免压在线上） */
  function vlabels(tri, opt) {
    const o = opt || {};
    const c = { x: (tri.A.x + tri.B.x + tri.C.x) / 3, y: (tri.A.y + tri.B.y + tri.C.y) / 3 };
    const out = (p, d) => {
      const u = unit(c, p);
      return { x: p.x + u.x * (d || 0.9), y: p.y + u.y * (d || 0.9) };
    };
    return [
      M.label(out(tri.A), 'A', 'hi', { size: 13, dx: -6, dy: -6 }),
      M.label(out(tri.B), 'B', 'hi', { size: 13, dx: 6, dy: -6 }),
      M.label(out(tri.C), 'C', 'hi', { size: 13, dx: 0, dy: -9 })
    ];
  }

  /** 一条高在等距图上的全部标记：线 + 垂足点 + 直角标记 */
  function altMarks(tri, key, tone) {
    const A = tri.alt[key];
    const u = unit(A.f, A.p);   // 指向顶点
    const v = unit(A.q, A.r);   // 底边方向
    const w = { x: -v.y, y: v.x };
    return [
      M.line(A.p, A.f, tone || 'green', { width: 2.4 }),
      M.dot(A.f, tone || 'green', 3.2),
      M.right(A.f, { x: A.f.x + v.x, y: A.f.y + v.y }, { x: A.f.x + w.x, y: A.f.y + w.y }, tone || 'green'),
      M.label(A.f, 'H', tone || 'green', { size: 11, dx: 8, dy: -8 })
    ];
  }

  /** 底边及其延长线（垂足落在形外时才需要画延长线） */
  function baseMarks(tri, key, tone) {
    const A = tri.alt[key];
    const u = unit(A.q, A.r);
    const q = A.q, r = A.r;
    const out = [];
    if (A.t < 0) out.push(M.line(q, { x: q.x - u.x * 3.2, y: q.y - u.y * 3.2 }, 'copper', { width: 1.6, dash: true }));
    else if (A.t > 1) out.push(M.line(r, { x: r.x + u.x * 3.2, y: r.y + u.y * 3.2 }, 'copper', { width: 1.6, dash: true }));
    return out;
  }

  /* ============================================================
     三维舞台：把 3D 样板代码收在这里，每课只写自己的内容
     ============================================================ */
  function stage(ctx) {
    const T = ctx.THREE, canvas = ctx.canvas;
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setClearColor(0xf8f6f1, 1);
    const scene = new T.Scene();
    scene.background = new T.Color(0xf8f6f1);
    // 正交相机：边长即真实长度
    const camera = new T.OrthographicCamera(-13, 13, 13, -13, 0.1, 200);
    scene.add(new T.AmbientLight(0xffffff, 1.6));
    const d1 = new T.DirectionalLight(0xffffff, 1.0); d1.position.set(6, 10, 22); scene.add(d1);
    const root = new T.Group(); scene.add(root);
    let fitPts = [{ x: -5, y: -5 }, { x: 5, y: 5 }];
    const grid = new T.GridHelper(40, 40, 0xdde5ec, 0xeff1f4);
    grid.rotation.x = Math.PI / 2; grid.position.z = -1.4; root.add(grid);

    // 标签高度按<b>像素</b>算，不按世界单位——否则场景一小标签就巨大。
    function label(text, color, scale) {
      const pad = 12, fs = 46;
      const c = document.createElement('canvas');
      const g = c.getContext('2d');
      g.font = '600 ' + fs + 'px ui-monospace, Consolas, "Microsoft YaHei", monospace';
      const w = Math.ceil(g.measureText(text).width) + pad * 2;
      c.width = w; c.height = fs + pad * 2;
      const g2 = c.getContext('2d');
      g2.font = '600 ' + fs + 'px ui-monospace, Consolas, "Microsoft YaHei", monospace';
      g2.fillStyle = 'rgba(255,252,247,.93)';
      g2.strokeStyle = 'rgba(120,140,160,.35)'; g2.lineWidth = 3;
      const r = 14;
      g2.beginPath();
      g2.moveTo(r, 0); g2.arcTo(c.width, 0, c.width, c.height, r);
      g2.arcTo(c.width, c.height, 0, c.height, r); g2.arcTo(0, c.height, 0, 0, r);
      g2.arcTo(0, 0, c.width, 0, r); g2.closePath(); g2.fill(); g2.stroke();
      g2.fillStyle = color; g2.textBaseline = 'middle'; g2.textAlign = 'center';
      g2.fillText(text, c.width / 2, c.height / 2 + 2);
      const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
      const spr = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
      const h = pxToWorld(30 * (scale || 1));
      spr.scale.set((c.width / c.height) * h, h, 1);
      spr.renderOrder = 10;
      return spr;
    }
    // 像素 → 世界单位
    function pxToWorld(px) {
      const r = canvas.parentElement.getBoundingClientRect();
      const worldH = camera.top - camera.bottom;
      return px / Math.max(1, r.height) * worldH;
    }
    function edge(p, q, width, color, opacity) {
      const len = Math.hypot(q.x - p.x, q.y - p.y) || 0.001;
      const m = new T.Mesh(new T.PlaneGeometry(len, width),
        new T.MeshBasicMaterial({ color, depthTest: false, transparent: opacity != null, opacity: opacity == null ? 1 : opacity }));
      m.position.set((p.x + q.x) / 2, (p.y + q.y) / 2, .04);
      m.rotation.z = Math.atan2(q.y - p.y, q.x - p.x);
      m.renderOrder = 5;
      return m;
    }
    function fill(pts, color, opacity) {
      const sh = new T.Shape();
      sh.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i].x, pts[i].y);
      sh.closePath();
      const m = new T.Mesh(new T.ShapeGeometry(sh),
        new T.MeshBasicMaterial({ color, transparent: true, opacity: opacity == null ? .22 : opacity, depthWrite: false }));
      return m;
    }
    function dot(p, color, r) {
      const m = new T.Mesh(new T.CircleGeometry(r || .34, 24),
        new T.MeshBasicMaterial({ color, depthTest: false }));
      m.position.set(p.x, p.y, .06); m.renderOrder = 6;
      return m;
    }
    function clear() {
      root.children.slice().forEach(c => {
        root.remove(c);
        c.traverse && c.traverse(o => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
        });
      });
      root.add(grid);
    }
    function fit(pts, pad) {
      if (!pts || !pts.length) return;
      const pd = pad == null ? 1.8 : pad;
      const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
      const b = { minX: Math.min(...xs) - pd, maxX: Math.max(...xs) + pd, minY: Math.min(...ys) - pd, maxY: Math.max(...ys) + pd };
      const r = canvas.parentElement.getBoundingClientRect();
      const aspect = Math.max(0.2, r.width / Math.max(1, r.height));
      const need = Math.max(b.maxY - b.minY, (b.maxX - b.minX) / aspect) * 1.24;
      camera.top = need / 2; camera.bottom = -need / 2;
      camera.left = -need * aspect / 2; camera.right = need * aspect / 2;
      const cx = (b.minX + b.maxX) / 2, cy = (b.minY + b.maxY) / 2;
      camera.position.set(cx, cy, 60); camera.lookAt(cx, cy, 0);
      camera.updateProjectionMatrix();
    }
    function resize() {
      const r = canvas.parentElement.getBoundingClientRect();
      renderer.setSize(r.width, r.height, false);
      fit(fitPts);
    }
    window.addEventListener('resize', resize);
    setTimeout(resize, 30);
    function render() { renderer.render(scene, camera); requestAnimationFrame(render); }

    return {
      root, scene, camera, renderer, label, edge, fill, dot, clear, fit, resize, render,
      setFitPts: (pts) => { fitPts = pts; }
    };
  }

  global.TRI = { compute, parallel4, mid, unit, M, vlabels, altMarks, baseMarks, stage, DEG, sin, cos };
})(typeof window !== 'undefined' ? window : globalThis);
