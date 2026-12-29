'use strict';
/* کف‌سازی: از هوا، آسفالت و بتن با فاصلهٔ زیاد روی هم کشیده می‌شوند تا سوسو نزنند (تا ۱٫۸ متر بالاتر از زمین).
   روی زمین همان لایه‌ها تخت و هم‌سطح می‌شوند و groundAt همین سطح را برمی‌گرداند تا پای کسی توی زمین نرود. */
const PAVE = .92, HWAY = .25;
// بزرگراه از کف تأسیسات (بالاتر) آرام به سطح دشت می‌رسد
const hwayOff = z => lerp(.90, HWAY, clamp((z - W.layout.d / 2 + 20) / 100, 0, 1));
function paveOff(x, z) {
  const L = W.layout; if (!L) return 0; const e = Math.max(Math.abs(x) - L.w / 2, Math.abs(z) - L.d / 2); let o = e < 1.5 ? PAVE * Math.min(1, 1 - e / 1.5) : 0;
  const a = Math.abs(x); if (a < 10.5 && z > L.d / 2 - 20 && z < 11500) o = Math.max(o, hwayOff(z) * Math.min(1, (10.5 - a) / 1.5)); return o;
}
// بعضی تکه‌های جاده پشت‌ورو ساخته می‌شدند و از زاویهٔ کم تیره دیده می‌شدند
function faceUp(m) { const v = m.v; for (let i = 0; i < v.length; i += 27) { if (v[i + 4] >= 0) continue; for (const k of [0, 9, 18]) for (let q = 3; q < 6; q++) v[i + k + q] *= -1; for (let q = 0; q < 9; q++) { const t = v[i + 9 + q]; v[i + 9 + q] = v[i + 18 + q]; v[i + 18 + q] = t; } } return m; }
// نسخهٔ تخت: پنج لایه که با polygonOffset به ترتیب روی هم می‌نشینند
function lowPave(v, own) {
  const L = W.layout, X = L.w / 2 + .1, Z = L.d / 2 + .1, out = [[], [], [], [], []];
  for (let i = 0; i < v.length; i += 27) {
    const T = [0, 9, 18].map(k => Array.from(v.subarray ? v.subarray(i + k, i + k + 9) : v.slice(i + k, i + k + 9))), y = T[0][1], ins = T.every(p => Math.abs(p[0]) < X && Math.abs(p[2]) < Z), hw = own && !ins && T.every(p => Math.abs(p[0]) < 9.1 && p[2] > L.d / 2 - 21), plain = Math.hypot(T[0][3], T[0][4], T[0][5]) < 1.5; let k;
    if (ins) { k = y < .6 ? 0 : y < 1.2 ? plain ? 4 : 1 : y < 1.6 ? 2 : y < 1.9 ? 3 : 4; for (const p of T) p[1] = k ? .90 : .86; }
    else if (hw) { k = T.every(p => Math.abs(p[0]) < 1) ? 4 : 3; for (const p of T) p[1] = Math.max(bedAt(0, p[2]), 0) + hwayOff(p[2]); }
    else { const o = Math.max(...T.map(p => p[1] - triAt(p[0], p[2]))); k = plain ? 4 : o < .505 ? 1 : o < .515 ? 2 : 3; const G3 = T.map(p => clamp(p[1] - triAt(p[0], p[2]), 0, 2)), low = Math.min(...G3), flat = Math.abs(T[0][1] - T[1][1]) + Math.abs(T[0][1] - T[2][1]) < .001; T.forEach((p, j) => p[1] -= flat ? low * .97 : G3[j] * .8); }
    for (const p of T) for (const q of p) out[k].push(q);
  }
  return out;
}
function drawPave(foot) {
  if (!foot) { poly(-1, -6); draw(W.roads2); draw(W.roads); return; }
  W.low.forEach((m, k) => { if (!m) return; poly(k ? -k : 1, k ? -4 * k : 6); draw(m); });
}
