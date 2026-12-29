/* SSTV çekirdeği: mod tablosu, kodlayıcı, çözücü. DOM kullanmaz, bağımlılığı yoktur. */
(function (root) {
'use strict';

/* ---------- Mod tablosu ----------
   Bir satır, sıralı parçalardan oluşur; hem kodlayıcı hem çözücü aynı tanımı kullanır.
   ['S',ms] senkron  ['F',ms,Hz] sabit ton  ['C',ms,kanal] resim verisi (w piksel) */
const S = d => ['S', d], F = (d, f) => ['F', d, f], C = (d, c) => ['C', d, c];
const MODES = [];
function add(o) {
  o.lh = o.lh || 1; o.sf = 1200; o.lo = 1500; o.hi = 2300;
  if (o.narrow) { o.sf = 1900; o.lo = 2044; }
  o.outH = o.h * o.lh;
  if (typeof o.line !== 'function') { const it = o.line; o.line = () => it; }
  let t = 0; o.syncAt = -1;
  for (const i of o.line(0)) { if (i[0] === 'S') { o.syncAt = t; o.syncD = i[1]; } t += i[1]; }
  if (!o.T) o.T = t;
  o.sec = o.T * o.L / 1000;
  if (o.vis !== undefined && o.raw === undefined) {
    let p = 0; for (let b = 0; b < 7; b++) p ^= o.vis >> b & 1;
    o.raw = o.vis | p << 7;
  }
  MODES.push(o);
}
const rgb = (id, name, fam, vis, w, h, T, line, x) => add(Object.assign({ id, name, fam, vis, w, h, L: h, T, type: 'rgb', line }, x));

const martin = tw => [S(4.862), F(.572, 1500), C(tw, 'G'), F(.572, 1500), C(tw, 'B'), F(.572, 1500), C(tw, 'R'), F(.572, 1500)];
rgb('M1', 'Martin M1', 'Martin', 44, 320, 256, 446.446, martin(146.432));
rgb('M2', 'Martin M2', 'Martin', 40, 320, 256, 226.798, martin(73.216));
rgb('M3', 'Martin M3', 'Martin', 36, 320, 128, 446.446, martin(146.432), { lh: 2 });
rgb('M4', 'Martin M4', 'Martin', 32, 320, 128, 226.798, martin(73.216), { lh: 2 });
const scottie = tw => [F(1.5, 1500), C(tw, 'G'), F(1.5, 1500), C(tw, 'B'), S(9), F(1.5, 1500), C(tw, 'R')];
rgb('S1', 'Scottie S1', 'Scottie', 60, 320, 256, 428.22, scottie(138.24), { pre: 9 });
rgb('S2', 'Scottie S2', 'Scottie', 56, 320, 256, 277.692, scottie(88.064), { pre: 9 });
rgb('S3', 'Scottie S3', 'Scottie', 52, 320, 128, 428.22, scottie(138.24), { pre: 9, lh: 2 });
rgb('S4', 'Scottie S4', 'Scottie', 48, 320, 128, 277.692, scottie(88.064), { pre: 9, lh: 2 });
rgb('SDX', 'Scottie DX', 'Scottie', 76, 320, 256, 1050.3, scottie(345.6), { pre: 9 });

add({ id: 'R36', name: 'Robot 36', fam: 'Robot', vis: 8, w: 320, h: 240, L: 240, T: 150, type: '420',
  line: (a => k => a[k & 1])([0, 1].map(o => [S(9), F(3, 1500), C(88, 'Y'), ['F', 4.5, o ? 2300 : 1500, 'P'], F(1.5, 1900), C(44, 'C')])) });
add({ id: 'R72', name: 'Robot 72', fam: 'Robot', vis: 12, w: 320, h: 240, L: 240, T: 300, type: 'yuv',
  line: [S(9), F(3, 1500), C(138, 'Y'), F(4.5, 1500), F(1.5, 1900), C(69, 'U'), F(4.5, 2300), F(1.5, 1900), C(69, 'V')] });
add({ id: 'R24', name: 'Robot 24', fam: 'Robot', vis: 4, w: 320, h: 120, lh: 2, L: 120, T: 200, type: 'yuv',
  line: [S(6), F(2, 1500), C(92, 'Y'), F(3, 1500), F(1, 1900), C(46, 'U'), F(3, 2300), F(1, 1900), C(46, 'V')] });
add({ id: 'BW8', name: 'Robot S/B 8', fam: 'Robot', vis: 2, w: 320, h: 120, lh: 2, L: 120, T: 66.89709, type: 'bw', line: [S(6), F(2, 1500), C(58.89709, 'Y')] });
add({ id: 'BW12', name: 'Robot S/B 12', fam: 'Robot', vis: 6, raw: 0x86, w: 320, h: 120, lh: 2, L: 120, T: 100, type: 'bw', line: [S(6), F(2, 1500), C(92, 'Y')] });
add({ id: 'BW24', name: 'Robot S/B 24', fam: 'Robot', vis: 10, w: 320, h: 240, L: 240, T: 100, type: 'bw', line: [S(7), C(93, 'Y')] });

const pair = (id, name, fam, code, w, h, tw, s, p, x) => add(Object.assign({ id, name, fam, w, h, L: h / 2, type: 'pd',
  line: [S(s), F(p, x && x.narrow ? 2044 : 1500), C(tw, 'Y'), C(tw, 'U'), C(tw, 'V'), C(tw, 'Z')] }, code, x));
for (const [n, v, w, h, tw] of [[50, 93, 320, 256, 91.52], [90, 99, 320, 256, 170.24], [120, 95, 640, 496, 121.6], [160, 98, 512, 400, 195.584],
  [180, 96, 640, 496, 183.04], [240, 97, 640, 496, 244.48], [290, 94, 800, 616, 228.8]])
  pair('PD' + n, 'PD ' + n, 'PD', { vis: v }, w, h, tw, 20, 2.08);

for (const [n, v, s, p, tw, T] of [[3, 113, 5.208, 1.042, 133.333, 409.375], [5, 114, 7.813, 1.562375, 200, 614.0625], [7, 115, 10.417, 2.083, 266.667, 818.75]])
  rgb('P' + n, 'Pasokon P' + n, 'Pasokon', v, 640, 496, T, [S(s), F(p, 1500), C(tw, 'R'), F(p, 1500), C(tw, 'G'), F(p, 1500), C(tw, 'B'), F(p, 1500)]);

for (const [n, v, s, tw, T] of [[60, 59, 5.5006, 78.128, 240.3846], [120, 63, 5.52248, 156.5, 475.52248], [180, 55, 5.5437, 235, 711.0437]])
  rgb('SC' + n, 'Wraase SC2-' + n, 'Wraase', v, 320, 256, T, [S(s), F(.5, 1500), C(tw, 'R'), C(tw, 'G'), C(tw, 'B')]);

rgb('AVT', 'AVT 90', 'AVT', 68, 320, 240, 375, [C(125, 'R'), C(125, 'G'), C(125, 'B')]);

for (const [n, r, tw] of [[73, 0x25, 140], [115, 0x29, 223], [140, 0x2a, 270], [175, 0x2c, 340]])
  pair('MP' + n, 'MMSSTV MP' + n, 'MMSSTV', { raw: r << 8 | 0x23 }, 320, 256, tw, 9, 1);
const mr = (id, name, r, w, h, tw) => add({ id, name, fam: 'MMSSTV', raw: r << 8 | 0x23, w, h, L: h, type: 'yuv',
  line: [S(9), F(1, 1500), C(tw, 'Y'), F(.1, 1500), C(tw / 2, 'U'), F(.1, 1500), C(tw / 2, 'V'), F(.1, 1500)] });
for (const [n, r, tw] of [[73, 0x45, 138], [90, 0x46, 171], [115, 0x49, 220], [140, 0x4a, 269], [175, 0x4c, 337]]) mr('MR' + n, 'MMSSTV MR' + n, r, 320, 256, tw);
for (const [n, r, tw] of [[180, 0x85, 176.5], [240, 0x86, 236.5], [280, 0x89, 277.5], [320, 0x8a, 317.5]]) mr('ML' + n, 'MMSSTV ML' + n, r, 640, 496, tw);
for (const [n, c, tw] of [[73, 2, 140], [110, 4, 212], [140, 5, 270]])
  pair('MN' + n, 'MMSSTV MN' + n, 'Dar bant', { nvis: c }, 320, 256, tw, 9, 1, { narrow: true });
for (const [n, c, tw] of [[110, 0x14, 140], [140, 0x15, 180], [180, 0x16, 232]])
  rgb('MC' + n, 'MMSSTV MC' + n, 'Dar bant', undefined, 320, 256, 0, [S(8), F(.5, 2044), C(tw, 'R'), C(tw, 'G'), C(tw, 'B')], { nvis: c, narrow: true });

const BYID = {}, BYRAW = {}, BYN = {};
for (const m of MODES) { BYID[m.id] = m; if (m.raw !== undefined) BYRAW[m.raw] = m; if (m.nvis) BYN[m.nvis] = m; }

const AVT_BIT = 9.7646, AVT_FRAME = 165.9982;

/* ---------- Kodlayıcı ---------- */
function planesFrom(m, rgba) {
  const { w, h, lh } = m, P = {}, n = w * h;
  const R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0;
    for (let j = 0; j < lh; j++) { const i = ((y * lh + j) * w + x) * 4; r += rgba[i]; g += rgba[i + 1]; b += rgba[i + 2]; }
    const o = y * w + x; R[o] = r / lh; G[o] = g / lh; B[o] = b / lh;
  }
  if (m.type === 'rgb') return { R, G, B };
  const Y = new Float32Array(n), U = new Float32Array(n), V = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = R[i], g = G[i], b = B[i];
    Y[i] = 16 + .003906 * (65.738 * r + 129.057 * g + 25.064 * b);
    U[i] = 128 + .003906 * (112.439 * r - 94.154 * g - 18.285 * b);   // R-Y
    V[i] = 128 + .003906 * (-37.945 * r - 74.494 * g + 112.439 * b);  // B-Y
  }
  if (m.type === 'yuv') return { Y, U, V };
  if (m.type === 'bw') return { Y };
  const avg = (A, y, x) => (A[y * w + x] + A[(y + 1) * w + x]) / 2;
  if (m.type === '420') {
    P.Y = Y; P.C = new Float32Array(n);
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x++) { P.C[y * w + x] = avg(U, y, x); P.C[(y + 1) * w + x] = avg(V, y, x); }
    return P;
  }
  for (const c of 'YUVZ') P[c] = new Float32Array(w * m.L);
  for (let k = 0; k < m.L; k++) for (let x = 0; x < w; x++) {
    const o = k * w + x;
    P.Y[o] = Y[2 * k * w + x]; P.Z[o] = Y[(2 * k + 1) * w + x]; P.U[o] = avg(U, 2 * k, x); P.V[o] = avg(V, 2 * k, x);
  }
  return P;
}

