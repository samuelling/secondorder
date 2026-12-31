// The packer's model: bitwise context mixing. N hashed contexts (subsets of the last 9 bytes, optionally the current
// word), each with its own table; three weight sets, picked by how many contexts have been seen before, by the partial byte and by
// the previous byte; rANS with an arbitrary digit base, so the payload can use every code unit the container
// allows. Everything is rounded to integers, so every browser decodes the same bytes.
'use strict';
const DEF = { ctx: [0, 1, 2, 3, 7, 13, 21, 42, 50, 57, 341, 362, 512], bits: 22, lim: 3, lr: 260000, w0: 4300 };
const ST = Int32Array.from({ length: 65536 }, (_, x) => Math.round(Math.log((x + 1) / (65536 - x)) * 256));
const isW = b => b > 47 && b < 58 || b > 64 && b < 91 || b > 96 && b < 123 || b == 95 || b == 36;
let TT, CC;
function model(bytes, P, wantProbs) {
  const { ctx, bits, lim, lr, w0 } = P, N = ctx.length, SZ = 2 ** bits, len = bytes.length;
  if (!TT || TT.length < SZ * N) { TT = new Uint16Array(SZ * N); CC = new Uint8Array(SZ * N); }
  const T = TT.fill(32768), C = CC.fill(0), W = new Float64Array(600 * N).fill(w0);
  const S = new Int32Array(N), I = new Int32Array(N), H = new Int32Array(N);
  const probs = wantProbs ? new Uint16Array(len * 8) : null;
  const L = ctx.map(m => { const l = []; for (let k = 0; k < 9; k++) if (m >> k & 1) l.push(k + 1); return l; });
  let cost = 0, q = 0, A = 0, w = 0, pb = 0;
  for (let i = 0; i < len; i++) {
    for (let k = 0; k < N; k++) { let h = k + A * 7 + (ctx[k] >> 9) * w | 0; for (const b of L[k]) h = Math.imul(h + (i >= b ? bytes[i - b] : 0) + 1, 0x2F0B4C47) ^ h >>> 15; H[k] = h; }
    const by = bytes[i];
    for (let c = 1, b = 7; b >= 0; b--) {
      let g = 0, s = 0;
      for (let k = 0; k < N; k++) { const x = (Math.imul(H[k] + c * 0x3D4D51CB, 0x2F0B4C47) >>> 32 - bits) + k * SZ; I[k] = x; S[k] = ST[T[x]]; if (C[x]) g++; }
      const a1 = g * N, a2 = (c + 64) * N, a3 = (pb + 320) * N;
      for (let k = 0; k < N; k++) s += (W[a1 + k] + W[a2 + k] + W[a3 + k]) * S[k];
      let p = 65536 / (1 + Math.exp(-s / 16777216)) | 0; p = p < 24 ? 24 : p > 65512 ? 65512 : p;
      const bit = by >> b & 1, e = (bit << 16) - p;
      if (probs) probs[q++] = p; cost -= Math.log2((bit ? p : 65536 - p) / 65536);
      for (let k = 0; k < N; k++) {
        const d = S[k] * e / lr | 0; W[a1 + k] += d; W[a2 + k] += d; W[a3 + k] += d;
        const x = I[k]; T[x] += (bit * 65535 - T[x]) / (C[x] + 1.05) | 0; if (C[x] < lim) C[x]++;
      }
      c = c * 2 + bit;
    }
    A = A ? by == A ? 0 : A : by == 34 || by == 96 ? by : 0; w = isW(by) ? Math.imul(w + by, 0x2F0B4C47) : 0; pb = by;
  }
  return { size: cost / 8, probs };
}
function encode(bytes, probs, B, L) { // rANS; returns the digits in reading order, starting with the state itself
  let x = L; const out = [];
  for (let i = bytes.length * 8 - 1; i >= 0; i--) {
    const bit = bytes[i >> 3] >> 7 - (i & 7) & 1, p = probs[i], f = bit ? p : 65536 - p;
    while (x >= L / 65536 * B * f) { out.push(x % B); x = Math.floor(x / B); }
    x = Math.floor(x / f) * 65536 + (bit ? 0 : p) + x % f;
  }
  while (x) { out.push(x % B); x = Math.floor(x / B); }
  return out.reverse();
}
module.exports = { model, encode, DEF };
