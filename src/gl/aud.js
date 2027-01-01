// everything the band needs, in one closure, so the same source runs here (to compose) and in the worker (to play)
const AUD = () => {
/*BAND*/
const compose = (sd, ix) => { const r = sub(sd, 400 + SALT), sp = ix != null ? IDI[ix] : IDI[r() * IDI.length | 0]; return sp.write(kit(sd, sp)); };
return { compose, engine, gene, sound: SOUND, idioms: IDI.map(x => x.label), ids: IDI.map(x => x.id) };
};
const WORK = (A, me) => {
  let M = null, sr = 44100; const E = {}, CH = 8192, post = (m, t) => me.postMessage(m, t), tick = f => setTimeout(f);
  const fill = (q, L, R) => { for (let p = 0; p < L.length; p += 4096) q.render(L.subarray(p, p + 4096), R.subarray(p, p + 4096), Math.min(4096, L.length - p)); };
  me.onmessage = e => { const m = e.data;
    if (m.c == 'init') { sr = m.sr; M = A.sound(); const L = M.bank.all(); let i = 0; const step = () => { const T = Date.now(); while (i < L.length && Date.now() - T < 40) { const [n, k, v] = L[i++]; M.bank.get(n, k, v); } post({ c: 'bank', i, n: L.length, bytes: M.bank.bytes, name: L[Math.min(i, L.length - 1)][0] }); i < L.length ? tick(step) : post({ c: 'ready' }); }; step(); }
    else if (m.c == 'song') E[m.id] = A.engine(A.compose(m.seed, m.idiom), sr, M);
    else if (m.c == 'want') { const q = E[m.id]; if (!q) return; const L = new Float32Array(CH), R = new Float32Array(CH); fill(q, L, R); post({ c: 'pcm', id: m.id, i: m.i, L, R }, [L.buffer, R.buffer]); }
    else if (m.c == 'drop') delete E[m.id];
    else if (m.c == 'wav') { const S = A.compose(m.seed, m.idiom), q = A.engine(S, sr, M), n = Math.min(q.total, (S.rows * S.sec + 2) * sr | 0), o = new Int16Array(n * 2); let p = 0; const step = () => { const T = Date.now(); while (p < n && Date.now() - T < 60) { const c = Math.min(CH, n - p), L = new Float32Array(c), R = new Float32Array(c); fill(q, L, R); for (let i = 0; i < c; i++) { o[(p + i) * 2] = L[i] * 32767; o[(p + i) * 2 + 1] = R[i] * 32767; } p += c; } post({ c: 'wavp', k: p / n }); p < n ? tick(step) : post({ c: 'wav', d: o.buffer, sr, name: S.title }, [o.buffer]); }; step(); } };
};