function encode(m, rgba, o) {
  o = Object.assign({ fs: 48000, vox: true, call: '', amp: .9, vis: true }, o);
  const segs = []; let total = 0;
  const tone = (f, ms) => { segs.push(f, ms); total += ms; };
  const fsk = c => { for (let i = 0; i < 6; i++) tone(c >> i & 1 ? 1900 : 2100, 22); };
  if (o.vox) for (const f of m.narrow ? [1900, 2300, 1900, 2300] : [1900, 1500, 1900, 1500, 2300, 1500, 2300, 1500]) tone(f, 100);
  if (o.vis) {
    if (m.narrow) {
      tone(1900, 300); tone(2100, 100); tone(1900, 22);
      fsk(0x2d); fsk(0x15); fsk(m.nvis); fsk(m.nvis ^ 0x15);
    } else for (let r = m.id === 'AVT' ? 3 : 1; r--;) {
      tone(1900, 300); tone(1200, 10); tone(1900, 300); tone(1200, 30);
      for (let i = 0; i < (m.raw > 255 ? 16 : 8); i++) tone(m.raw >> i & 1 ? 1100 : 1300, 30);
      tone(1200, 30);
    }
    if (m.id === 'AVT') {
      for (let c = 0x5f; c >= 0x40; c--) {
        const word = c << 8 | 255 - c; tone(1900, AVT_BIT);
        for (let i = 15; i >= 0; i--) tone(word >> i & 1 ? 2200 : 1600, AVT_BIT);
      }
      tone(1900, .30514375);
    }
  }
  if (m.pre) tone(m.sf, m.pre);
  const header = total, P = planesFrom(m, rgba), sc = (m.hi - m.lo) / 255;
  for (let k = 0; k < m.L; k++) {
    let used = 0;
    for (const it of m.line(k)) {
      used += it[1];
      if (it[0] === 'S') tone(m.sf, it[1]);
      else if (it[0] === 'F') tone(it[2], it[1]);
      else { const p = P[it[2]], d = it[1] / m.w; for (let x = 0; x < m.w; x++) tone(m.lo + p[k * m.w + x] * sc, d); }
    }
    const rest = m.T - used;            // tablo yuvarlama farkı
    if (rest > 1e-6) tone(m.lo, rest);
  }
  const imgEnd = total;
  tone(m.narrow ? 1900 : 1500, 300);
  const call = (o.call || '').toUpperCase().replace(/[^\x20-\x5f]/g, '').slice(0, 16);
  if (call) {
    tone(2100, 100); tone(1900, 22); fsk(0x2a);
    let s = 0; for (const ch of call) { const c = ch.charCodeAt(0) - 0x20; s ^= c; fsk(c); }
    fsk(1); fsk(s & 63); tone(2100, 100);
  }
  const N = Math.ceil(total * o.fs / 1000), out = new Float32Array(N), tp = 2 * Math.PI;
  let n = 0, t = 0, ph = 0;
  for (let i = 0; i < segs.length; i += 2) {
    t += segs[i + 1]; const end = Math.min(N, t * o.fs / 1000), inc = tp * segs[i] / o.fs;
    while (n < end) { out[n++] = Math.sin(ph) * o.amp; ph += inc; if (ph > tp) ph -= tp; }
  }
  const ramp = Math.min(N >> 1, Math.round(o.fs * .004));
  for (let i = 0; i < ramp; i++) { const g = i / ramp; out[i] *= g; out[N - 1 - i] *= g; }
  return { samples: out, fs: o.fs, header, imgEnd, total };
}

