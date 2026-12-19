/* 核对 afe-792 心脏知识表：注释是不是真的换了上去 */
import fs from 'node:fs';

const F = 'D:/my_know/游戏/逆反项目/student-class/mirror/leqixiang/courseware/afe-792.html';
const html = fs.readFileSync(F, 'utf8');

function grab(marker) {
  const s = html.indexOf(marker);
  if (s < 0) return null;
  let d = 0, end = -1;
  const open = html.indexOf('{', s + marker.length - 1);
  for (let k = open; k < html.length; k++) {
    if (html[k] === '{') d++;
    else if (html[k] === '}') { d--; if (!d) { end = k; break; } }
  }
  return html.slice(open, end + 1);
}

const ii = grab('const ii=');
if (!ii) { console.log('✗ 找不到知识表'); process.exit(1); }

const IDS = ['rightAtrium', 'leftVentricle', 'aorta', 'tricuspidValve', 'pulmonaryVein', 'myocardialWall'];
for (const id of IDS) {
  const at = ii.indexOf('id:"' + id + '"');
  if (at < 0) { console.log('✗ 缺 ' + id); continue; }
  const open = ii.lastIndexOf('{', at);
  let d = 0, end = -1;
  for (let k = open; k < ii.length; k++) {
    if (ii[k] === '{') d++;
    else if (ii[k] === '}') { d--; if (!d) { end = k; break; } }
  }
  const blk = ii.slice(open, end + 1);
  const g = k => {
    const m = new RegExp(k + ':"((?:[^"\\\\]|\\\\.)*)"').exec(blk);
    return m ? m[1] : '(没找到)';
  };
  console.log('\n【' + g('name') + '】 ' + g('category'));
  console.log('  功能：' + g('function'));
  console.log('  线路：' + g('bloodFlow'));
  console.log('  易错：' + g('misconception'));
}

/* 心动周期三段 */
const rn = html.match(/const Rn=(\[.*?\])function/s);
if (rn) {
  console.log('\n=== 心动周期三段 ===');
  const arr = JSON.parse(rn[1].replace(/([{,])"([A-Za-z_][A-Za-z0-9_]*)":/g, '$1$2:').replace(/,(\s*[}\]])/g, '$1'));
  for (const p of arr) {
    console.log('  ' + p.name + '：' + p.valveState);
    console.log('    路线 ' + p.flowDirection);
  }
}

/* 旁白 */
const kn = html.match(/const kn=(\[.*?\]);/s);
if (kn) {
  const arr = JSON.parse(kn[1].replace(/([{,])"([A-Za-z_][A-Za-z0-9_]*)":/g, '$1$2:'));
  console.log('\n=== 旁白 ' + arr.length + ' 条 ===');
  console.log('  ' + arr[3].title + '：' + arr[3].narration);
  console.log('  ' + arr[10].title + '：' + arr[10].narration);
}
