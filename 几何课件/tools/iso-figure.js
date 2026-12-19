/* ============================================================
   等距教具图（iso figure）—— 把平面几何画成一块有厚度的"教具板"
   ------------------------------------------------------------
   仿 anatomy skill 的等距画法：方位角 45°、仰角 30°，
   四层色调、按景深排序（painter's order），带垂足点、直角标记和标签。

   给几何课件用：舞台是"正视数学模型"（可交互），
   这里给的是同一几何体的"教具图"（精确、可打印）。

   ⚠️ 两种投影，按内容选：
     · ISO.svg(o)  等距投影（默认）——适合立体构造（多面体、折叠、轨迹）
     · ISO.flat(o) 正投影 —— 适合<b>平面图形</b>：等距会把直角压成 120°，
       平面几何课件（垂直平分线、最短路径…）必须用正投影，否则角度是假的
   ------------------------------------------------------------
   用法：
     ISO.svg({ width, height, plates, marks, labels, caption })
     ISO.flat({ width, height, plates, marks, labels, caption })
     plates  [{pts:[[x,y]...], tone}]            每块板（多边形，逆时针无所谓）
     marks   [{type:'line',pts:[[x,y],[x,y]],tone},
              {type:'dot',at:[x,y],tone,r},
              {type:'right',at:[x,y],d1:[x,y],d2:[x,y],tone}]
     labels  [{at:[x,y],text,tone,size,dx,dy}]
     caption 底部说明文字
   ============================================================ */