/* ---------- Ölçüm için FFT ---------- */
class Spectrum {
  constructor(fs) {
    this.n = 2048; this.fs = fs; this.hop = Math.round(fs / 25); this.buf = new Float32Array(this.n); this.p = 0; this.c = 0;
    this.win = Float32Array.from({ length: this.n }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / this.n));
    this.cos = Float64Array.from({ length: this.n / 2 }, (_, i) => Math.cos(2 * Math.PI * i / this.n));
    this.sin = Float64Array.from({ length: this.n / 2 }, (_, i) => Math.sin(2 * Math.PI * i / this.n));
    this.re = new Float64Array(this.n); this.im = new Float64Array(this.n);
    this.bins = Math.ceil(3200 * this.n / fs); this.hz = fs / this.n; this.noise = 0;
  }
  push(x) { this.buf[this.p] = x; this.p = (this.p + 1) % this.n; if (++this.c >= this.hop) { this.c = 0; return true; } return false; }
  run() {
    const { n, re, im } = this; let sq = 0, pk = 0;
    for (let i = 0, j = 0; i < n; i++) {
      const v = this.buf[(this.p + i) % n]; sq += v * v; if (Math.abs(v) > pk) pk = Math.abs(v);
      re[j] = v * this.win[i]; im[j] = 0;
      let b = n >> 1; while (j & b) { j ^= b; b >>= 1; } j |= b;
    }
    for (let s = 2; s <= n; s <<= 1) {
      const h = s >> 1, q = n / s;
      for (let a = 0; a < n; a += s) for (let k = 0; k < h; k++) {
        const c = this.cos[k * q], d = -this.sin[k * q], u = a + k, v = u + h;
        const r = re[v] * c - im[v] * d, i = re[v] * d + im[v] * c;
        re[v] = re[u] - r; im[v] = im[u] - i; re[u] += r; im[u] += i;
      }
    }
    // Tam ölçekli sinüsün toplam gücü 0 dB olacak şekilde ölçeklenir
    const k = 4 / (n * n) / 1.5 * 4 / 2 * 1, pw = new Float32Array(this.bins); let sig = 0, sb = 0;
    const lo = Math.round(1050 / this.hz), hi = Math.round(2350 / this.hz), all = [];
    for (let i = 1; i < this.bins; i++) {
      pw[i] = (re[i] * re[i] + im[i] * im[i]) * k;
      if (i >= lo && i <= hi) { sig += pw[i]; sb++; }
      const f = i * this.hz; if (f > 500 && f < 2700) all.push(pw[i]);
    }
    all.sort((a, b) => a - b);
    const ns = all[Math.floor(all.length * .2)] / .223;
    this.noise = this.noise ? this.noise * .9 + ns * .1 : ns;
    const nb = this.noise * sb;
    return { power: pw, hz: this.hz, level: 10 * Math.log10(sig + 1e-12), snr: 10 * Math.log10(Math.max(1e-3, (sig - nb) / (nb + 1e-13))), peak: pk, rms: Math.sqrt(sq / n) };
  }
}

