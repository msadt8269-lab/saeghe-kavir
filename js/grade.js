'use strict';
/* رنگ‌آمیزی تصویر. برای هر ساعت روز و هر سبک یک جدول رنگ سه‌بعدی (۳۲×۳۲×۳۲) ساخته می‌شود و شیدر آخر فقط از آن می‌خواند.
   sh و hi رنگ سایه و روشنایی، con کنتراست، sat سیری رنگ، lift سیاه‌های کمی بازشده، tq کشیدن آبی‌ها به فیروزه‌ای. */
const LOOKS = {
  film: {
    dawn: { sh: [.90, 1.0, 1.10], hi: [1.05, 1.0, .925], con: .50, sat: 1.06, lift: .010, tq: .25 },
    day: { sh: [.93, 1.0, 1.07], hi: [1.035, 1.0, .945], con: .50, sat: 1.05, lift: .006, tq: .30 },
    dusk: { sh: [.88, .97, 1.15], hi: [1.065, .99, .905], con: .50, sat: 1.07, lift: .012, tq: .15 },
    night: { sh: [.84, .98, 1.16], hi: [1.07, 1.0, .88], con: .46, sat: .82, lift: .010, tq: .10 },
  },
  nat: { any: { sh: [.945, 1, 1.055], hi: [1.022, 1, .955], con: .42, sat: 1.02, lift: .006, tq: 0 }, night: { sh: [.88, .97, 1.12], hi: [1.02, 1, .955], con: .42, sat: .74, lift: .006, tq: 0 } },
  news: { any: { sh: [.99, 1, .99], hi: [1.02, 1.01, .93], con: .72, sat: .58, lift: .022, tq: 0 }, night: { sh: [.94, 1, 1.03], hi: [1.02, 1, .94], con: .60, sat: .46, lift: .020, tq: 0 } },
};
const GRD = {};
function gradeColor(c, g) {
  let l = .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; const mx = Math.max(...c), mn = Math.min(...c), s0 = mx - mn;
  if (g.tq && c[2] > c[0]) { const k = g.tq * Math.min(1, (c[2] - c[0]) * 2.2); c = [c[0], c[1] + (c[2] - c[1]) * k * .35, c[2] - (c[2] - c[1]) * k * .12]; }
  const v = 1 + (g.sat - 1) * (g.sat > 1 ? 1 - .7 * s0 : 1); c = c.map(x => clamp(l + (x - l) * v, 0, 1)); // رنگ‌های خیلی سیر بیشتر از این سیر نمی‌شوند
  c = c.map(x => lerp(x, x * x * (3 - 2 * x), g.con)); l = .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; const t = smooth(.06, .72, l);
  return c.map((x, i) => clamp((x * (1 - 2 * g.lift) + g.lift) * lerp(g.sh[i], g.hi[i], t), 0, 1));
}
function gradeLut() {
  const k = LOOKS[G.look] ? G.look : 'film', L = LOOKS[k], key = k + G.time; if (GRD[key]) return GRD[key]; const g = L[G.time] || L.any || L.dawn, N = 32, a = new Float32Array(N * N * N * 4); let o = 0;
  for (let b = 0; b < N; b++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const c = gradeColor([i / (N - 1), j / (N - 1), b / (N - 1)], g); a[o++] = c[0]; a[o++] = c[1]; a[o++] = c[2]; a[o++] = 1; }
  const t = GRD[key] = new THREE.Data3DTexture(half(a), N, N, N); t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
