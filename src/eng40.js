// 1997 SOUND: a sample-based tracker mixer. Every sample is synthesised at load (no recordings), then played back the way a
// tracker does it: resampled, slid, arpeggiated, vibrato'd, filtered per channel, panned. No reverb: echoes are extra notes.
function bank40(SR = 44100) {
  const { sin, cos, exp, tanh, abs, random, PI, min, max, pow, floor } = Math, W = 2 * PI, B = {}, N = { q: 1 };
  let ns = 1; const nz = () => { ns = Math.imul(ns, 1664525) + 1013904223 | 0; return ns / 2147483648; };
  const blep = (p, d) => p < d ? (p /= d, p + p - p * p - 1) : p > 1 - d ? (p = (p - 1) / d, p * p + p + p + 1) : 0;
  const saw = (p, d) => (p -= floor(p), p * 2 - 1 - blep(p, d)), pul = (p, d, w) => saw(p, d) - saw(p + w, d), hz = m => 440 * 2 ** ((m - 69) / 12);
  const mk = (n, dur, root, fn, o = {}) => { const L = dur * SR | 0, d = new Float32Array(L), f = hz(root), dt = f / SR; ns = 77; for (let i = 0; i < L; i++) d[i] = fn(i / SR, i * dt, dt, i); return fin(n, d, root, o); };
  const fin = (n, d, root, o) => { // filter, drive, fade, loop, normalise
    let y = 0, z = 0; const L = d.length, q = o.q || 1, env = o.env || 0, dec = o.dec || 9;
    if (o.lp) for (let i = 0; i < L; i++) { const c = min(.9, 2 * sin(PI * min(.16, (o.lp + env * exp(-i / SR * dec)) / SR))); for (let k = 0; k < 2; k++) { z += c * (d[i] - y - q * z); y += c * z; } d[i] = o.bp ? z : y; }
    if (o.hp) { let l = 0; const c = 1 - exp(-W * o.hp / SR); for (let i = 0; i < L; i++) { l += c * (d[i] - l); d[i] -= l; } }
    if (o.dr) for (let i = 0; i < L; i++) d[i] = tanh(d[i] * o.dr);
    if (o.cab) { let a = 0, b = 0, c = 0; for (let i = 0; i < L; i++) { a += .42 * (d[i] - a); b += .42 * (a - b); c += .011 * (b - c); d[i] = b - c; } }
    let ls = 0, le = 0; if (o.loop) { const X = o.xf ?? .1 * SR | 0; le = L - 1; ls = o.loop[0] * SR | 0; if (o.per) { ls = L - 1 - round(o.per); } for (let i = 0; i < X && !o.per; i++) { const k = i / X; d[le - X + i] = d[le - X + i] * (1 - k) + d[ls - X + i] * k; } } else for (let i = 0, F = min(L, 400); i < F; i++) d[L - 1 - i] *= i / F;
    let pk = 1e-6; for (let i = 0; i < L; i++) pk = max(pk, abs(d[i])); for (let i = 0; i < L; i++) d[i] = Math.round(d[i] / pk * 32767) / 32768; // 16-bit samples
    return B[n] = { d, r: root, ls, le, a: o.a ?? .002, rel: o.rel ?? .03, g: o.g ?? .5, f: o.f };
  };
  const round = Math.round;
  const ks = (f, dur, br, damp, o = {}) => { // plucked string
    const L = dur * SR | 0, d = new Float32Array(L), P = SR / f - .5, n = P | 0, fr = P - n, b = new Float32Array(n + 2); ns = 5; let l = 0; for (let i = 0; i < n + 2; i++) { l += br * (nz() - l); b[i] = l; } if (o.pp) { const c = b.slice(), k = n * o.pp | 0; for (let i = 0; i < n + 2; i++) b[i] -= c[(i + k) % (n + 2)]; }
    let w = 0, y = 0; for (let i = 0; i < L; i++) { const r = (w + 1) % (n + 2), r2 = (w + 2) % (n + 2), x = b[r2] * (1 - fr) + b[r] * fr; y += (o.tone || .5) * (x - y); d[i] = x; b[w] = y * damp; w = r; } return d;
  };
  const met = (p, a = [2, 3, 4.16, 5.43, 6.79, 8.21]) => a.reduce((s, k) => s + (((p * k) % 1) < .5 ? 1 : -1), 0) / 6;
  const uni = (p, d, n, sp, seed = 0) => { let s = 0; for (let k = 0; k < n; k++) s += saw(p * (1 + sp * (k / (n - 1) - .5)) + k * .37 + seed, d); return s / n; };
  const form = (d, F) => { const o = new Float32Array(d.length); for (const [f, bw, g] of F) { const r = exp(-PI * bw / SR), a = 2 * r * cos(W * f / SR), b = -r * r; let y1 = 0, y2 = 0; const k = (1 - r) * g; for (let i = 0; i < d.length; i++) { const y = k * d[i] + a * y1 + b * y2; y2 = y1; y1 = y; o[i] += y; } } return o; };
  const buf = (dur, fn) => { const d = new Float32Array(dur * SR | 0); ns = 9; for (let i = 0; i < d.length; i++) d[i] = fn(i / SR, i); return d; };
  const G = { // recipes, run only when a song asks for them
    kick: _ => mk('kick', .32, 60, t => sin(W * (50 * t + 5.2 * (1 - exp(-t * 28)))) * exp(-t * 11) + nz() * exp(-t * 400) * .4, { dr: 1.7, g: .7 }),
    kick2: _ => mk('kick2', .7, 60, t => sin(W * (46 * t + 2.4 * (1 - exp(-t * 30)))) * exp(-t * 4.6) + nz() * exp(-t * 500) * .25, { dr: 1.3, g: .6 }),
    gab: _ => mk('gab', .3, 60, t => tanh(9 * sin(W * (50 * t + 7 * (1 - exp(-t * 24)))) * exp(-t * 5)) * min(1, (.3 - t) * 30), { lp: 5000, g: .62 }),
    snare: _ => mk('snare', .34, 60, t => (sin(W * (185 * t + 1.4 * (1 - exp(-t * 60)))) * .8 + sin(W * 331 * t) * .4) * exp(-t * 26) + nz() * (exp(-t * 17) * .9 + exp(-t * 90) * .5), { hp: 160, dr: 1.4, g: 1.0 }),
    snare2: _ => mk('snare2', .24, 60, t => sin(W * 238 * t) * exp(-t * 22) * .6 + sin(W * 476 * t) * exp(-t * 34) * .4 + nz() * exp(-t * 24) * .8, { hp: 200, g: .95 }),
    snare3: _ => { let h = 0; mk('snare3', .3, 60, (t, p, d, i) => (i % 3 || (h = nz()), (sin(W * 172 * t) * exp(-t * 20) + h * exp(-t * 15) * .8)), { lp: 5200, dr: 2.4, g: .95 }); },
    clap: _ => mk('clap', .3, 60, t => nz() * ((t < .036 ? exp(-(t % .012) * 260) : 0) + (t > .03 ? exp(-(t - .03) * 17) * .8 : 0)), { lp: 1500, q: .45, bp: 1, hp: 500, g: 1.3 }),
    hat: _ => mk('hat', .07, 60, t => (met(t * 205) * .6 + nz() * .6) * exp(-t * 75), { hp: 7000, g: .95 }),
    ohat: _ => mk('ohat', .34, 60, t => (met(t * 205) * .6 + nz() * .6) * exp(-t * 11), { hp: 6500, g: .6 }),
    ride: _ => mk('ride', 1.1, 60, t => met(t * 247, [2, 2.9, 4.2, 5.1, 6.7, 9.3]) * exp(-t * 3.4) * .7 + sin(W * 1890 * t) * exp(-t * 9) * .3 + nz() * exp(-t * 30) * .4, { hp: 3800, g: .65 }),
    crash: _ => mk('crash', 2.1, 60, t => (met(t * 181, [2, 3.1, 4.4, 5.9, 7.3, 9.7]) * .5 + nz() * .8) * (exp(-t * 2.1) * .8 + exp(-t * 14) * .5), { hp: 2600, g: 1.3 }),
    tom: _ => mk('tom', .5, 60, t => sin(W * (92 * t + 1.6 * (1 - exp(-t * 22)))) * exp(-t * 7) + nz() * exp(-t * 60) * .3, { dr: 1.3, g: .6 }),
    rim: _ => mk('rim', .07, 60, t => (sin(W * 1720 * t) + sin(W * 480 * t)) * exp(-t * 90), { g: .5 }),
    cow: _ => mk('cow', .3, 60, (t, p, d) => (pul(540 * t, .0122, .5) + pul(800 * t, .0181, .5)) * (exp(-t * 14) + exp(-t * 90)), { lp: 2600, q: .6, bp: 1, g: .4 }),
    shk: _ => mk('shk', .09, 60, t => nz() * min(1, t * 60) * exp(-max(0, t - .02) * 60), { hp: 5200, g: .5 }),
    timp: _ => mk('timp', 1.3, 45, (t, p) => (sin(W * p) * exp(-t * 2.6) + sin(W * p * 1.5) * exp(-t * 3.6) * .6 + sin(W * p * 1.99) * exp(-t * 5) * .4 + sin(W * p * 2.44) * exp(-t * 7) * .25) + nz() * exp(-t * 45) * .35, { lp: 1800, g: 1.1 }),
    ckick: _ => mk('ckick', .16, 60, t => (sin(W * (60 * t + 4 * (1 - exp(-t * 32)))) > 0 ? 1 : -1) * exp(-t * 14), { g: .55 }),
    csnare: _ => { let h = 0; mk('csnare', .16, 60, (t, p, d, i) => (i % 5 || (h = nz() > 0 ? 1 : -1), h * exp(-t * 22)), { g: .42 }); },
    chat: _ => mk('chat', .04, 60, t => (nz() > 0 ? 1 : -1) * exp(-t * 110), { hp: 3000, g: .22 }),
    boom: _ => mk('boom', 2, 60, t => sin(W * (30 * t + 4.5 * (1 - exp(-t * 7)))) * exp(-t * 2.2) + nz() * exp(-t * 3) * .25, { lp: 900, dr: 1.6, g: .85 }),
    slap: _ => { const f = hz(38), a = ks(f, 1.4, .9, .996, { pp: .13, tone: .62 }), p = a.map((x, i) => x * 1.1 + sin(W * f * i / SR) * exp(-i / SR * 3) * .9 + nz() * exp(-i / SR * 260) * .5); fin('slap', p, 38, { lp: 1300, env: 5200, dec: 14, dr: 1.5, g: .48, rel: .05 }); },
    upr: _ => { const f = hz(38), a = ks(f, 1.6, .35, .995, { pp: .2, tone: .4 }), p = a.map((x, i) => x * 1.4 + sin(W * f * i / SR) * exp(-i / SR * 2.6) * .8 + nz() * exp(-i / SR * 120) * .15); fin('upr', p, 38, { lp: 900, env: 900, dec: 8, dr: 1.3, g: .55, rel: .08 }); },
    pick: _ => { const a = ks(hz(38), 1.5, .8, .997, { pp: .1, tone: .6 }); fin('pick', a, 38, { lp: 2400, dr: 3, g: .42, rel: .04 }); },
    sub: _ => mk('sub', 1, 36, (t, p) => sin(W * p) + sin(W * 2 * p) * .16 + sin(W * 3 * p) * .05, { loop: [.4], per: SR / hz(36) * 16, g: .42, a: .006, rel: .06 }),
    reese: _ => mk('reese', 2.2, 36, (t, p, d) => uni(p, d, 3, .022) + sin(W * p) * .5, { loop: [.6], xf: 14000, g: .42, rel: .06, f: { c: 260, e: 0, q: .55 } }),
    syb: _ => mk('syb', 1.1, 36, (t, p, d) => saw(p, d) * .6 + pul(p * 1.003, d, .5) * .45, { loop: [.3], xf: 8000, g: .42, rel: .03, f: { c: 170, e: 2100, d: 11, q: .5 } }),
    acid: _ => mk('acid', .5, 48, (t, p, d) => saw(p, d), { loop: [.2], per: SR / hz(48) * 24, g: .4, rel: .02, f: { c: 260, e: 2600, d: 9, q: .13 } }),
    trg: _ => mk('trg', .4, 48, (t, p) => floor(abs((p % 1) * 4 - 2) * 7.99) / 7.5 - 1, { loop: [.2], per: SR / hz(48) * 24, g: .55, rel: .01 }),
    pu1: _ => mk('pu1', .4, 60, (t, p, d) => pul(p, d, .25), { loop: [.2], per: SR / hz(60) * 48, g: .3, rel: .01 }),
    pu2: _ => mk('pu2', .4, 60, (t, p, d) => pul(p, d, .5), { loop: [.2], per: SR / hz(60) * 48, g: .34, rel: .01 }),
    ep: _ => mk('ep', 2.4, 60, (t, p) => sin(W * p + sin(W * p) * 1.1 * exp(-t * 2.2) + sin(W * p * 14) * .28 * exp(-t * 11)) * exp(-t * 1.6) * (1 + .12 * sin(W * 5 * t)), { g: .36, rel: .12 }),
    pno: _ => { const f = hz(60), H = [...Array(14)].map((_, k) => [(k + 1) * Math.sqrt(1 + .0004 * (k + 1) ** 2), pow(k + 1, -1.25) * (k % 7 == 6 ? .2 : 1), .9 + k * .55]); fin('pno', buf(2.2, t => { let s = 0; for (const [h, a, d] of H) s += (sin(W * f * h * t) + sin(W * f * h * 1.0006 * t) * .7) * a * exp(-t * d); return s + nz() * exp(-t * 90) * .25; }), 60, { g: .5, rel: .12, a: .001 }); },
    org: _ => mk('org', 1.2, 60, (t, p) => [[.5, 1], [1, 1], [1.5, .7], [2, .7], [3, .5], [4, .45], [6, .2], [8, .25]].reduce((s, [h, a]) => s + a * sin(W * p * h), 0) * (1 + .15 * sin(W * 6.6 * t)) + nz() * exp(-t * 200), { dr: .5, loop: [.4], xf: 9000, g: .32, rel: .03 }),
    bell: _ => mk('bell', 2.6, 72, (t, p) => sin(W * p + sin(W * p * 3.51) * 2.2 * exp(-t * 3)) * exp(-t * 1.9) + sin(W * p * 2.01) * exp(-t * 3.6) * .3, { g: .6, rel: .3 }),
    vib: _ => mk('vib', 2.4, 65, (t, p) => (sin(W * p) * exp(-t * 1.5) + sin(W * p * 4) * exp(-t * 7) * .4 + sin(W * p * 10) * exp(-t * 22) * .15) * (1 + .25 * sin(W * 5.6 * t)), { g: .5, rel: .2 }),
    pluck: _ => mk('pluck', .9, 60, (t, p, d) => saw(p, d) * .5 + pul(p * 1.004, d, .3) * .5, { lp: 500, env: 7000, dec: 12, q: .5, g: .52, rel: .06, f: { c: 400, e: 5000, d: 9, q: .5 } }),
    stab: _ => mk('stab', .5, 60, (t, p, d) => uni(p, d, 3, .012) + uni(p * 1.5, d * 1.5, 2, .01) * .5, { lp: 900, env: 6000, dec: 10, q: .5, g: .45, rel: .05 }),
    pad: _ => mk('pad', 4, 60, (t, p, d) => uni(p + sin(W * .7 * t) * .02, d, 5, .014) + uni(p * .5, d, 2, .008, .3) * .4, { lp: 1500, loop: [1.4], xf: 40000, g: .42, a: .25, rel: .35 }),
    str: _ => mk('str', 3.4, 60, (t, p, d) => { let s = 0; for (let k = 0; k < 6; k++) s += saw(p * (1 + (k - 2.5) * .0028) + k * .21 + sin(W * (5 + k * .23) * t + k) * .035, d); return s / 6; }, { lp: 4200, hp: 180, loop: [1.2], xf: 34000, g: .6, a: .09, rel: .22 }),
    cho: _ => { const f = hz(60), a = buf(3.6, t => { let s = 0; for (let k = 0; k < 5; k++) { const p = f * t * (1 + (k - 2) * .004) + sin(W * (4.6 + k * .31) * t + k * 2) * .05 + k * .27; s += saw(p, f / SR); } return s / 5 + nz() * .06; }); fin('cho', form(a, [[730, 90, 1], [1090, 100, .55], [2440, 130, .22], [3400, 200, .12], [280, 90, .25]]), 60, { loop: [1.3], xf: 38000, g: .32, a: .14, rel: .28 }); },
    brs: _ => mk('brs', 1.2, 60, (t, p, d) => uni(p + sin(W * 5 * t) * .01 * min(1, t * 3), d, 3, .006), { lp: 700, env: 0, loop: [.5], xf: 12000, g: .7, a: .015, rel: .06, f: { c: 900, e: 4200, d: 5, q: .8 } }),
    orch: _ => mk('orch', 1, 57, (t, p, d) => { let s = 0; for (const [m, a] of [[.5, 1], [1, 1], [1.5, .6], [2, .8], [3, .4], [4, .5]]) s += uni(p * m, d * m, 3, .012, m) * a; return (s + nz() * .5 * exp(-t * 14)) * exp(-t * 4.2) + sin(W * p * .5) * exp(-t * 6) * 2; }, { lp: 1200, env: 6500, dec: 7, dr: 1.2, g: .22, rel: .1 }),
    hoov: _ => mk('hoov', 2, 55, (t, p, d) => { const m = p + sin(W * .5 * t) * .3; return pul(m, d, .5 + .35 * sin(W * 1.1 * t)) * .5 + saw(p * .5, d) * .6 + saw(p * 1.007, d) * .4 + saw(p * .993 + sin(W * 6 * t) * .05, d) * .4; }, { lp: 6500, hp: 120, dr: 1.4, loop: [.7], xf: 20000, g: .42, rel: .05 }),
    gtr: _ => { const f = hz(40), a = ks(f, 2.6, .9, .9985, { pp: .12, tone: .75 }), b = ks(f * 1.4983, 2.6, .9, .9985, { pp: .12, tone: .75 }), c = ks(f * 2, 2.6, .9, .998, { pp: .12, tone: .75 }); fin('gtr', a.map((x, i) => x + b[i] * .9 + c[i] * .6), 40, { hp: 90, dr: 14, cab: 1, g: .42, rel: .03 }); },
    gtrm: _ => { const f = hz(40), a = ks(f, .4, .6, .965, { tone: .45 }), b = ks(f * 1.4983, .4, .6, .965, { tone: .45 }); fin('gtrm', a.map((x, i) => (x + b[i] * .8) * exp(-i / SR * 6)), 40, { hp: 90, dr: 12, cab: 1, g: .45, rel: .02 }); },
    gtrl: _ => { const f = hz(64), a = ks(f, 3, .9, .9994, { pp: .2, tone: .85 }); fin('gtrl', a.map((x, i) => x + sin(W * f * 2 * i / SR) * .1 * min(1, i / SR)), 64, { hp: 200, dr: 16, cab: 1, loop: [1.2], xf: 24000, g: .4, rel: .05 }); },
    flu: _ => { let l = 0; mk('flu', 2.4, 72, (t, p) => { l += .25 * (nz() - l); const v = sin(W * 5.2 * t) * min(1, max(0, t - .25) * 3); const q = W * (p + v * .02); return sin(q) + sin(2 * q) * .35 + sin(3 * q) * .12 + sin(4 * q) * .05 + l * (.16 + exp(-t * 18) * .7) * (1 + sin(q)); }, { loop: [.8], xf: 22000, g: .55, a: .035, rel: .08 }); },
    saw: _ => mk('saw', 1.8, 65, (t, p, d) => uni(p, d, 3, .009) + pul(p * .5, d * .5, .5) * .18, { lp: 6500, loop: [.6], xf: 18000, g: .42, rel: .05, a: .004 }),
    sq: _ => mk('sq', 1.8, 65, (t, p, d) => pul(p, d, .42 + .16 * sin(W * .56 * t)) + sin(W * p) * .3, { lp: 5200, loop: [.6], xf: 18000, g: .4, rel: .04 }),
    syn: _ => mk('syn', 1.8, 65, (t, p, d) => { const r = 2.1 + 1.5 * exp(-t * 3) + .3 * sin(W * .56 * t), q = (p % 1) * r; return saw(q, d * r) * .7 + saw(p, d) * .4; }, { lp: 6200, loop: [.6], xf: 18000, g: .4, rel: .05 }),
    riser: _ => { let y = 0, z = 0; mk('riser', 4, 60, t => { const c = 2 * sin(PI * min(.16, 200 * 2 ** (t * 1.45) / SR)); z += c * (nz() - y - .25 * z); y += c * z; return z * (t / 4) ** 1.6; }, { g: 1.3 }); },
    vinyl: _ => mk('vinyl', 3, 60, t => nz() * .02 + (nz() > .9994 ? nz() * 1.5 : 0) + sin(W * 50 * t) * .004, { lp: 5000, loop: [1], xf: 9000, g: .16 }),
    zap: _ => mk('zap', .35, 60, t => sin(W * 900 * (1 - exp(-t * 9)) / 9 * 3) * exp(-t * 9), { g: .4 }),
    scr: _ => { let y = 0; mk('scr', .3, 60, t => { const v = sin(W * 3.4 * t); y += abs(v) * .35 * (nz() - y); return (y * 1.6 + saw(t * 300 * abs(v), .02) * .4) * abs(v); }, { hp: 300, g: .45 }); },
    vox: _ => { const f = hz(57), a = buf(1, t => { const g = f * (1 + .06 * exp(-t * 9) - .1 * max(0, t - .55)), p = g * t + sin(W * 5.5 * t) * .03; return (saw(p, f / SR) + saw(p * 1.004, f / SR) * .6 + nz() * .12) * min(1, t * 40) * min(1, (1 - t) * 3); }), A = form(a, [[420, 80, 1], [1900, 110, .6], [2550, 140, .3]]), C = form(a, [[760, 90, 1], [1220, 100, .7], [2500, 140, .3]]); fin('vox', A.map((x, i) => { const k = min(1, i / SR * 5); return x * (1 - k) + C[i] * k; }), 57, { g: .55, rel: .1 }); },
  };
  return { get: n => B[n] || (G[n] && (G[n](), B[n])), B, names: Object.keys(G) };
}
// the mixer: hand it a composed song, ask for blocks of stereo audio
function engine40(S, sr, bk = bank40(), dev = 0) { // dev: 0 a 16-bit wavetable card, 1 an 8-bit 22 kHz card, 2 the PC speaker
  let hq = 0, hL = 0, hR = 0, dc = 0; const V = [], ev = S.ev, K = S.sec * sr; let i = 0, pos = 0, lpL = 0, lpR = 0, e1 = 0;
  const PAN = { hat: .35, ohat: .35, ride: -.4, shk: -.45, tom: .2, rim: -.3, cow: .4, ep: -.2, org: .25, bell: .3, vib: .2, brs: -.25, slap: 0, flu: .1, chat: .2, vox: .1, stab: .2, pno: -.1, clap: .1 };
  const WIDE = { str: 7, pad: 8, cho: 8, pno: 3, saw: 5, hoov: 7, org: 4, reese: 5, crash: 9, orch: 6, gtrl: 0, brs: 5, stab: 6, vinyl: 9, riser: 12, syn: 4 };
  const total = Math.ceil((S.rows + 16) * K), hzr = 44100 / sr;
  const on = e => { const [t, nm, n, d, v, x = {}] = e; let b = bk.get(x.pm ? nm + 'm' : nm); if (!b) return; const T = t * K, dr = n < 24, long = nm == 'riser' || nm == 'vinyl', dur = d * K;
    if (nm == 'hat') for (const q of V) if (q.nm == 'ohat') q.end = Math.min(q.end, T);
    const rate = (m => 2 ** ((m - b.r) / 12) * hzr), r1 = nm == 'riser' ? b.d.length / dur : dr ? 2 ** (n / 12) * hzr : rate(n) * (x.det ? 2 ** (x.det / 1200) : 1);
    const f = b.f && { ...b.f, c: b.f.c * (x.c != null ? 2 ** (x.c * 4 - 1) : 1), e: b.f.e * (x.acc ? 1.7 : 1), y: 0, z: 0, q: b.f.q * (x.acc ? .8 : 1) };
    const w = WIDE[nm] && !x.arp ? WIDE[nm] : 0, pn = (x.pan || 0) + (PAN[nm] || 0) * (x.pan ? .3 : 1), put = (r, pan, v, p) => V.push({ nm, b, p, st: T, end: dr && !long ? T + b.d.length / r1 : T + dur, r, r0: x.sl ? rate(x.sl) : 0, v, pan: Math.max(-1, Math.min(1, pan)), f: f && { ...f }, x, k: 0, g: 0 });
    if (w) { put(r1 * 2 ** (w / 1200), pn - .75, v * b.g * .75, 0); put(r1 / 2 ** (w / 1200), pn + .75, v * b.g * .75, b.le ? 180 : 90); } else put(r1, pn, v * b.g, 0); };
  return { total, get pos() { return pos; }, render(L, R, n) {
    L.fill(0); R.fill(0); while (i < ev.length && ev[i][0] * K < pos + n) on(ev[i++]);
    for (let j = V.length; j--;) { const q = V[j], b = q.b, D = b.d, a = 1 / (b.a * sr + 1), rl = Math.exp(-5 / (b.rel * sr)), gl = q.v * Math.SQRT1_2 * Math.sqrt(1 - q.pan * .9), gr = q.v * Math.SQRT1_2 * Math.sqrt(1 + q.pan * .9), x = q.x, f = q.f, le = b.le, ll = b.le - b.ls; let s = Math.max(0, Math.round(q.st - pos)), p = q.p, g = q.g, k = q.k, rr = q.r, dead = 0; const rel = q.end - pos;
      for (; s < n; s++, k++) {
        if (!(k & 31)) { rr = q.r; const t = k / sr; if (q.r0 && t < .07) rr = q.r0 * (q.r / q.r0) ** (t / .07); if (x.vib && t > .16) rr *= 1 + .012 * Math.min(1, (t - .16) * 4) * Math.sin(t * 35); if (x.arp) rr *= 2 ** (x.arp[(t * 50 | 0) % x.arp.length] / 12); if (f) { f.a = Math.min(.95, 2 * Math.sin(Math.PI * Math.min(.17, (f.c + f.e * Math.exp(-t * (f.d || 1))) / sr))); } }
        const u = p | 0; if (u + 1 >= D.length) { dead = 1; break; } let y = D[u] + (D[u + 1] - D[u]) * (p - u); p += rr; if (le && p >= le) p -= ll;
        if (f) { for (let z = 0; z < 2; z++) { f.z += f.a * (y - f.y - f.q * f.z); f.y += f.a * f.z; } y = f.y; }
        if (s < rel) g += (1 - g) * a * 3; else { g *= rl; if (g < .001) { dead = 1; break; } }
        y *= g; L[s] += y * gl; R[s] += y * gr;
      }
      q.p = p; q.g = g; q.k = k; if (dead) V.splice(j, 1); }
    // the sound card's output stage: a touch of bass, then a soft ceiling
    for (let s = 0; s < n; s++) { lpL += .012 * (L[s] - lpL); lpR += .012 * (R[s] - lpR); const a = (L[s] + lpL * .12) * S.amp, b = (R[s] + lpR * .12) * S.amp; L[s] = Math.tanh(a); R[s] = Math.tanh(b); if (dev == 1) { if (!(hq++ & 1)) { hL = Math.round(L[s] * 100) / 100; hR = Math.round(R[s] * 100) / 100; } L[s] = hL; R[s] = hR; } else if (dev == 2) { const m = L[s] + R[s]; dc += .03 * (m - dc); L[s] = R[s] = (m - dc > .02 ? .16 : -.16); } }
    pos += n;
  }, bank: bk };
}
if (typeof module !== 'undefined') module.exports = { engine40, bank40 };