/* ---------- Çözücü ---------- */
class Decoder {
  constructor(fs, on) {
    this.fs = fs; this.on = on || (() => {});
    this.dec = Math.max(1, Math.round(fs / 12000)); this.fd = fs / this.dec; this.ms = this.fd / 1000;
    this.N = Math.ceil(430 * this.fd);                  // en uzun mod (P7, 406 sn) halkaya sığar
    this.X = new Float64Array(this.N); this.Y = new Float64Array(this.N);
    this.n = 0; this.sx = 0; this.sy = 0; this.pr = 0; this.pi = 0;
    this.spec = new Spectrum(fs); this.auto = true; this.smooth = 1; this.lastE = 0; this.m2 = 0; this.m4 = 0; this.rx = null;
    this.setBand(900);
    this.hist = new Float64Array(this.taps * 2); this.hp = 0; this.dc = 0;
    this.stepN = Math.max(1, Math.round(this.ms)); this.sc = 0;
    this.ev = []; this.run = 0; this.pend = null; this.rx = null; this.last = null; this.fsk = null; this.fskHold = 0; this.uE = 0; this.uD = 0;
  }
  // Beklerken geniş bant (kaymış VIS tonları kesilmesin), resim sırasında kullanıcının bandı
  setBand(bw) { this.bw = bw; this.design(this.rx && !this.rx.seek ? bw : Math.max(bw, 1000)); }
  design(bw) {                                         // karmaşık bant geçiren FIR, merkez 1750 Hz
    this.taps = 2 * Math.round(this.fs * .002) + 1; const n = this.taps, c = (n - 1) / 2; let s = 0;
    const h = new Float64Array(n); this.hr = new Float64Array(n); this.hi = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const t = i - c, w = .54 + .46 * Math.cos(Math.PI * t / c), a = 2 * Math.PI * bw / this.fs;
      h[i] = (t ? Math.sin(a * t) / (Math.PI * t) : a / Math.PI) * w; s += h[i];
    }
    for (let i = 0; i < n; i++) { const p = 2 * Math.PI * 1750 / this.fs * (i - c); this.hr[i] = h[i] / s * Math.cos(p); this.hi[i] = -h[i] / s * Math.sin(p); }
    // Süzülmüş beyaz gürültünün bir örneklik özilintisi: frekansı 1750 Hz'e çeken yanlılık bununla çıkarılır
    let r0 = 0, r1 = 0; for (let i = 0; i < n; i++) { r0 += h[i] * h[i]; if (i + this.dec < n) r1 += h[i] * h[i + this.dec]; }
    const ph = 2 * Math.PI * 1750 / this.fd; this.nx = r1 / r0 * Math.cos(ph); this.ny = r1 / r0 * Math.sin(ph);
  }
  meter(x) { for (let i = 0; i < x.length; i++) if (this.spec.push(x[i])) this.on('meter', this.spec.run()); }

  process(x) {
    const T = this.taps, H = this.hist, hr = this.hr, hi = this.hi;
    for (let i = 0; i < x.length; i++) {
      const v = x[i]; if (this.spec.push(v)) { const r = this.spec.run(); r.freq = this.n > 400 ? this.f(this.n - 2 - 25 * this.ms, this.n - 2) : 0; this.on('meter', r); }
      H[this.hp] = H[this.hp + T] = v; if (++this.hp === T) this.hp = 0;
      if (++this.dc < this.dec) continue; this.dc = 0;
      let a = 0, b = 0;
      for (let k = 0, j = this.hp; k < T; k++, j++) { const u = H[j]; a += u * hr[k]; b += u * hi[k]; }
      // FM zarfı sabittir; 2. ve 4. momentten gürültü gücü: S = sqrt(2*M2^2 - M4), N = M2 - S
      const pw = a * a + b * b, al = 6.7 / this.fd; this.m2 += (pw - this.m2) * al; this.m4 += (pw * pw - this.m4) * al;
      const nz = this.m2 - Math.sqrt(Math.max(0, 2 * this.m2 * this.m2 - this.m4));
      this.sx += a * this.pr + b * this.pi - nz * this.nx; this.sy += b * this.pr - a * this.pi - nz * this.ny; this.pr = a; this.pi = b;
      const q = this.n % this.N; this.X[q] = this.sx; this.Y[q] = this.sy; this.n++;
      if (++this.sc >= this.stepN) { this.sc = 0; this.tick(); }
    }
  }
  /* [a,b) örnek aralığındaki genlik ağırlıklı ortalama frekans; uçlar kesirli olabilir */
  f(a, b) {
    const N = this.N, X = this.X, Y = this.Y; if (a < 0) a = 0;
    let i = Math.floor(a), u = a - i, p = i % N, q = (i + 1) % N; const ax = X[p] + (X[q] - X[p]) * u, ay = Y[p] + (Y[q] - Y[p]) * u;
    i = Math.floor(b); u = b - i; p = i % N; q = (i + 1) % N; const bx = X[p] + (X[q] - X[p]) * u, by = Y[p] + (Y[q] - Y[p]) * u;
    return Math.atan2(by - ay, bx - ax) * this.fd / 6.283185307179586;
  }

  tick() {
    const n = this.n - 2; if (n < 1500 * this.ms) return;
    if (this.auto && !(n < this.hold)) { this.checkVis(n); this.checkAvt(n); this.checkNarrow(n); if (!this.rx) this.checkSync(n); }
    if (this.pend && n >= this.pend.until) { const p = this.pend; this.pend = null; this.hold = n + 60 * this.ms; this.start(p.m, p.t0, { off: p.off, how: 'VIS' }); }
    if (!this.rx || this.rx.k > this.rx.m.L * .97) this.checkId(n);
    if (this.rx) this.advance(n);
  }
  offer(m, t0, off, score, wait) {
    if (!this.pend || score < this.pend.score) this.pend = { m, t0, off, score, until: this.pend ? Math.max(this.pend.until, t0 > this.n ? t0 : 0) : this.n + wait * this.ms };
  }
  checkVis(E) {
    const ms = this.ms, b = 30 * ms, g = 5 * ms, stop = this.f(E - b + g, E - g);
    if (stop < 1040 || stop > 1360) return;
    for (const nb of [8, 16]) {
      const s = E - (nb + 2) * b, st = this.f(s + g, s + b - g); if (Math.abs(st - stop) > 70) continue;
      const l1 = this.f(s - 270 * ms, s - 145 * ms), l2 = this.f(s - 140 * ms, s - 15 * ms);
      if (Math.abs(l1 - l2) > 40) continue;
      const off = (l1 + l2) / 2 - 1900; if (Math.abs(off) > 160 || Math.abs(st - off - 1200) > 60 || Math.abs(stop - off - 1200) > 60) continue;
      let code = 0, err = Math.abs(st - off - 1200) + Math.abs(stop - off - 1200), ok = true;
      for (let i = 0; i < nb && ok; i++) {
        const v = this.f(s + (i + 1) * b + g, s + (i + 2) * b - g) - off - 1200, d = Math.abs(Math.abs(v) - 100);
        if (d > 85) ok = false; err += d; if (v < 0) code |= 1 << i;
      }
      const m = ok && BYRAW[code]; if (!m || (nb === 16) !== (code > 255)) continue;
      // Bit sınırlarının tam yeri: kenarlara yakın dar pencerelerle hizalama cezası
      const e1 = this.f(s - 9 * ms, s - 1 * ms) - off - 1900, e2 = this.f(s + 1 * ms, s + 9 * ms) - off - 1200;
      err += (Math.abs(e1) + Math.abs(e2)) / 4;
      this.on('vis', m);
      if (m.id === 'AVT') this.offer(m, E + (32 * AVT_FRAME + .305) * ms, off, 1e4 - E / 1e6, 32 * AVT_FRAME - 5);
      else this.offer(m, E + (m.pre || 0) * ms, off, err, 26);
    }
  }
  checkAvt(E) {
    const b = AVT_BIT * this.ms, g = b * .2, s = E - 17 * b, v = this.f(s + g, s + b - g); if (Math.abs(v - 1900) > 110) return;
    let w = 0, e = Math.abs(v - 1900), mean = v - 1900;
    for (let i = 1; i <= 16; i++) { const q = this.f(s + i * b + g, s + (i + 1) * b - g) - 1900, d = Math.abs(Math.abs(q) - 300); if (d > 150) return; e += d; mean += q - Math.sign(q) * 300; w = w << 1 | (q > 0 ? 1 : 0); }
    const h = w >> 8, l = w & 255; if (h + l !== 255 || h < 0x40 || h > 0x5f) return;
    const left = (h - 0x40) * AVT_FRAME + .305, m = BYID.AVT;
    if (!this.pend) this.on('vis', m);
    this.offer(m, E + left * this.ms, mean / 17, e, Math.max(5, left - 3));
  }
  checkNarrow(E) {
    const b = 22 * this.ms, g = b * .2, s = E - 25 * b, v = this.f(s + g, s + b - g); if (Math.abs(v - 1900) > 70) return;
    const pre = this.f(s - 85 * this.ms, s - 8 * this.ms); if (Math.abs(pre - 2100) > 70) return;
    const c = []; let e = 0, mean = 0;
    for (let k = 0; k < 4; k++) { let x = 0; for (let i = 0; i < 6; i++) { const q = this.f(s + (1 + k * 6 + i) * b + g, s + (2 + k * 6 + i) * b - g) - 2000; e += Math.abs(Math.abs(q) - 100); mean += q - Math.sign(q) * 100; if (q < 0) x |= 1 << i; } c.push(x); if (k === 0 && x !== 0x2d || k === 1 && x !== 0x15) return; }
    if ((c[2] ^ 0x15) !== c[3] || !BYN[c[2]]) return;
    this.on('vis', BYN[c[2]]); this.offer(BYN[c[2]], E, mean / 24, e, 26);
  }
  /* VIS kaçırıldıysa: senkron darbelerinin aralığından modu bul */
  checkSync(n) {
    const ms = this.ms, v = this.f(n - 3.5 * ms, n);
    if (v > 1120 && v < 1290) { this.run++; return; }
    const r = this.run; this.run = 0; if (r < 1 || r > 24) return;
    const c = n - ms * (1 + 3.5 / 2 + (r - 1) / 2), ev = this.ev; ev.push(c); if (ev.length > 80) ev.shift();
    if (this.pend || ev.length < 6) return;
    let best = null;
    for (const m of MODES) {
      if (m.narrow || m.syncAt < 0) continue; const T = m.T * ms; let hit = 0, err = 0, first = c;
      for (let j = 1; j <= 6; j++) for (let i = ev.length - 2; i >= 0; i--) { const d = Math.abs(ev[i] - c + j * T); if (d < 1.6 * ms) { hit++; err += d / j; first = ev[i]; break; } }
      if (hit < 5) continue;
      let inside = 0; for (const e of ev) if (e > c - 6.1 * T) inside++;
      if (inside > hit + 2) continue;
      if (Math.abs(r - (m.syncD - 2)) > 5) err += 2 * ms;
      if (!best || err < best.err - .05 * ms) best = { m, err, first };
    }
    if (best) this.start(best.m, best.first - (best.m.syncAt + best.m.syncD / 2) * ms, { off: 0, how: 'senkron' });
  }
  force(m) {
    this.pend = null; if (this.rx) this.finish('kesildi');
    if (m.syncAt < 0) this.start(m, this.n, { off: 0, how: 'elle' });
    else this.rx = { m, seek: this.n, k: 0 }, this.on('seek', m);
  }

  start(m, t0, o) {
    if (this.rx && !this.rx.seek) this.finish('kesildi');
    this.ev = []; this.fsk = null; this.uE = 0; this.uD = 0;
    const P = {}; for (const i of m.line(0)) if (i[0] === 'C') P[i[2]] = new Float32Array(m.w * m.L);
    this.rx = { m, t0, off: o.off || 0, how: o.how, e: this.lastE, k: 0, P, vote: 0, swap: false, jumps: [], miss: 0, bad: 0,
      img: new Uint8ClampedArray(m.w * m.outH * 4), date: new Date() };
    for (let i = 3; i < this.rx.img.length; i += 4) this.rx.img[i] = 255;
    this.design(this.bw); this.on('start', this.rx);
  }
  advance(n) {
    const r = this.rx, m = r.m, ms = this.ms;
    if (r.seek) {
      const T = m.T * ms; if (n < r.seek + 6.3 * T) return;
      let best = 1e9, bd = 0; const W = m.syncD * ms, sc = (m.lo - m.sf) * .9;
      for (let d = 0; d < T; d += .5 * ms) { let c = 0; for (let k = 0; k < 6; k++) c += Math.min(1, Math.abs(this.f(r.seek + d + k * T, r.seek + d + k * T + W) - m.sf) / sc); if (c < best) { best = c; bd = d; } }
      const t = r.seek + bd - m.syncAt * ms; this.rx = null; this.start(m, t, { off: 0, how: 'elle' }); return;
    }
    while (this.rx === r && r.k < m.L && n >= this.lineT(r, r.k + 1) + 3 * ms) {
      this.decodeLine(r, r.k); this.compose(r, r.k);
      if (m.syncAt >= 0) {
        const a = this.lineT(r, r.k) + m.syncAt * ms, W = m.syncD * ms, c = Math.min(1, Math.abs(this.f(a + W * .2, a + W * .8) - m.sf - r.off) / ((m.lo - m.sf) * .9));
        r.sync = r.sync === undefined ? 1 - c : r.sync * .85 + (1 - c) * .15;
        r.miss = c > .6 ? r.miss + 1 : 0;
        r.bad = r.sync < .25 ? r.bad + m.T : 0;
      }
      r.k++;
      if (r.miss >= 6 && r.miss % 3 === 0 && r.k > 8) this.relock(r);
      if (r.k >= 6 && (r.k % 8 === 0 || r.k === 6)) this.fit(r);
      this.on('line', r);
      if (r.bad > (r.how === 'VIS' ? 12000 : 5000)) { this.finish('sinyal kayboldu'); return; }
    }
    if (this.rx === r && r.k >= m.L) this.finish('tamam');
  }
  stop() { this.pend = null; if (this.rx) { if (this.rx.seek) { this.rx = null; this.on('idle'); } else this.finish('durduruldu'); } }
  finish(why) {
    const r = this.rx; this.rx = null; this.design(Math.max(this.bw, 1000)); r.why = why; r.end = this.n;
    if (r.k >= 6) { this.fit(r); this.render(r); if (r.fitted && r.k * r.m.T > 30000) this.lastE = r.e; }
    this.last = r; this.on('done', r);
  }
  jump(r, k) { let d = 0; for (const j of r.jumps) if (k >= j.k) d += j.d; return d; }
  /* Ses akışı takılıp örnek kaybolduysa satır fazı sıçrar: yeni fazı bul, sıçramayı kayda geçir */
  relock(r) {
    const m = r.m, ms = this.ms, T = m.T * ms * (1 + r.e), W = m.syncD * ms, sc = (m.lo - m.sf) * .9;
    const at = (k, d) => { const a = this.lineT(r, k) + m.syncAt * ms + d; return Math.min(1, Math.abs(this.f(a, a + W) - m.sf - r.off) / sc); };
    let best = 9, bd = 0; const lim = this.n - 4 * ms - W;
    for (let d = -T / 2; d < T / 2; d += .5 * ms) { let c = 0; for (let k = r.k - 5; k < r.k; k++) c += this.lineT(r, k) + m.syncAt * ms + d < lim ? at(k, d) / 5 : .2; if (c < best) { best = c; bd = d; } }
    if (best > .35) return;
    for (let z = bd - ms, e = bd + ms, b = 9; z <= e; z += .1 * ms) { let c = 0; for (let k = r.k - 5; k < r.k; k++) c += at(k, z); if (c < b) { b = c; bd = z; } }
    let k0 = r.k - 5; while (k0 > 1 && at(k0 - 1, bd) + .15 < at(k0 - 1, 0)) k0--;
    r.jumps.push({ k: k0, d: bd }); r.miss = 0; r.bad = 0; r.sync = 1 - best; this.render(r);
  }
  lineT(r, k) { return r.t0 + this.jump(r, k) + this.uD * this.ms + k * r.m.T * this.ms * (1 + r.e + this.uE); }

  /* Eğiklik ve faz: tüm satırların senkron darbelerine en iyi oturan doğru */
  fit(r) {
    const m = r.m, ms = this.ms, K = r.k; if (m.syncAt < 0) return;
    const W = m.syncD * ms, R = Math.round(6 * ms), D = 4 * R + 1, sc = (m.lo - m.sf) * .9, T = m.T * ms * (1 + r.e), prof = new Float32Array(K * D);
    for (let k = 0; k < K; k++) { const b = r.t0 + this.jump(r, k) + k * T + m.syncAt * ms - 2 * R; for (let j = 0; j < D; j++) prof[k * D + j] = Math.min(1, Math.abs(this.f(b + j, b + j + W) - m.sf - r.off) / sc); }
    const cost = (d, s) => { let c = 0; for (let k = 0; k < K; k++) { const x = 2 * R + d + s * k; if (x < 0 || x >= D - 1) { c++; continue; } const i = Math.floor(x), u = x - i, o = k * D + i; c += prof[o] * (1 - u) + prof[o + 1] * u; } return c; };
    const free = K * m.T > 4000, maxS = free ? Math.min(R / K, 8e-4 * T) : 0; let best = 1e9, bd = 0, bs = 0;
    const scan = (d0, dr, dn, s0, sr, sn) => { for (let a = -sn; a <= sn; a++) { const s = s0 + (sn ? sr * a / sn : 0); for (let b = -dn; b <= dn; b++) { const d = d0 + dr * b / dn, c = cost(d, s); if (c < best - 1e-9) { best = c; bd = d; bs = s; } } } };
    scan(0, R, Math.round(R / 2), 0, maxS, free ? 24 : 0);
    for (const z of [3, 1, .35]) scan(bd, z, 6, bs, free ? Math.min(maxS, z * 2 / K) : 0, free ? 6 : 0);
    r.quality = 1 - best / K; if (r.quality < .3) return;
    const e = r.e + bs / (m.T * ms); if (Math.abs(e) > 3e-3) return;
    const moved = Math.max(Math.abs(bd), Math.abs(bd + bs * K)) / ms;
    r.t0 += bd; r.e = e; r.fitted = free;
    if (r.how !== 'VIS') {
      const v = []; for (let k = 0; k < K; k++) { const a = this.lineT(r, k) + m.syncAt * ms; v.push(this.f(a + W * .25, a + W * .75) - m.sf); }
      v.sort((a, b) => a - b); const o = v[K >> 1]; if (Math.abs(o) < 200) r.off = o;
    }
    if (moved > .06 || r.how !== 'VIS') this.render(r);
  }
  decodeLine(r, k) {
    const m = r.m, ms = this.ms * (1 + r.e + this.uE), T0 = this.lineT(r, k), sc = 255 / (m.hi - m.lo); let t = 0;
    for (const it of m.line(k)) {
      const a = T0 + t * ms; t += it[1];
      if (it[3] === 'P') { const v = this.f(a + .8 * ms, a + 3.8 * ms) - r.off; r.vote += (v > 1900) === !!(k & 1) ? 1 : -1; }
      if (it[0] !== 'C') continue;
      const p = r.P[it[2]], px = it[1] * ms / m.w, h = Math.max(px, ('UVC'.includes(it[2]) ? .6 : .3) * this.ms) * this.smooth / 2, end = a + it[1] * ms, gd = .5 * this.ms;   // gd: süzgeç geçişinin kenar piksellerini boyamasını önler
      for (let x = 0, o = k * m.w; x < m.w; x++) {
        const c = a + (x + .5) * px; let u = c - h, v = c + h;
        if (u < a + gd) { u = a + gd; v = Math.max(v, u + 2 * h); } if (v > end - gd) { v = end - gd; u = Math.min(u, v - 2 * h); }            // komşu ayırıcı tonlar resme sızmasın
        p[o + x] = (this.f(u, v) - r.off - m.lo) * sc;
      }
    }
  }
  compose(r, k) {
    const m = r.m, w = m.w, P = r.P, I = r.img;
    const put = (y, x, R, G, B) => { for (let j = 0; j < m.lh; j++) { const i = ((y * m.lh + j) * w + x) * 4; I[i] = R; I[i + 1] = G; I[i + 2] = B; } };
    const yuv = (y, x, Y, U, V) => { Y = 1.164457 * (Y - 16); U -= 128; V -= 128; put(y, x, Y + 1.596128 * U, Y - .813022 * U - .391786 * V, Y + 2.017364 * V); };
    const o = k * w;
    if (m.type === 'rgb') for (let x = 0; x < w; x++) put(k, x, P.R[o + x], P.G[o + x], P.B[o + x]);
    else if (m.type === 'yuv') for (let x = 0; x < w; x++) yuv(k, x, P.Y[o + x], P.U[o + x], P.V[o + x]);
    else if (m.type === 'bw') for (let x = 0; x < w; x++) yuv(k, x, P.Y[o + x], 128, 128);
    else if (m.type === 'pd') for (let x = 0; x < w; x++) { yuv(2 * k, x, P.Y[o + x], P.U[o + x], P.V[o + x]); yuv(2 * k + 1, x, P.Z[o + x], P.U[o + x], P.V[o + x]); }
    else {
      const sw = r.how !== 'VIS' && r.vote < 0; if (sw !== r.swap) { r.swap = sw; for (let i = 0; i < k; i++) this.compose(r, i); }
      const a = sw ? (k & 1 ? k : k - 1) : k & ~1, b = a + 1;   // a: R-Y satırı, b: B-Y satırı
      for (let y = Math.max(0, a); y <= k; y++) for (let x = 0; x < w; x++)
        yuv(y, x, P.Y[y * w + x], a >= 0 ? P.C[a * w + x] : 128, b <= k ? P.C[b * w + x] : a > 1 ? P.C[(a - 1) * w + x] : 128);
    }
  }
  render(r) { r.vote = 0; for (let k = 0; k < r.k; k++) this.decodeLine(r, k); for (let k = 0; k < r.k; k++) this.compose(r, k); }
  /* Elle eğiklik/faz/yumuşatma sonrası, ses hâlâ bellekteyse yeniden çiz */
  redraw() { const r = this.rx && !this.rx.seek ? this.rx : this.last; if (!r || this.n - r.t0 > this.N - 100) return null; this.render(r); return r; }

  checkId(E) {
    const ms = this.ms, b = 22 * ms, g = b * .2;
    if (this.fsk) {
      const s = this.fsk;
      while (this.fsk && E >= s.t + 6 * b) {
        let c = 0; for (let i = 0; i < 6; i++) if (this.f(s.t + i * b + g, s.t + (i + 1) * b - g) < 2000) c |= 1 << i;
        s.t += 6 * b;
        if (s.end) { if (c === (s.x & 63) && s.txt.trim()) this.on('id', s.txt.trim()); this.fsk = null; }
        else if (c === 1 && s.txt) s.end = true;
        else { s.txt += String.fromCharCode(c + 32); s.x ^= c; if (s.txt.length > 17) this.fsk = null; }
      }
      return;
    }
    const s = E - 7 * b; let e = 0;
    const seq = [1, 0, 1, 0, 1, 0, 1]; // başlangıç biti + 0x2A (LSB önce)
    for (let i = 0; i < 7; i++) { const v = this.f(s + i * b + g, s + (i + 1) * b - g) - (seq[i] ? 1900 : 2100); if (Math.abs(v) > 75) { if (this.idBest) break; return; } e += Math.abs(v); }
    if (Math.abs(this.f(s - 80 * ms, s - 10 * ms) - 2100) > 70 && !this.idBest) return;
    // İlk uyan andan sonra birkaç ms bekleyip pencerenin ortasını al
    if (!this.idBest) this.idBest = { a: E };
    let inside = true; for (let i = 0; i < 7; i++) if (Math.abs(this.f(s + i * b + g, s + (i + 1) * b - g) - (seq[i] ? 1900 : 2100)) > 75) inside = false;
    if (inside && E - this.idBest.a < 14 * ms) return;
    this.fsk = { t: (this.idBest.a + E) / 2, txt: '', x: 0 }; this.idBest = null;
  }
}

function wav(x, fs) {
  const b = new ArrayBuffer(44 + x.length * 2), v = new DataView(b), s = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  s(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, fs, true); v.setUint32(28, fs * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, x.length * 2, true);
  new Int16Array(b, 44).set(Int16Array.from(x, a => Math.max(-1, Math.min(1, a)) * 32767));
  return new Blob([b], { type: 'audio/wav' });
}
root.SSTV = { MODES, BYID, encode, Decoder, Spectrum, wav };
})(typeof self !== 'undefined' ? self : globalThis);
