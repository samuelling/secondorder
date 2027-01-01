// THE KIT. Everything a composer needs, shared from 40K up: chords and voice leading, themes grown from the gene's motif,
// basslines, comping, arpeggios, solos, countermelody, drum patterns with fills and chopped breaks, builds.
// Each size brings its own idioms (idioms-*.js) and its own instruments. Events are [row, instrument, midi note, rows, velocity, extras].
const mb32 = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sub = (seed, k) => mb32(Math.imul(seed ^ Math.imul(k, 0x9E3779B1), 0x85EBCA6B) ^ seed >>> 13);
const m7 = d => (d % 7 + 7) % 7, floor_ = Math.floor;
function kit(seed, spec, over = {}) {
  const g = gene(seed), R = sub(seed, spec.salt), P = a => a[R() * a.length | 0], hit = p => R() < p, ri = (a, b) => a + (R() * (b - a + 1) | 0);
  const S = { seed: seed >>> 0, title: g.title, crew: g.crew, g, idiom: spec.id, label: spec.label, key: over.key ?? g.key, bpm: over.bpm || Math.round(spec.bpm[0] + (spec.bpm[1] - spec.bpm[0]) * g.tempo), sw: over.sw ?? spec.sw ?? 0, swb: spec.swb || 1, ev: [], secs: [], amp: spec.amp || 1, bl: 16, alt: spec.alt || [0, 0, 0, 0, 0, 0, 0], rows: 0 };
  const T0 = 33 + S.key; let row = 0, up = 0;
  const se = d => semi(d) + S.alt[m7(d)];
  // a chord on a scale degree: root and stacked thirds in semitones; dom makes it a major-third dominant
  const chord = (d, dom) => { const r = se(d), t = [0, 2, 4, 6, 8, 10].map(k => se(d + k) - r); if (t[4] == 13) t[4] = 12; if (dom) { t[1] = 4; t[2] = 7; t[3] = 10; t[4] = 13; } return { d, r, t, dom }; };
  const pt = (deg, c, u = 0) => T0 + u + se(deg) + (c && c.dom && m7(deg - c.d) == 2 ? 4 - (se(c.d + 2) - se(c.d)) : 0);
  const ev = (t, i, n, d, v, x) => { S.ev.push([t, i, n, d, v, x]); };
  // sections. pr: loop of degrees, hr: bars per chord, dom: turn the last V of each pass into a dominant
  const sec = (name, bars, e, o = {}) => {
    const s = { name, r0: row, bars, e, up, bl: S.bl, th: '', ...o }, pr = o.pr || g.A, hr = o.hr || 1; s.C = [];
    for (let b = 0; b < bars; b++) { const d = pr[(b / hr | 0) % pr.length]; s.C.push(chord(d, spec.dom && d == 4)); }
    s.end = row + bars * S.bl; S.secs.push(s); row = s.end; return s;
  };
  const each = (s, f) => { for (let b = 0; b < s.bars; b++) f(b, s.r0 + b * s.bl, s.C[b], s.C[b + 1] || s.C[0]); };
  // place chord tones in the octave around a centre: common tones stay, the rest move by step
  const voice = (c, k, ctr, u = 0) => {
    let V = c.t.slice(0, k).map(t => { let n = T0 + u + c.r + t; while (n > ctr + 6) n -= 12; while (n < ctr - 5) n += 12; return n; }); const so = () => V = V.sort((a, b) => a - b).filter((n, i, a) => n != a[i - 1]); so();
    for (let z = 0; z < 4; z++) for (let i = 1; i < V.length; i++) if (V[i] - V[i - 1] == 1) { if (V[i - 1] + 12 < ctr + 15) V[i - 1] += 12; else V[i] -= 12; so(); } // open up semitone rubs
    return V; };
  const low = (c, u = 0, top = 40) => { let n = T0 + u + c.r; while (n > top) n -= 12; while (n < top - 12) n += 12; return n; };

  // ---- themes: lists of [row, length, degree] over some bars of 16 ----
  const close = (n, len) => n.map((x, i) => [x[0], Math.min((n[i + 1] ? n[i + 1][0] : len) - x[0], 7), x[1]]);
  const TH = {};
  { // A: the gene's motif as every size plays it, said twice, the second time landing at home
    const n = []; for (let b = 0; b < 8; b++) for (const [i, d] of motif(g, b, g.A[b & 3])) if (b < 7 || i < 6) n.push([b * 16 + i, d]);
    const h = g.A[0]; n.push([118, h + g.st > 3 + h ? h + 7 : h]); TH.A = { n: close(n, 128), bars: 8, pr: g.A };
    const l = TH.A.n; l[l.length - 1][1] = 8;
  }
  // write a new theme by drafting many and keeping the one that sings best
  const draft = (pr, masks, o = {}) => {
    let best, bs = -1e9; const bars = o.bars || 8, base = o.base ?? 7;
    for (let tr = 0; tr < 40; tr++) {
      const ra = P(masks), rb = P(masks), rc = P(masks), form = P(['abac', 'aabc', 'abab', 'aaab']), n = [], cache = {}; let d = pr[0] + P([0, 2, 4]) + (base - 7);
      for (let b = 0; b < bars; b++) {
        const ch = pr[b % pr.length], f = form[b & 3], m = f == 'a' ? ra : f == 'b' ? rb : rc, last = b == bars - 1, old = cache[f];
        if (old && !last) { for (const [i, q] of old) { let z = ch + q; if (!(i & 3) && m7(z - ch) & 1) z--; n.push([b * 16 + i, z]); d = z; } continue; }
        const loc = [];
        for (let i = 0; i < (last ? 9 : 16); i++) if (m >> i & 1 || last && !i) {
          d += P([-2, -1, -1, 1, 1, 2, b < bars / 2 ? 2 : -2, 0]); if (d > base + 6) d -= 2; if (d < base - 5) d += 2;
          if (!(i & 3)) { const z = m7(d - ch); if (z & 1) d += z == 5 || z == 1 ? -1 : 1; }
          if (last && i > 3) { d = ch + 7 * Math.round((d - ch) / 7); n.push([b * 16 + i, d]); break; }
          loc.push([i, d - ch]); n.push([b * 16 + i, d]);
        }
        cache[f] = loc;
      }
      let sc = 0, hi = -99, hc = 0; for (let i = 0; i < n.length; i++) {
        const a = i ? Math.abs(n[i][1] - n[i - 1][1]) : 1; sc += a == 1 ? 2 : a == 2 ? 1 : a == 0 ? -.5 : a < 5 ? 0 : -3; if (n[i][1] > hi) { hi = n[i][1]; hc = 0; } if (n[i][1] == hi) hc++;
        if (i > 1 && n[i][1] == n[i - 1][1] && n[i - 1][1] == n[i - 2][1]) sc -= 3;
      }
      sc = sc / n.length * 6 - Math.abs(hc - 2) * .8 + new Set(n.map(x => x[1])).size * .35 - Math.abs(n.length / bars - (o.dens || 4.5)) * 1.2;
      if (sc > bs) { bs = sc; best = n; }
    }
    return { n: close(best, bars * 16), bars, pr };
  };
  const SLOW = [257, 4353, 4161, 1089, 20737, 16449, 4113, 1041], MID = [4433, 5201, 17489, 4681, 21777, 18577, 5137, 17681], QUICK = [21845, 30037, 23893, 22357, 27989, 21981];
  TH.B = draft(g.B, SLOW.concat(MID), { base: 8, dens: 3.6 }); TH.C = draft(g.A, MID, { base: 6, dens: 5 }); TH.D = draft(g.B, SLOW, { base: 5, dens: 2.6 });
  // transformations that keep a theme recognisable (interval content survives) while changing its face
  const inv = th => { const p = th.n[0][2]; return { ...th, n: th.n.map(([t, d, x]) => [t, d, 2 * p - x]) }; };
  const retro = th => { const L = th.bars * 16; return { ...th, n: th.n.map(([t, d, x]) => [L - t - d, d, x]).sort((a, b) => a[0] - b[0]) }; };
  const stretch = (th, k) => ({ ...th, bars: th.bars * k, n: th.n.map(([t, d, x]) => [t * k, d * k, x]) });
  const in3 = th => ({ ...th, n: th.n.filter(([t]) => t % 16 < 15).map(([t, d, x]) => [floor_(t / 16) * 12 + Math.round((t % 16) * .75), Math.max(1, d * .75), x]).filter((a, i, l) => !i || a[0] != l[i - 1][0]) }); // the same tune in three
  const seq = (th, k) => ({ ...th, n: th.n.map(([t, d, x]) => [t, d, x + k]) });
  // decorate: passing tones between thirds, turns on long notes
  const orn = (th, p = .5) => { const n = []; th.n.forEach(([t, d, x], i) => { const nx = th.n[i + 1]; if (nx && d >= 2 && Math.abs(nx[2] - x) == 2 && hit(p)) n.push([t, d / 2, x], [t + d / 2, d / 2, (x + nx[2]) / 2]); else if (d >= 4 && hit(p * .6)) n.push([t, 1, x], [t + 1, 1, x + 1], [t + 2, d - 2, x]); else n.push([t, d, x]); }); return { ...th, n }; };

  // play a theme across a section, re-harmonised to the chords underneath. harm: extra voices in scale steps; echo: [rows, level] taps
  const mel = (s, inst, th, o = {}) => {
    const Bl = s.bl, L = th.bars * Bl, os = o.oct != null ? o.oct * 12 : 12 * Math.round(((o.reg || 73) - T0 - s.up - th.n.reduce((a, x) => a + se(x[2]), 0) / th.n.length) / 12); let prev = null;
    for (let off = o.from || 0; off < s.bars * Bl; off += L) for (const [t, d, x] of th.n) {
      const T = off + t, bn = floor_(T / Bl); if (T >= s.bars * Bl || o.mask && !o.mask(bn)) continue;
      const c = s.C[bn], shift = o.fit === 0 ? 0 : fit(x, th.pr[floor_(t / Bl) % th.pr.length], c.d), v = (o.v || .8) * (t % Bl == 0 ? 1.1 : t % 4 ? .9 : 1), du = d * (o.gate || .92);
      let deg = x + shift; if (d >= 3 && c.t.slice(0, 3).some(q => ((pt(deg, c) - T0 - c.r - q) % 12 + 12) % 12 == 1)) deg--; // no long notes a semitone above a chord tone
      const n = pt(deg, c, s.up) + os; ev(s.r0 + T, inst, n, du, v, { ...o.x, ...(o.leg && prev && Math.abs(prev - n) < 8 ? { sl: prev } : 0) }); prev = n;
      for (const h of o.harm || []) ev(s.r0 + T, o.hinst || inst, pt(deg + h, c, s.up) + os, du, v * (o.hv || .55), o.x);
      for (const [r, a, pan] of o.echo || []) ev(s.r0 + T + r, inst, n, Math.min(du, 3), v * a, { ...o.x, pan });
    }
  };
  const fit = (x, from, to) => { let k = m7(to - from); if (k > 3) k -= 7; return k; };

  // ---- bass ----
  const RIF = Array.from({ length: 16 }, (_, i) => [P([0, 0, 0, 12, 7, 10, 3, 0, -2, 12]), hit(.3), hit(.22)]);
  const FM = [P([18761, 5257, 20745, 9289]), P([26761, 21065, 18569, 38473])];
  const bass = (s, inst, style, o = {}) => each(s, (b, r, c, nx) => {
    const n = low(c, s.up, o.top), nn = low(nx, s.up, o.top), v = o.v || .85, B = s.bl, a = (i, k, d, q = 1, x) => i < B && ev(r + i, inst, n + k, d, v * q, { ...o.x, ...x }), f = c.t[2], pr = (b + .5) / s.bars, cut = o.cut ? { c: o.cut[0] + (o.cut[1] - o.cut[0]) * pr } : 0;
    if (style == 'off') for (let i = 2; i < B; i += 4) a(i, i == 14 && b & 1 ? 12 : 0, 1.7, 1, cut);
    else if (style == 'roll') for (let i = 0; i < B; i++) { if (i & 3) a(i, b & 1 && i > 12 ? f : 0, .8, i & 1 ? .85 : 1, cut); }
    else if (style == 'oct') for (let i = 0; i < B; i += 2) a(i, i & 2 ? 12 : 0, 1.6, i & 2 ? .85 : 1, cut);
    else if (style == 'eig') for (let i = 0; i < B; i += 2) a(i, i == 14 && nn != n ? (nn > n ? c.t[1] : -se(0) - (n - nn > 2 ? 2 : 1)) : 0, 1.5, i % 8 ? .85 : 1, cut);
    else if (style == 'six') for (let i = 0; i < B; i++) a(i, 0, .7, i & 3 ? .75 : 1, cut);
    else if (style == 'walk') { const up_ = nn > n ? 1 : -1; [[0, 0], [4, c.t[1]], [8, f], [12, nn - n + (hit(.5) ? up_ * -1 : up_ * -1 * (hit(.5) ? 2 : 1))]].forEach(([i, k]) => { a(i, k > 9 ? k - 12 : k, 3.4, i % 8 ? .9 : 1); if (hit(.18)) a(i + 2, k > 9 ? k - 12 : k, 1, .5); }); }
    else if (style == 'funk') { const m = FM[b & 1]; for (let i = 0; i < B; i++) if (m >> i & 1) a(i, i > 13 && nn != n ? nn - n + (nn > n ? -1 : 1) : i % 4 == 2 ? 12 : i % 8 == 3 ? 10 : 0, 1.3, i ? .85 : 1, i % 4 == 2 ? { pop: 1 } : 0); else if (hit(.12)) a(i, 0, .4, .35); }
    else if (style == 'sub') { a(0, 0, 9.5); a(10, b & 1 ? f - 12 : 0, 5.5, .9, b & 1 ? { sl: n } : 0); }
    else if (style == 'long') a(0, 0, B * .97, 1, cut);
    else if (style == 'riff') for (let i = 0; i < B; i++) { if (g.mb >> i & 1 || !i) a(i, i % 8 == 6 ? 12 : i > 11 && b & 1 ? 10 : 0, 1.6, i ? .9 : 1, cut); }
    else if (style == 'acid') for (let i = 0; i < B; i++) { const [k, ac, sl] = RIF[i]; if (i && !(i & 3) && k == -2) continue; const p = RIF[(i + 15) % 16]; a(i, k, sl ? 1.15 : .7, ac ? 1.15 : .8, { ...cut, acc: ac, ...(p[2] && i ? { sl: n + p[0] } : 0) }); }
    else if (style == 'pow') for (let i = 0; i < B; i++) { const on = g.mb >> i & 1 || !i; if (on || o.pm && !(i & 1)) a(i, on && b % 4 == 3 && i > 9 ? 1 : 0, on ? 1.8 : .8, on ? 1 : .6, { pm: !on }); }
  });

  // ---- harmony ----
  const CM = ['x..x....x..x....', '..x..x....x..x..', 'x.....x...x.....', '...x..x...x..x..', 'x..x..x.....x...', '....x..x....x.x.'].sort(() => R() - .5);
  const chords = (s, inst, style, o = {}) => { const k = o.k || 3, ctr = o.ctr || 60; each(s, (b, r, c, nx) => {
    const V = voice(c, k, ctr, s.up), v = (o.v || .6) / Math.sqrt(V.length / 3), B = s.bl, pr = (b + .5) / s.bars, cut = o.cut ? { c: o.cut[0] + (o.cut[1] - o.cut[0]) * pr } : 0, all = (i, d, q = 1, x) => V.forEach((n, j) => ev(r + i + (o.strum || 0) * j, inst, n, d, v * q, { pan: o.wide ? (j / (V.length - 1) - .5) * o.wide : 0, ...cut, ...o.x, ...x }));
    if (style == 'pad') { if (!b || s.C[b - 1].d != c.d || s.C[b - 1].dom != c.dom || o.re) { let L = 1; while (!o.re && b + L < s.bars && s.C[b + L].d == c.d && L < 4) L++; all(0, B * L * .99); } }
    else if (style == 'arp') { if (o.m) { for (let i = 0; i < B; i++) if (o.m[i % o.m.length] != '.') ev(r + i, inst, V[0], o.d || 2, v * 1.6, { ...cut, ...o.x, arp: V.map(n => n - V[0]) }); } else ev(r, inst, V[0], B * .97, v * 1.6, { ...o.x, arp: V.map(n => n - V[0]) }); }
    else { const m = style == 'comp' ? CM[(b * 5 + (b >> 2)) % 6] : style == 'pno' ? 'x..x..x..x..x.x.' : style == 'gate' ? 'x.xxx.xxx.xx.xx.' : style == 'off' ? '..x...x...x...x.' : style; for (let i = 0; i < B; i++) { const q = m[(b * B + i) % m.length]; if (q != '.') all(i, o.d || (q == 'X' ? 3 : 1.5), q == 'X' ? 1.2 : q == 'o' ? .6 : 1); } }
    if (o.dom2 && nx.d != c.d && hit(o.dom2)) { const q = { d: nx.d + 4, r: nx.r + 7, t: [0, 4, 7, 10, 14], dom: 1 }; voice(q, k, ctr, s.up).forEach(n => ev(r + B - 4, inst, n, 3, v, o.x)); }
  }); };
  const AR = { up: [0, 1, 2, 3], ud: [0, 1, 2, 3, 4, 3, 2, 1], oct: [0, 3, 1, 4, 2, 5], poly: [0, 2, 4], five: [0, 2, 1, 3, 4], alb: [0, 2, 1, 2], wide: [0, 2, 3, 5, 4, 3, 2, 1], skip: [0, 3, 2, 5, 1, 4, 3, 6] };
  const arp = (s, inst, pat, o = {}) => { const p = AR[pat] || pat, st = o.st || 1, k = o.k || 3; let j = 0; each(s, (b, r, c) => { const V = voice(c, k, o.ctr || 64, s.up), pr = (b + .5) / s.bars; for (let i = 0; i < s.bl; i += st) { const q = p[(o.poly ? j : (b * s.bl + i) / st) % p.length]; j++; if (o.m && o.m[(b * s.bl + i) % o.m.length] == '.') continue; ev(r + i, inst, V[q % V.length] + 12 * (q / V.length | 0), o.d || st * .9, (o.v || .5) * (i % 4 ? .85 : 1) * (o.sw_ ? .7 + .3 * Math.sin((b * s.bl + i) * .39) : 1), { ...o.x, pan: o.pp ? (i / st & 1 ? o.pp : -o.pp) : 0, ...(o.cut ? { c: o.cut[0] + (o.cut[1] - o.cut[0]) * pr } : 0) }); } }); };
  // slow inner line in half notes: chord tones, contrary to the lead, never doubling it
  const counter = (s, inst, o = {}) => { let p = (o.ctr || 60), prevLead = 0; each(s, (b, r, c) => { for (let i = 0; i < s.bl; i += 8) { const V = [...voice(c, 4, p, s.up), ...voice(c, 3, p + 7, s.up)], lead = S.ev.filter(e => e[1] == o.vs && e[0] >= r + i && e[0] < r + i + 4)[0], ln = lead ? lead[2] : 0, dir = ln && prevLead ? Math.sign(prevLead - ln) : 0; prevLead = ln || prevLead; const z = V.map(n => [Math.abs(n - p - dir * 2) + (ln && (n - ln) % 12 == 0 ? 6 : 0) + (n == p ? 2 : 0) + Math.abs(n - (o.ctr || 60)) * .3, n]).sort((a, b) => a[0] - b[0])[0][1]; ev(r + i, inst, z, 7.8, o.v || .45, o.x); p = z; } }); };
  // improvise: aim for a chord tone on every beat, fill with scale runs, quote the theme now and then, breathe every two bars
  const solo = (s, inst, o = {}) => { let d = 7, dir = 1; const os = (o.oct ?? 2) * 12 - (S.key > 6 ? 12 : 0), q = TH.A.n.filter(x => x[0] < 16); each(s, (b, r, c) => {
    if (o.mask && !o.mask(b)) return;
    if (b % 4 == 2 && hit(.6)) { const k = fit(0, g.A[0], c.d); q.forEach(([t, du, x]) => ev(r + t, inst, pt(x + k, c, s.up) + os, du * .9, .85, o.x)); d = q[q.length - 1][2] + k; return; }
    const dense = o.dense || P([.55, .8, .95]); let prev = 0;
    for (let i = 0; i < s.bl; i++) { if (b % 2 && i > 11 || i & 1 && !hit(dense) || i % 4 == 2 && !hit(.55 + dense * .45)) continue;
      if (!(i & 3)) { d += dir * P([1, 2, 2, 3]); if (d > 13) { dir = -1; d -= 3; } if (d < 3) { dir = 1; d += 3; } if (hit(.2)) dir = -dir; if (m7(d - c.d) & 1) d -= dir; } else d += hit(.82) ? dir : dir * 2;
      const n = pt(d, c, s.up) + os, dd = i & 1 ? .9 : hit(.3) ? 2.6 : 1.1; ev(r + i, inst, n, dd, .7 + (i & 3 ? 0 : .2) + R() * .1, { ...o.x, ...(prev && hit(.25) ? { sl: prev } : 0), vib: dd > 2 }); prev = n; }
  }); };

  // ---- drums: lanes of 16-step strings. X accent, x hit, o ghost, r two quick hits ----
  const VEL = { X: 1.1, x: .85, o: .38, r: .7 };
  const fill = (r, B, type, m) => { const f = B - 4, sn = m.s || 'snare', k = m.k || 'kick', tm = m.t || 'tom';
    if (type == 0) for (let i = 0; i < 4; i++) ev(r + f + i, sn, 0, 1, .5 + i * .17);
    else if (type == 1) [0, 0, 1, 2, 3, 4, 4, 5].forEach((q, i) => ev(r + B - 8 + i, tm, 12 - q * 3, 1, .7 + (i % 2 ? 0 : .2)));
    else if (type == 2) { [0, 3, 6].forEach(i => ev(r + B - 8 + i, sn, 0, 1, .9)); [2, 5].forEach(i => ev(r + B - 8 + i, k, 0, 1, .9)); }
    else if (type == 3) for (let i = 0; i < 8; i++) ev(r + f + i / 2, sn, 0, .5, .35 + i * .09);
    else [1, 2].forEach(i => ev(r + B - i * 2, sn, 0, 1, .8)); };
  const drums = (s, lanes, o = {}) => each(s, (b, r) => { const every = o.fill === 0 ? 0 : o.fill || 4, F = every && b % every == every - 1, big = F && (b == s.bars - 1 || !o.small), ft = big ? P([0, 1, 1, 2, 3, 4]) : 4, cut = F ? s.bl - (ft == 1 || ft == 2 ? 8 : 4) : 99;
    for (const [inst, pat, q = 1] of lanes) for (let i = 0; i < s.bl; i++) { const c = pat[(b * s.bl + i) % pat.length]; if (c == '.' || c == undefined || i >= cut && !/hat|kick|ride/.test(inst) || hit(o.drop || 0)) continue; const v = VEL[c] * q * (.94 + R() * .12); ev(r + i, inst, 0, 1, v); if (c == 'r') ev(r + i + .5, inst, 0, .5, v * .75); }
    if (F) fill(r, s.bl, ft, o.m || {}); });
  // chop a two-bar break into eighth-note slices and shuffle some of them, the way samplers did
  const chop = (s, lanes, o = {}) => each(s, (b, r) => { const w = o.wild ?? .3; for (let j = 0; j < 8; j++) { let src = (b & 1) * 8 + j, rep = 0; if (j && hit(w)) src = P([0, 2, 5, 8, 10, 12, 13]); if (j > 5 && b % 4 == 3 && hit(.6)) rep = P([1, 2, 3]);
    for (const [inst, pat, q = 1] of lanes) for (let i = 0; i < 2; i++) { const c = pat[(src * 2 + i) % pat.length]; if (c != '.') { const v = VEL[c] * q; if (rep && inst == 'snare') for (let z = 0; z < rep + 1; z++) ev(r + j * 2 + i + z * 2 / (rep + 1), inst, 0, .5, v * (.6 + z * .15)); else ev(r + j * 2 + i, inst, 0, 1, v); } } } });
  const crash = (s, v = .8, i = 'crash') => ev(s.r0, i, 0, 16, v);
  const roll = (s, inst, bars, o = {}) => { const r = s.end - bars * s.bl, N = bars * s.bl; for (let t = 0; t < N;) { const p = t / N, st = p < .5 ? 4 : p < .75 ? 2 : p < (o.fast ? .875 : 1) ? 1 : .5; if (o.gap && N - t <= o.gap) break; ev(r + t, inst, (o.rise || 0) * p, st, .3 + .6 * p, { ...o.x }); t += st; } };
  const rise = (s, bars, o = {}) => ev(s.end - bars * s.bl, o.i || 'riser', o.n || 0, bars * s.bl - (o.gap || 0), o.v || .6);
  const fin = (chordInst, bars = 2) => { // land on the home chord and let it ring
    const s = sec('end', bars, .3, { pr: [g.A[0]] }); crash(s); for (const [i, k, ctr] of chordInst) voice(s.C[0], k, ctr, s.up).forEach(n => ev(s.r0, i, n, bars * S.bl * .9, .6)); ev(s.r0, 'kick', 0, 1, 1); return s; };
  const mod = k => { up += k; };
  const done = () => { // swing, clean up, sort
    const e = S.ev.filter(x => x[4] > .02 && x[0] < row && x[0] >= 0); for (const x of e) { const f = Math.floor(x[0] / S.swb); if (f & 1) x[0] += S.sw * S.swb; } e.sort((a, b) => a[0] - b[0]); S.ev = e; S.rows = row; S.sec = 15 / S.bpm; S.TH = TH; return S; };
  return { g, S, R, P, hit, ri, T0, chord, pt, ev, sec, each, voice, low, TH, draft, SLOW, MID, QUICK, inv, retro, stretch, in3, seq, orn, mel, bass, chords, arp, counter, solo, drums, chop, fill, crash, roll, rise, fin, mod, done, se, over };
}
if (typeof module !== 'undefined') module.exports = { kit, sub, mb32, m7 };