(function (global) {
  'use strict';

  const DEG = Math.PI / 180;
  const COS30 = Math.cos(30 * DEG);

  // 四层色调：同一色相、明度递减（anatomy 的 SHADES=4）
  const TONE = {
    hi: { fill: '#f4efe6', stroke: '#33405a', sw: 1.1 },
    mid: { fill: '#ddd2c0', stroke: '#33405a', sw: 1.1 },
    lo: { fill: '#bdb0a0', stroke: '#2c3850', sw: 1.1 },
    blue: { fill: '#c3d2e4', stroke: '#355c8a', sw: 1.4 },
    copper: { fill: '#e8d5bd', stroke: '#a67c4c', sw: 1.4 },
    green: { fill: '#c6ddca', stroke: '#3f7d52', sw: 1.5 },
    red: { fill: '#eecdc6', stroke: '#c6372d', sw: 1.5 },
    purple: { fill: '#d8d1ea', stroke: '#7a6ba8', sw: 1.4 }
  };

  // 等距投影：方位角 45°、仰角 30°
  function isoPt(x, y, z, s) {
    return [(x - y) * COS30 * s, ((x + y) * 0.5 - z) * s];
  }
  // 正投影：数学坐标 y 向上，屏幕 y 向下
  function flatPt(x, y, z, s) {
    return [x * s, (-y - z) * s];
  }

  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function poly(pts) { return pts.map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' '); }

  function render(o, project) {
    const W = o.width || 300, H = o.height || 240;
    const plates = o.plates || [], marks = o.marks || [], labels = o.labels || [];
    const THICK = o.thick == null ? 0.42 : o.thick;

    // 先把所有 3D 点收集出来，定投影比例
    const all = [];
    plates.forEach(p => p.pts.forEach(q => all.push([q[0], q[1], 0])));
    marks.forEach(m => {
      if (m.type === 'line') m.pts.forEach(q => all.push([q[0], q[1], 0]));
      else if (m.type === 'dot') all.push([m.at[0], m.at[1], 0]);
      else if (m.type === 'right') all.push([m.at[0], m.at[1], 0]);
    });
    labels.forEach(l => all.push([l.at[0], l.at[1], 0]));

    // 投影 + 自动适配
    const proj0 = all.map(p => project(p[0], p[1], p[2], 1));
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    proj0.forEach(p => {
      minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]);
      minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]);
    });
    const pad = o.pad == null ? 26 : o.pad;
    const bw = (maxX - minX) || 1, bh = (maxY - minY) || 1;
    const capH = o.caption ? 22 : 0;              // 底部给图注留位，别压在图形上
    const s = Math.min((W - pad * 2) / bw, (H - pad * 2 - capH) / bh);
    const ox = (W - bw * s) / 2 - minX * s;
    const oy = (H - capH - bh * s) / 2 - minY * s;
    const P3 = (x, y, z) => { const q = project(x, y, z, s); return [q[0] + ox, q[1] + oy]; };

    const body = [];

    // ---- 板：先画侧壁（暗），再画顶面（亮）----
    plates.forEach(p => {
      const tone = TONE[p.tone] || TONE.hi;
      const side = TONE.lo;          // 侧壁统一用最暗的一层
      const pts = p.pts;
      // 侧壁
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const t0 = P3(a[0], a[1], 0), t1 = P3(b[0], b[1], 0);
        const b0 = P3(a[0], a[1], -THICK), b1 = P3(b[0], b[1], -THICK);
        // 等距时只画朝向观察者的那几条边（按深度粗略判断）；正投影时四边都画
        const depthA = a[0] + a[1], depthB = b[0] + b[1];
        if (project === isoPt && depthA + depthB < 0) continue;   // 背面的边不画
        body.push('<polygon points="' + poly([t0, t1, b1, b0]) + '" fill="' + side.fill +
          '" stroke="' + side.stroke + '" stroke-width="0.8"/>');
      }
      // 顶面
      const top = pts.map(q => P3(q[0], q[1], 0));
      body.push('<polygon points="' + poly(top) + '" fill="' + tone.fill +
        '" stroke="' + tone.stroke + '" stroke-width="' + tone.sw + '" stroke-linejoin="round"/>');
    });

    // ---- 标记 ----
    marks.forEach(m => {
      const tone = TONE[m.tone] || TONE.hi;
      if (m.type === 'line') {
        const a = P3(m.pts[0][0], m.pts[0][1], 0.02), b = P3(m.pts[1][0], m.pts[1][1], 0.02);
        body.push('<line x1="' + a[0].toFixed(2) + '" y1="' + a[1].toFixed(2) + '" x2="' + b[0].toFixed(2) +
          '" y2="' + b[1].toFixed(2) + '" stroke="' + tone.stroke + '" stroke-width="' + (m.width || 2) +
          '" stroke-linecap="round"' + (m.dash ? ' stroke-dasharray="6 4"' : '') + '/>');
      } else if (m.type === 'dot') {
        const c = P3(m.at[0], m.at[1], 0.03);
        body.push('<circle cx="' + c[0].toFixed(2) + '" cy="' + c[1].toFixed(2) + '" r="' + (m.r || 3.4) +
          '" fill="' + tone.stroke + '" stroke="#fffdf8" stroke-width="1.1"/>');
      } else if (m.type === 'right') {
        // 直角标记：沿两条边各走一小段
        const a = m.at, d1 = m.d1, d2 = m.d2;
        const L = Math.hypot(d1[0] - a[0], d1[1] - a[1]) || 1;
        const L2 = Math.hypot(d2[0] - a[0], d2[1] - a[1]) || 1;
        const k = 0.32;
        const p1 = [a[0] + (d1[0] - a[0]) / L * L * k, a[1] + (d1[1] - a[1]) / L * L * k];
        const p2 = [a[0] + (d2[0] - a[0]) / L2 * L2 * k, a[1] + (d2[1] - a[1]) / L2 * L2 * k];
        const p3 = [p1[0] + (p2[0] - a[0]), p1[1] + (p2[1] - a[1])];
        [[p1, p3], [p3, p2]].forEach(pair => {
          const u = P3(pair[0][0], pair[0][1], 0.03), v = P3(pair[1][0], pair[1][1], 0.03);
          body.push('<line x1="' + u[0].toFixed(2) + '" y1="' + u[1].toFixed(2) + '" x2="' + v[0].toFixed(2) +
            '" y2="' + v[1].toFixed(2) + '" stroke="' + tone.stroke + '" stroke-width="1.4"/>');
        });
      }
    });

    // ---- 标签 ----
    labels.forEach(l => {
      const c = P3(l.at[0], l.at[1], 0.04);
      const size = l.size || 11;
      body.push('<text x="' + (c[0] + (l.dx || 0)).toFixed(2) + '" y="' + (c[1] + (l.dy || 0)).toFixed(2) +
        '" font-family="Georgia, Noto Serif CJK SC, serif" font-size="' + size + '" font-weight="600" text-anchor="middle" ' +
        'dominant-baseline="middle" fill="' + ((TONE[l.tone] || TONE.hi).stroke) + '">' + esc(l.text) + '</text>');
    });

    const cap = o.caption
      ? '<text x="' + (W / 2).toFixed(0) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10.5" fill="#7c8a9c" ' +
        'font-family="Microsoft YaHei, PingFang SC, sans-serif">' + esc(o.caption) + '</text>'
      : '';

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#fbf8f2"/>' +
      body.join('') + cap + '</svg>';
  }

  function svg(o) { return render(o, isoPt); }
  function flat(o) { return render(o, flatPt); }

  global.ISO = { svg, flat, TONE };
})(typeof window !== 'undefined' ? window : globalThis);
