/* ============================================================
   site-check.mjs —— 站点体检
   ------------------------------------------------------------
   一次性回答三件事：
     ① 服务在不在（4173 端口）
     ② 封面图能不能取到（本地原创 18 门 + 抽 5 门厂商课）
     ③ 课件体能不能取到（本地原创 18 门）
   用法: node tools/site-check.mjs
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COURSES = path.join(HERE, '..', 'courses');
const BASE = process.env.SITE_BASE || 'http://localhost:4173';

const ids = [];
for (const d of fs.readdirSync(COURSES)) {
  const sp = path.join(COURSES, d, 'spec.json');
  if (!fs.existsSync(sp)) continue;
  ids.push(JSON.parse(fs.readFileSync(sp, 'utf8')).course.id);
}

let bad = 0;
const head = await fetch(BASE + '/api/catalog').catch(() => null);
if (!head || !head.ok) {
  console.log('✗ 服务没起来：' + BASE);
  console.log('  拉起来：wscript student-class\\server\\start-hidden.vbs');
  console.log('  或双击：student-class\\server\\start-site.bat');
  process.exit(1);
}
const cat = await head.json();
const mine = (cat.products || []).filter(p => (p.features || []).includes('本地原创'));
console.log('✓ 服务正常，共 ' + cat.products.length + ' 门，本地原创 ' + mine.length + ' 门');

async function probe(url, want) {
  try {
    const r = await fetch(url);
    if (!r.ok) return 'HTTP ' + r.status;
    const type = String(r.headers.get('content-type') || '');
    const buf = Buffer.from(await r.arrayBuffer());
    if (want === 'img' && !type.startsWith('image/')) return '不是图片（type=' + type + '）';
    if (want === 'png' && buf.slice(0, 4).toString('hex') !== '89504e47') return '不是 PNG';
    if (want === 'html' && !buf.slice(0, 400).toString('utf8').includes('<!doctype')) return '不是 HTML';
    return null;
  } catch (e) { return String(e.message || e).slice(0, 60); }
}

let covBad = 0, cwBad = 0;
for (const id of ids) {
  const e1 = await probe(BASE + '/images/course-covers-v13/' + id + '.png', 'png');
  if (e1) { covBad++; console.log('  ✗ 封面 ' + id + '：' + e1); }
  const e2 = await probe(BASE + '/courseware/' + id + '.html', 'html');
  if (e2) { cwBad++; console.log('  ✗ 课件 ' + id + '：' + e2); }
}
console.log((covBad ? '✗ ' : '✓ ') + '封面 ' + ids.length + ' 门' + (covBad ? '（' + covBad + ' 张坏）' : ''));
console.log((cwBad ? '✗ ' : '✓ ') + '课件 ' + ids.length + ' 门' + (cwBad ? '（' + cwBad + ' 门坏）' : ''));

/* 抽 5 门厂商课看封面 */
const ven = (cat.products || []).filter(p => !(p.features || []).includes('本地原创')).slice(0, 5);
let venBad = 0;
for (const p of ven) {
  if (!p.cover) continue;
  const e = await probe(BASE + p.cover, 'img');   // 厂商课封面是 webp/png，按 content-type 判
  if (e) { venBad++; console.log('  ! 厂商封面 ' + p.id + '：' + e); }
}
console.log((venBad ? '! ' : '✓ ') + '厂商封面抽查 ' + ven.length + ' 门' + (venBad ? '（' + venBad + ' 张坏）' : ''));

bad = covBad + cwBad;
process.exit(bad ? 1 : 0);
