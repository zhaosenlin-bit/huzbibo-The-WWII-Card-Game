import { chromium } from 'playwright';
const b = await chromium.launch({ headless: true, args: ['--use-angle=default'] });
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
await p.goto('http://localhost:4180/dist/afe-1204.html', { waitUntil: 'load' });
await p.waitForTimeout(900);
console.log(JSON.stringify(await p.evaluate(() => {
  const t = TRI.compute({ angA: 60, angB: 70, sideC: 7 });
  const plates = [TRI.M.plate([[t.A.x, t.A.y], [t.B.x, t.B.y], [t.C.x, t.C.y]], 'blue')];
  const marks = [];
  ['a','b','c'].forEach(k => { if (k === 'a') return; const A = t.alt[k];
    marks.push(TRI.M.line(A.p, A.f, 'lo', { width: 1.3, dash: true })); });
  marks.push.apply(marks, TRI.altMarks(t, 'a', 'green'));
  marks.push.apply(marks, TRI.baseMarks(t, 'a', 'copper'));
  const labels = TRI.vlabels(t);
  const bad = [];
  plates.forEach((pl, i) => pl.pts.forEach((q, j) => { if (!isFinite(q[0]) || !isFinite(q[1])) bad.push('plate ' + i + ' pt' + j + ' = ' + JSON.stringify(q)); }));
  marks.forEach((m, i) => {
    if (m.type === 'line') m.pts.forEach((q,j) => { if (!isFinite(q[0])||!isFinite(q[1])) bad.push('mark ' + i + ' pt' + j + '=' + JSON.stringify(q)); });
    else if (m.at && (!isFinite(m.at[0])||!isFinite(m.at[1]))) bad.push('mark ' + i + ' at=' + JSON.stringify(m.at));
  });
  labels.forEach((l,i) => { if (!isFinite(l.at[0])||!isFinite(l.at[1])) bad.push('label ' + i + ' at=' + JSON.stringify(l.at)); });
  return { 板数: plates.length, 标记数: marks.length, 标签数: labels.length, 坏点: bad.slice(0,8),
           样本板: plates[0].pts, 样本标记: marks.map(m=>({t:m.type, p:m.pts, at:m.at})).slice(0,3) };
}), null, 1));
await b.close();
